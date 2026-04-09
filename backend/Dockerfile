# Use the official Rust image as a builder
FROM rust:1.83-slim as builder

WORKDIR /app

# Copy the workspace files
COPY . .

# Build the API crate
RUN cargo build --release -p api

# Build the worker crate (if needed)
# RUN cargo build --release -p worker

# Create a final slim image
FROM debian:bookworm-slim

RUN apt-get update && apt-get install -y \
    ca-certificates \
    libssl-dev \
    ffmpeg \
    && rm -rf /var/lib/apt/lists/*

WORKDIR /app

# Copy the binary from the builder
COPY --from=builder /app/target/release/api /app/api

EXPOSE 8080

CMD ["./api"]
