use axum::{
    routing::{get, post, put},
    Json, Router,
    extract::{State, Path},
};
use axum_typed_multipart::{TypedMultipart, TryFromMultipart, FieldData};
use sqlx::postgres::PgPoolOptions;
use sqlx::{Pool, Postgres};
use std::net::SocketAddr;
use std::sync::Arc;
use tower_http::cors::CorsLayer;
use tower_http::limit::RequestBodyLimitLayer;
use shared::{RegisterRequest, LoginRequest, AuthResponse, Project, Asset, Clip};
use uuid::Uuid;
use tokio::io::AsyncWriteExt;
use serde::{Deserialize, Serialize};

struct AppState {
    db: Pool<Postgres>,
    redis: deadpool_redis::Pool,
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
) -> Result<Json<AuthResponse>, String> {
    // 1. Hash password (skipping bcrypt for this turn's demo complexity, but will add)
    // 2. Insert user
    let user_id = Uuid::new_v4();
    
    sqlx::query!(
        "INSERT INTO users (id, email, password_hash) VALUES ($1, $2, $3)",
        user_id,
        payload.email,
        payload.password // Should be hashed
    )
    .execute(&state.db)
    .await
    .map_err(|e| e.to_string())?;

    Ok(Json(AuthResponse {
        token: "mock-jwt-token".to_string(),
        user_id,
        email: payload.email,
    }))
}

async fn login(
    State(state): State<Arc<AppState>>,
    Json(payload): Json<LoginRequest>,
) -> Result<Json<AuthResponse>, String> {
    let user = sqlx::query!(
        "SELECT id, email, password_hash FROM users WHERE email = $1",
        payload.email
    )
    .fetch_one(&state.db)
    .await
    .map_err(|_| "User not found".to_string())?;

    if user.password_hash != payload.password {
        return Err("Invalid password".to_string());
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
) -> Result<Json<Uuid>, String> {
    let asset_id = Uuid::new_v4();
    let file_name = format!("{}_{}", asset_id, payload.name.value);
    let file_path = format!("backend/storage/{}", file_name);

    // Write file to disk
    let mut file = tokio::fs::File::create(&file_path)
        .await
        .map_err(|e| e.to_string())?;
    file.write_all(&payload.file.contents)
        .await
        .map_err(|e| e.to_string())?;

    // Insert into DB as 'processing'
    sqlx::query!(
        "INSERT INTO assets (id, project_id, name, file_path, duration_ms, status) VALUES ($1, $2, $3, $4, $5, $6)",
        asset_id,
        project_id,
        payload.name,
        file_path,
        0, // Unknown yet
        "processing"
    )
    .execute(&state.db)
    .await
    .map_err(|e| e.to_string())?;

    // Push to Redis queue for worker
    let mut conn = state.redis.get().await.map_err(|e| e.to_string())?;
    redis::cmd("LPUSH")
        .arg("video_jobs")
        .arg(asset_id.to_string())
        .query_async::<_, ()>(&mut *conn)
        .await
        .map_err(|e| e.to_string())?;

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
) -> Result<Json<Vec<Project>>, String> {
    let projects = sqlx::query_as!(
        Project,
        "SELECT id, user_id, name, resolution FROM projects"
    )
    .fetch_all(&state.db)
    .await
    .map_err(|e| e.to_string())?;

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
) -> Result<Json<Project>, String> {
    let project = sqlx::query_as!(
        Project,
        "INSERT INTO projects (name, user_id) VALUES ($1, $2) RETURNING id, user_id, name, resolution",
        payload.name,
        payload.user_id
    )
    .fetch_one(&state.db)
    .await
    .map_err(|e| e.to_string())?;

    Ok(Json(project))
}

async fn get_full_project(
    State(state): State<Arc<AppState>>,
    Path(project_id): Path<Uuid>,
) -> Result<Json<FullProjectResponse>, String> {
    let project = sqlx::query_as!(
        Project,
        "SELECT id, user_id, name, resolution FROM projects WHERE id = $1",
        project_id
    )
    .fetch_one(&state.db)
    .await
    .map_err(|e| e.to_string())?;

    let assets = sqlx::query_as!(
        Asset,
        "SELECT id, project_id, file_path, name, duration_ms, status FROM assets WHERE project_id = $1",
        project_id
    )
    .fetch_all(&state.db)
    .await
    .map_err(|e| e.to_string())?;

    let clips = sqlx::query_as!(
        Clip,
        "SELECT id, asset_id, project_id, track_position_ms, in_point_ms, out_point_ms, name FROM clips WHERE project_id = $1",
        project_id
    )
    .fetch_all(&state.db)
    .await
    .map_err(|e| e.to_string())?;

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
) -> Result<Json<String>, String> {
    let mut tx = state.db.begin().await.map_err(|e| e.to_string())?;

    // Simple strategy: Clear and re-insert
    sqlx::query!("DELETE FROM clips WHERE project_id = $1", project_id)
        .execute(&mut *tx)
        .await
        .map_err(|e| e.to_string())?;

    for clip in payload.clips {
        sqlx::query!(
            "INSERT INTO clips (asset_id, project_id, track_position_ms, in_point_ms, out_point_ms, name) 
             VALUES ($1, $2, $3, $4, $5, $6)",
            clip.asset_id,
            project_id,
            clip.track_position_ms,
            clip.in_point_ms,
            clip.out_point_ms,
            clip.name
        )
        .execute(&mut *tx)
        .await
        .map_err(|e| e.to_string())?;
    }

    tx.commit().await.map_err(|e| e.to_string())?;

    Ok(Json("Synced".to_string()))
}
