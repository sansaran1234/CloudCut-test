use redis::AsyncCommands;
use sqlx::postgres::PgPoolOptions;
use std::process::Command;
use uuid::Uuid;
use serde::Deserialize;

#[derive(Debug, Deserialize)]
struct ExportJob {
    job_id: String,
    project_id: String,
    output_format: String,
}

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
        // Check video_jobs queue (metadata extraction)
        let job_result: Result<(String, String), redis::RedisError> =
            redis_conn.blpop("video_jobs", 1).await;

        match job_result {
            Ok((_, asset_id_str)) => {
                if let Ok(asset_id) = Uuid::parse_str(&asset_id_str) {
                    process_metadata_job(&db, asset_id).await;
                }
            }
            Err(_) => {
                // No video jobs, check export jobs
                let export_result: Result<(String, String), redis::RedisError> =
                    redis_conn.blpop("export_jobs", 1).await;

                match export_result {
                    Ok((_, job_json)) => {
                        if let Ok(job) = serde_json::from_str::<ExportJob>(&job_json) {
                            process_export_job(&db, job).await;
                        }
                    }
                    Err(_) => {
                        // No jobs in either queue, continue loop
                        tokio::time::sleep(tokio::time::Duration::from_millis(100)).await;
                    }
                }
            }
        }
    }
}

async fn process_metadata_job(db: &sqlx::PgPool, asset_id: Uuid) {
    tracing::info!("Processing asset: {}", asset_id);

    let asset = sqlx::query!(
        "SELECT file_path FROM assets WHERE id = $1",
        asset_id
    )
    .fetch_one(db)
    .await;

    match asset {
        Ok(asset) => {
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

                    sqlx::query!(
                        "UPDATE assets SET duration_ms = $1, status = $2 WHERE id = $3",
                        duration_ms,
                        "ready",
                        asset_id
                    )
                    .execute(db)
                    .await;
                }
                Ok(out) => {
                    let err = String::from_utf8_lossy(&out.stderr);
                    tracing::error!("ffprobe failed: {}", err);
                    sqlx::query!("UPDATE assets SET status = $1 WHERE id = $2", "error", asset_id).execute(db).await;
                }
                Err(e) => {
                    tracing::error!("Failed to run ffprobe: {}", e);
                    sqlx::query!("UPDATE assets SET status = $1 WHERE id = $2", "error", asset_id).execute(db).await;
                }
            }
        }
        Err(e) => {
            tracing::error!("Failed to fetch asset: {}", e);
        }
    }
}

async fn process_export_job(db: &sqlx::PgPool, job: ExportJob) {
    tracing::info!("Processing export job: {}", job.job_id);

    let project_id = match Uuid::parse_str(&job.project_id) {
        Ok(id) => id,
        Err(e) => {
            tracing::error!("Invalid project_id: {}", e);
            return;
        }
    };

    // Get clips for this project
    let clips = sqlx::query!(
        "SELECT c.id, c.asset_id, c.track_position_ms, c.in_point_ms, c.out_point_ms, a.file_path
         FROM clips c
         JOIN assets a ON c.asset_id = a.id
         WHERE c.project_id = $1
         ORDER BY c.track_position_ms",
        project_id
    )
    .fetch_all(db)
    .await;

    match clips {
        Ok(clips) => {
            if clips.is_empty() {
                tracing::warn!("No clips found for project {}", project_id);
                return;
            }

            // Create concat file list
            let concat_list = clips.iter()
                .map(|c| format!("file '{}'", c.file_path))
                .collect::<Vec<_>>()
                .join("\n");

            let list_path = format!("backend/storage/concat_{}.txt", job.job_id);
            if let Err(e) = std::fs::write(&list_path, &concat_list) {
                tracing::error!("Failed to write concat list: {}", e);
                return;
            }

            let output_path = format!("backend/storage/output_{}.{}", job.job_id, job.output_format);

            // Run ffmpeg concat
            let output = Command::new("ffmpeg")
                .args([
                    "-f", "concat",
                    "-safe", "0",
                    "-i", &list_path,
                    "-c", "copy",
                    "-y",
                    &output_path,
                ])
                .output();

            match output {
                Ok(out) if out.status.success() => {
                    tracing::info!("Export completed: {}", output_path);
                    sqlx::query!(
                        "UPDATE projects SET name = $1 WHERE id = $2",
                        output_path,
                        project_id
                    )
                    .execute(db)
                    .await;
                }
                Ok(out) => {
                    let err = String::from_utf8_lossy(&out.stderr);
                    tracing::error!("ffmpeg export failed: {}", err);
                }
                Err(e) => {
                    tracing::error!("Failed to run ffmpeg: {}", e);
                }
            }

            // Cleanup concat list
            let _ = std::fs::remove_file(&list_path);
        }
        Err(e) => {
            tracing::error!("Failed to fetch clips: {}", e);
        }
    }
}
