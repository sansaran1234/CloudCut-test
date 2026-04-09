use axum::{
    routing::{get, post},
    Json, Router,
    extract::State,
};
use sqlx::postgres::PgPoolOptions;
use sqlx::{Pool, Postgres};
use std::net::SocketAddr;
use std::sync::Arc;
use tower_http::cors::CorsLayer;
use shared::{RegisterRequest, LoginRequest, AuthResponse};
use uuid::Uuid;

struct AppState {
    db: Pool<Postgres>,
}

#[tokio::main]
async fn main() {
    tracing_subscriber::fmt::init();

    let database_url = std::env::var("DATABASE_URL")
        .unwrap_or_else(|_| "postgres://cloudcut:password@localhost:5432/cloudcut".to_string());

    let pool = PgPoolOptions::new()
        .max_connections(5)
        .connect(&database_url)
        .await
        .expect("Failed to connect to Postgres");

    let state = Arc::new(AppState { db: pool });

    let app = Router::new()
        .route("/health", get(|| async { "OK" }))
        .route("/auth/signup", post(signup))
        .route("/auth/login", post(login))
        .layer(CorsLayer::permissive())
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
