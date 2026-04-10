use axum::{
    routing::{get, post, put},
    Json, Router,
    extract::{State, Path},
    http::StatusCode,
    response::{IntoResponse, Response},
};
use axum_typed_multipart::{TypedMultipart, TryFromMultipart, FieldData};
use sqlx::postgres::PgPoolOptions;
use sqlx::{Pool, Postgres};
use std::net::SocketAddr;
use std::sync::Arc;
use tower_http::cors::CorsLayer;
use tower_http::limit::RequestBodyLimitLayer;
use shared::{RegisterRequest, LoginRequest, AuthResponse, Project, Asset, Clip, User};
use uuid::Uuid;
use tokio::io::AsyncWriteExt;
use serde::{Deserialize, Serialize};

struct AppState {
    db: Pool<Postgres>,
    redis: deadpool_redis::Pool,
}

// Custom Error Type for JSON Responses
struct AppError(StatusCode, String);

impl IntoResponse for AppError {
    fn into_response(self) -> Response {
        let body = Json(serde_json::json!({
            "error": self.1,
        }));
        (self.0, body).into_response()
    }
}

// Helper to convert errors to AppError
impl<E: std::fmt::Display> From<E> for AppError {
    fn from(err: E) -> Self {
        Self(StatusCode::INTERNAL_SERVER_ERROR, err.to_string())
    }
}

#[tokio::main]
async fn main() {
    tracing_subscriber::fmt::init();

    let database_url = std::env::var("DATABASE_URL")
        .unwrap_or_else(|_| "postgres://cloudcut:password@localhost:5432/cloudcut".to_string());
    let redis_url = std::env::var("REDIS_URL")
        .unwrap_or_else(|_| "redis://127.0.0.1:6379".to_string());

    let pool = PgPoolOptions::new()
        .max_connections(5)
        .connect(&database_url)
        .await
        .expect("Failed to connect to Postgres");

    let redis_config = deadpool_redis::Config::from_url(redis_url);
    let redis_pool = redis_config.create_pool(Some(deadpool_redis::Runtime::Tokio1)).unwrap();

    let state = Arc::new(AppState { db: pool, redis: redis_pool });

    let app = Router::new()
        .route("/health", get(|| async { "OK" }))
        .route("/auth/signup", post(signup))
        .route("/auth/login", post(login))
        .route("/projects", get(get_projects).post(create_project))
        .route("/projects/:id/full", get(get_full_project))
        .route("/projects/:id/clips", put(sync_clips))
        .route("/projects/:id/assets/upload", post(upload_asset))
        .layer(CorsLayer::permissive())
        .layer(RequestBodyLimitLayer::new(100 * 1024 * 1024)) // 100MB
        .with_state(state);

    let addr = SocketAddr::from(([0, 0, 0, 0], 8080));
    tracing::info!("Listening on {}", addr);
    
    let listener = tokio::net::TcpListener::bind(addr).await.unwrap();
    axum::serve(listener, app).await.unwrap();
}

// Handlers (Simplified for now)
async fn signup(
    State(state): State<Arc<AppState>>,
    Json(payload): Json<RegisterRequest>,
) -> Result<impl IntoResponse, AppError> {
    // Check if user exists
    let exists = sqlx::query("SELECT id FROM users WHERE email = $1")
        .bind(&payload.email)
        .fetch_optional(&state.db)
        .await?;

    if exists.is_some() {
        return Err(AppError(StatusCode::CONFLICT, "User already exists".to_string()));
    }

    let user_id = Uuid::new_v4();
    
    sqlx::query("INSERT INTO users (id, email, password_hash) VALUES ($1, $2, $3)")
        .bind(user_id)
        .bind(&payload.email)
        .bind(&payload.password)
        .execute(&state.db)
        .await?;

    Ok(Json(AuthResponse {
        token: "mock-jwt-token".to_string(),
        user_id,
        email: payload.email,
    }))
}

async fn login(
    State(state): State<Arc<AppState>>,
    Json(payload): Json<LoginRequest>,
) -> Result<impl IntoResponse, AppError> {
    let user = sqlx::query_as::<sqlx::Postgres, User>("SELECT id, email, password_hash, created_at FROM users WHERE email = $1")
        .bind(&payload.email)
        .fetch_one(&state.db)
        .await
        .map_err(|_| AppError(StatusCode::NOT_FOUND, "User not found".to_string()))?;

    if user.password_hash != payload.password {
        return Err(AppError(StatusCode::UNAUTHORIZED, "Invalid password".to_string()));
    }

    Ok(Json(AuthResponse {
        token: "mock-jwt-token".to_string(),
        user_id: user.id,
        email: user.email,
    }))
}

#[derive(TryFromMultipart)]
struct UploadPayload {
    name: String,
    file: FieldData<axum::body::Bytes>,
}

async fn upload_asset(
    State(state): State<Arc<AppState>>,
    Path(project_id): Path<Uuid>,
    TypedMultipart(payload): TypedMultipart<UploadPayload>,
) -> Result<impl IntoResponse, AppError> {
    let asset_id = Uuid::new_v4();
    let file_name = format!("{}_{}", asset_id, payload.name);
    let file_path = format!("backend/storage/{}", file_name);

    // Write file to disk
    let mut file = tokio::fs::File::create(&file_path)
        .await?;
    file.write_all(&payload.file.contents)
        .await?;

    // Insert into DB as 'processing'
    sqlx::query("INSERT INTO assets (id, project_id, name, file_path, duration_ms, status) VALUES ($1, $2, $3, $4, $5, $6)")
        .bind(asset_id)
        .bind(project_id)
        .bind(&payload.name)
        .bind(&file_path)
        .bind(0i32) // duration_ms
        .bind("processing")
        .execute(&state.db)
        .await?;

    // Push to Redis queue for worker
    let mut conn = state.redis.get().await?;
    let _: () = redis::cmd("LPUSH")
        .arg("video_jobs")
        .arg(asset_id.to_string())
        .query_async(&mut *conn)
        .await?;

    Ok(Json(asset_id))
}

#[derive(Serialize)]
struct FullProjectResponse {
    project: Project,
    assets: Vec<Asset>,
    clips: Vec<Clip>,
}

async fn get_projects(
    State(state): State<Arc<AppState>>,
) -> Result<impl IntoResponse, AppError> {
    let projects = sqlx::query_as::<sqlx::Postgres, Project>("SELECT id, user_id, name, resolution FROM projects")
        .fetch_all(&state.db)
        .await?;

    Ok(Json(projects))
}

#[derive(Deserialize)]
struct CreateProjectRequest {
    name: String,
    user_id: Uuid,
}

async fn create_project(
    State(state): State<Arc<AppState>>,
    Json(payload): Json<CreateProjectRequest>,
) -> Result<impl IntoResponse, AppError> {
    let project = sqlx::query_as::<sqlx::Postgres, Project>("INSERT INTO projects (name, user_id) VALUES ($1, $2) RETURNING id, user_id, name, resolution")
        .bind(&payload.name)
        .bind(payload.user_id)
        .fetch_one(&state.db)
        .await?;

    Ok(Json(project))
}

async fn get_full_project(
    State(state): State<Arc<AppState>>,
    Path(project_id): Path<Uuid>,
) -> Result<impl IntoResponse, AppError> {
    let project = sqlx::query_as::<sqlx::Postgres, Project>("SELECT id, user_id, name, resolution FROM projects WHERE id = $1")
        .bind(project_id)
        .fetch_one(&state.db)
        .await?;

    let assets = sqlx::query_as::<sqlx::Postgres, Asset>("SELECT id, project_id, file_path, name, duration_ms, status FROM assets WHERE project_id = $1")
        .bind(project_id)
        .fetch_all(&state.db)
        .await?;

    let clips = sqlx::query_as::<sqlx::Postgres, Clip>("SELECT id, asset_id, project_id, track_position_ms, in_point_ms, out_point_ms, name FROM clips WHERE project_id = $1")
        .bind(project_id)
        .fetch_all(&state.db)
        .await?;

    Ok(Json(FullProjectResponse {
        project,
        assets,
        clips,
    }))
}

#[derive(Deserialize)]
struct SyncClipsRequest {
    clips: Vec<ClipPayload>,
}

#[derive(Deserialize)]
struct ClipPayload {
    asset_id: Uuid,
    track_position_ms: i32,
    in_point_ms: i32,
    out_point_ms: i32,
    name: String,
}

async fn sync_clips(
    State(state): State<Arc<AppState>>,
    Path(project_id): Path<Uuid>,
    Json(payload): Json<SyncClipsRequest>,
) -> Result<impl IntoResponse, AppError> {
    let mut tx = state.db.begin().await?;

    // Simple strategy: Clear and re-insert
    sqlx::query("DELETE FROM clips WHERE project_id = $1")
        .bind(project_id)
        .execute(&mut *tx)
        .await?;

    for clip in payload.clips {
        sqlx::query("INSERT INTO clips (asset_id, project_id, track_position_ms, in_point_ms, out_point_ms, name) VALUES ($1, $2, $3, $4, $5, $6)")
            .bind(clip.asset_id)
            .bind(project_id)
            .bind(clip.track_position_ms)
            .bind(clip.in_point_ms)
            .bind(clip.out_point_ms)
            .bind(&clip.name)
            .execute(&mut *tx)
            .await?;
    }

    tx.commit().await?;

    Ok(Json("Synced".to_string()))
}
