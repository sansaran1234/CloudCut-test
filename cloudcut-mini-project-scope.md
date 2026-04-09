# 🎬 CloudCut Mini-Project Scope (Rust + React)

สรุปขอบเขตงานเวอร์ชันย่อสำหรับ Prototype โดยเน้นไปที่ Core Logic ของ Video Editing และระบบหลังบ้านที่เสถียร

---

## 🛠️ Tech Stack

- **Frontend:** React 19, Tailwind CSS, shadcn/ui, Zustand (State Management)
- **Backend:** Rust (Axum Framework), SQLx หรือ SeaORM (PostgreSQL)
- **Processing:** FFmpeg (Native หรือ ffmpeg.wasm), Redis (Queue Management)

---

## 🚀 Core Features (MVP Scope)

### 1. Project & Asset Management

- [ ] **Simple Auth:** ระบบ Login พื้นฐานด้วย Email/Password (ใช้ JWT)
- [ ] **Asset Upload:** อัปโหลดวิดีโอ (MP4) ไปยัง Storage ผ่าน Presigned URL
- [ ] **Metadata Extraction:** ระบบหลังบ้าน (Rust Worker) ดึงข้อมูล metadata อัตโนมัติเมื่ออัปโหลดเสร็จ

### 2. Single-Track Timeline Editor

- [ ] **Asset Library:** รายการวิดีโอที่อัปโหลดแล้ว สามารถลาก (Drag & Drop) ลง Timeline ได้
- [ ] **Timeline Core:** - แสดงผลวิดีโอเป็น Block บน 1 Track (Single Track)
  - สามารถคลิกค้างเพื่อ "ย้ายตำแหน่ง" (Move) วิดีโอบน Timeline ได้
  - ระบบ Playhead (เส้นแดง) ที่สามารถ Seek ตำแหน่งเวลาได้
- [ ] **Video Preview:** หน้าจอ Preview ที่เล่นวิดีโอสัมพันธ์กับตำแหน่ง Playhead

### 3. Video Processing Pipeline

- [ ] **Background Queue:** ใช้ Redis สำหรับเก็บคิวงาน Export
- [ ] **Basic Export:** ตัดวิดีโอ (Trim) และนำมาต่อกัน (Concat) ผ่าน FFmpeg บน Server

---

## 📂 Simplified Database Schema (PostgreSQL)

- **Users:** `id`, `email`, `password_hash`
- **Projects:** `id`, `user_id`, `name`, `resolution`
- **Assets:** `id`, `project_id`, `file_path`, `duration_ms`, `status` (processing/ready)
- **Clips:** `id`, `asset_id`, `track_position_ms`, `in_point_ms`, `out_point_ms`

---

## 🎯 สิ่งที่ "ตัดออก" เพื่อประหยัดเวลา (Out of Scope)

- **Collaboration:** ไม่ต้องใช้ Pusher (ให้ใช้วิธี Save/Refresh ปกติ)
- **Advanced Effects:** ตัดพวก Color Grading, Transitions, หรือ Filters ออก
- **Multi-track:** ทำแค่ Track เดียว ไม่ต้องทำระบบ Layer ซ้อนกัน
- **Undo/Redo:** หากเวลาไม่พอ สามารถใช้การบันทึกสถานะล่าสุดลง DB แทนการทำ Command Pattern

---

## 📂 Repository Structure (Monorepo)

```text
cloudcut/
├── backend/                # Rust Workspace
│   ├── Cargo.toml          # Workspace configuration
│   ├── api/                # Axum Web Server (REST API)
│   │   ├── src/
│   │   │   ├── routes/     # Auth, Projects, Assets handlers
│   │   │   ├── middleware/ # Auth guards
│   │   │   └── main.rs
│   ├── worker/             # Background Job Processor (FFmpeg logic)
│   │   ├── src/
│   │   │   ├── processors/ # Asset metadata, Video export jobs
│   │   │   └── main.rs
│   ├── shared/             # Common logic, Database models, DTOs
│   └── migrations/         # SQLx/SeaORM migration files
│
├── frontend/               # React App (Vite)
│   ├── src/
│   │   ├── components/     # Timeline, Player, AssetBrowser (shadcn/ui)
│   │   ├── state/          # Zustand stores (projectStore, playbackStore)
│   │   ├── hooks/          # useDrag, useTimeline logic
│   │   └── services/       # API client (Axum integration)
│   ├── tailwind.config.js
│   └── package.json
│
├── docker-compose.yml       # Spin up PostgreSQL, Redis, and Backend
├── DESIGN.md                # Design decisions & Architecture notes
└── README.md                # Setup & Running instructions
```
