use redis::AsyncCommands;
use sqlx::postgres::PgPoolOptions;
use std::process::Command;
use uuid::Uuid;

#[tokio::main]
async fn main() -> Result<(), Box<dyn std::error::Error>> {
    tracing_subscriber::fmt::init();

    let database_url = std::env::var("DATABASE_URL")
        .unwrap_or_else(|_| "postgres://cloudcut:password@localhost:5432/cloudcut".to_string());
    let redis_url = std::env::var("REDIS_URL")
        .unwrap_or_else(|_| "redis://127.0.0.1:6379".to_string());

    let db = PgPoolOptions::new()
        .max_connections(5)
        .connect(&database_url)
        .await?;

    let redis_client = redis::Client::open(redis_url)?;
    let mut redis_conn = redis_client.get_async_connection().await?;

    tracing::info!("Worker started, listening for jobs...");

    loop {
        // BLPOP for 0 seconds (infinite wait)
        let (_, asset_id_str): (String, String) = redis_conn.blpop("video_jobs", 0).await?;
        let asset_id = Uuid::parse_str(&asset_id_str)?;

        tracing::info!("Processing asset: {}", asset_id);

        // Fetch asset from DB
        let asset = sqlx::query!(
            "SELECT file_path FROM assets WHERE id = $1",
            asset_id
        )
        .fetch_one(&db)
        .await?;

        // Extract metadata via ffprobe
        // Command: ffprobe -v error -show_entries format=duration -of default=noprint_wrappers=1:nokey=1 <path>
        let output = Command::new("ffprobe")
            .args([
                "-v", "error",
                "-show_entries", "format=duration",
                "-of", "default=noprint_wrappers=1:nokey=1",
                &asset.file_path,
            ])
            .output();

        match output {
            Ok(out) if out.status.success() => {
                let duration_secs_str = String::from_utf8_lossy(&out.stdout).trim().to_string();
                let duration_secs: f64 = duration_secs_str.parse().unwrap_or(0.0);
                let duration_ms = (duration_secs * 1000.0) as i32;

                tracing::info!("Extracted duration: {}ms", duration_ms);

                // Update DB
                sqlx::query!(
                    "UPDATE assets SET duration_ms = $1, status = $2 WHERE id = $3",
                    duration_ms,
                    "ready",
                    asset_id
                )
                .execute(&db)
                .await?;
            }
            Ok(out) => {
                let err = String::from_utf8_lossy(&out.stderr);
                tracing::error!("ffprobe failed: {}", err);
                sqlx::query!("UPDATE assets SET status = $1 WHERE id = $2", "error", asset_id).execute(&db).await?;
            }
            Err(e) => {
                tracing::error!("Failed to run ffprobe: {}", e);
                sqlx::query!("UPDATE assets SET status = $1 WHERE id = $2", "error", asset_id).execute(&db).await?;
            }
        }
    }
}
