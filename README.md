# VedaAI – AI Assessment Creator

Live: https://aircreater.byvaibhav.xyz

---

## What this project is

VedaAI is a full-stack AI system that generates structured exam papers from teacher inputs.

A teacher submits assignment requirements, and the system uses an LLM to generate a properly structured question paper with sections, difficulty levels, and marks.

The generation runs asynchronously using a job queue so the UI remains non-blocking.

---

## Features

- Create structured assignments
- AI-generated exam papers using LLMs
- Section-wise grouping (A, B, etc.)
- Difficulty tagging (Easy / Medium / Hard)
- Marks distribution per question
- Real-time generation updates via WebSockets
- Background processing using BullMQ
- Clean exam-style output rendering

---

## Tech Stack

### Frontend
- Next.js (App Router)
- TypeScript
- Zustand (state management)
- WebSockets (live updates)
- Modular architecture (components/hooks/lib/store)

### Backend
- Node.js + Express (TypeScript)
- MongoDB (data storage)
- Redis (queue + pub/sub)
- BullMQ (background job processing)

### AI Layer
- OpenAI / Claude / compatible LLM API

---

## Architecture

Frontend (Next.js)
      ↓
Express API (Backend)
      ↓
BullMQ Queue (Redis)
      ↓
Worker (backend/src/queues or workers)
      ↓
LLM API Call
      ↓
MongoDB (store generated paper)
      ↓
Redis Pub/Sub (job status updates)
      ↓
WebSocket → Frontend UI update

---

## Folder Structure

### Frontend
frontend/
  app/
  components/
  hooks/
  lib/
  store/
  types/
  utils/

### Backend
backend/
  src/
    controllers/
    services/
    routes/
    queues/
    workers/
    config/
    utils/
  uploads/
  dist/

---

## Setup Instructions

git clone https://github.com/vaibhav1163638/aicreater_code.git
cd aicreater_code

### Install dependencies

cd frontend && npm install
cd ../backend && npm install

---

## Run locally

Backend:
cd backend
npm run dev

Frontend:
cd frontend
npm run dev

---

## Environment Variables

### Backend
MONGODB_URI=
OPENROUTER_API_KEY=
PORT=4000
REDIS_HOST=
REDIS_PASSWORD=
REDIS_PORT=
CLIENT_URL=

Note: CLIENT_URL is used for CORS configuration.

---

### Frontend
NEXT_PUBLIC_API_URL=
NEXT_PUBLIC_SOCKET_URL=

Note: Socket connection uses WebSocket protocol (ws:// or wss:// depending on environment).

---

## How it works

1. User creates an assignment
2. Backend stores assignment in MongoDB
3. BullMQ job is queued
4. Worker processes the job asynchronously
5. LLM generates structured exam paper
6. Result is stored in MongoDB
7. Redis tracks job state and emits updates
8. WebSocket pushes updates to frontend
9. UI renders final exam paper

---

## Key Design Decisions

- BullMQ ensures non-blocking API performance
- Redis handles queue + pub/sub communication
- WebSockets provide real-time UI updates
- Worker-based architecture for scalable AI processing
- MongoDB stores flexible structured exam data

---

## API Endpoints

Note: Actual route structure may include /api/v1 prefix depending on deployment.

- POST /assignment/create → create assignment & trigger processing
- GET /assignment/:id → fetch assignment + generated result
- GET /jobs/:id/status → job status (if polling enabled)
- POST /generate-paper/:id → manual trigger (if implemented)

---

## Deployment

- Frontend → Vercel
- Backend → Render 
- Database → MongoDB Atlas
- Redis → Upstash

---

## Future Improvements

- Separate worker service (true microservice architecture)
- Advanced prompt templates system
- PDF export for generated papers
- Multi-template exam formats
- Admin analytics dashboard

---

## Notes

This project demonstrates a real-world asynchronous AI workflow using job queues instead of blocking LLM calls in API routes. It is designed to be scalable, modular, and production-oriented.