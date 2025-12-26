# Connect - Messaging App

A WhatsApp-like desktop messaging application built with React, Tauri, and Rust.

## Prerequisites

- Node.js (v16+)
- Rust (latest stable) -> Install from https://rustup.rs/

## Project Structure

- `src/`: Frontend React application
- `src-tauri/`: Tauri desktop wrapper (Rust)
- `api/`: Backend server (Rust + Actix-web)

## Setup & Run

### 1. Backend

The backend handles authentication, messaging, and file uploads.

```bash
cd api
# Copy .env.example to .env (create one with DATABASE_URL)
cargo run
```

You will need a PostgreSQL database running. Update `DATABASE_URL` in `.env`.

### 2. Frontend (Web Mode)

To run the frontend in browser:

```bash
npm install
npm run dev
```

### 3. Desktop App

To run as a desktop application:

```bash
npm install
npm run tauri dev
```

(Note: You need to install Tauri CLI: `npm install -g @tauri-apps/cli`)

## Features

- Email & Phone Authentication
- Real-time Messaging (WebSocket)
- Voice & Video Calls (WebRTC UI)
- File Sharing
- Contact Management
