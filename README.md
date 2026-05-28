# VedaAI – AI Assessment Creator

Live: https://aircreater.byvaibhav.xyz

---

## What this project is

VedaAI is a full-stack AI system that generates structured exam papers from teacher inputs.

A teacher submits assignment requirements, and the system uses an LLM to generate a properly structured question paper with sections, difficulty levels, and marks.

The generation runs asynchronously so the UI never blocks.

---

## Features

- Create assignments with structured inputs
- AI-generated exam papers using LLMs
- Section-wise question grouping (A, B, etc.)
- Difficulty tagging (Easy / Medium / Hard)
- Marks distribution per question
- Real-time generation status updates
- Background processing using job queues (BullMQ)
- File upload support (if used)
- Clean exam-style output UI

---

## Tech Stack

**Frontend**
- Next.js (App Router)
- TypeScript
- Zustand (state management)
- WebSocket (live updates)
- Modular structure (components/hooks/lib/store)

**Backend**
- Node.js + Express (TypeScript)
- MongoDB (data storage)
- Redis (queue + job state)
- BullMQ (background job processing)

**AI Layer**
- OpenAI / Claude / compatible LLM API

---

## Architecture

```
Frontend (Next.js)
      ↓
API Request (Express Backend)
      ↓
BullMQ Queue (Redis)
      ↓
Backend Worker (inside backend/src)
      ↓
LLM API Call
      ↓
MongoDB (store result)
      ↓
Redis (job status update)
      ↓
WebSocket → Frontend UI update
```

---

## Folder Structure (matches repo)

### Frontend
```
frontend/
  app/
  components/
  hooks/
  lib/
  store/
  types/
  utils/
```

### Backend
```
backend/
  src/
    controllers/
    services/
    routes/
    queues/
    utils/
    config/
  uploads/
  dist/
```

---

## Setup Instructions

```bash
git clone https://github.com/vaibhav1163638/aicreater_code.git
cd aicreater_code
```

### Install dependencies

```bash
cd frontend && npm install
cd ../backend && npm install
```

---

### Run locally

Backend:
```bash
cd backend
npm run dev
```

Frontend:
```bash
cd frontend
npm run dev
```

---

## Environment Variables

Backend:
- MONGODB_URI
- REDIS_URL
- LLM_API_KEY
- LLM_ENDPOINT
- WS_URL

Frontend:
- NEXT_PUBLIC_API_URL
- NEXT_PUBLIC_WS_URL

---

## How it works

1. User creates assignment in UI
2. Request is sent to backend
3. Job is queued using BullMQ
4. Backend processes AI generation
5. LLM returns structured JSON
6. Result is stored in MongoDB
7. Redis tracks job status
8. WebSocket sends live updates
9. UI renders final exam paper

---

## Key Design Decisions

- BullMQ is used to avoid blocking API requests
- Redis handles fast job state tracking
- WebSockets provide real-time updates
- Backend worker logic is kept inside API layer (simplified architecture)
- MongoDB stores flexible exam structures

---

## API Endpoints

- POST `/assignment/create`
- POST `/generate-paper/:id`
- GET `/assignment/:id`
- GET `/jobs/:id/status`

---

## Deployment

- Frontend → Vercel
- Backend → Render / Railway
- Database → MongoDB Atlas
- Redis → Upstash

---

## Future Improvements

- Dedicated worker service separation
- Advanced prompt engineering system
- PDF export improvements
- Multi-template exam generation
- Analytics dashboard

---

## Notes

This project focuses on building a real-world AI workflow using queues and asynchronous processing instead of blocking LLM calls in the main API thread.