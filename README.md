# StudyBuddy - AI-Powered Learning Management System

Live Application: [https://stowrackstudy.netlify.app/](https://stowrackstudy.netlify.app/)

StudyBuddy is a full-stack educational management platform designed for students, teachers, and administrators. The application facilitates classroom management, study material distribution, task scheduling, and on-demand academic evaluations powered by Google Gemini API. The backend is architected for scalability and security, utilizing Redis caching, MongoDB aggregation pipelines, memory-safe file streaming, and role-based access control.

---

## Table of Contents

- [Live Deployment](#live-deployment)
- [Core Features](#core-features)
- [Technology Stack](#technology-stack)
- [System Architecture](#system-architecture)
- [Project Directory Structure](#project-directory-structure)
- [API Endpoints Reference](#api-endpoints-reference)
- [Environment Variables](#environment-variables)
- [Installation and Setup](#installation-and-setup)
- [Performance and Security Optimizations](#performance-and-security-optimizations)

---

## Live Deployment

- Frontend Application: [https://studyb13.netlify.app](https://studyb13.netlify.app/) (Hosted on Netlify)
- Backend API Architecture: Node.js & Express API configured for serverless execution on Vercel (`/api`) and standalone Node server runtime (`server.js`).

---

## Core Features

### 1. Role-Based Access Control (RBAC)
- Multi-role architecture supporting Student, Teacher, and Admin accounts.
- JWT-authenticated sessions with HTTP-only cookies and token verification middlewares.
- Classroom enrollment system based on unique class codes.

### 2. Course and Material Management
- Hierarchical curriculum structure: Class -> Subject -> Chapter -> Study Materials.
- Document and PDF uploads handled via disk storage and streamed directly to ImageKit cloud storage to prevent server memory saturation.
- Paginated listing and keyword-based search across subjects, chapters, and materials.

### 3. AI-Powered Learning Tools (Google Gemini API)
- **AI Quiz Generator:** On-demand generation of MCQs and study questions from uploaded PDFs, specific chapter files (`materialId`), or custom topics, with automated evaluation and performance analytics.
- **AI Flashcards Generator:** Interactive 3D flip flashcards (`POST /api/quiz/flashcards`) with shuffle, mastery progress tracking, and Redis caching.
- **AI File Summarizer:** Per-file structured AI summaries (`Overview`, `Key Takeaways`, `Important Concepts`, `Quick Exam Tips`) directly from uploaded PDFs and study notes.
- **AI Study Assistant:** Context-aware follow-up Q&A for quiz questions.

### 4. Smart Exam Prep & Study Planner
- **Smart Prep Hub:** Multi-chapter exam pack builder that gathers lectures, handwritten notes, slides, and important questions into one filterable view.
- **Built-in Study Focus Timer:** Integrated Pomodoro timer (`25m Focus`, `5m Short Break`, `15m Long Break`) with session tracking.
- **Task & Schedule Tracking:** Student task management with aggregated completion metrics (`completedTask` vs. `upComingTask`).

---

## Technology Stack

### Frontend
- Framework: React 19
- Build Tool: Vite
- Styling: Tailwind CSS
- Routing: React Router DOM v7
- HTTP Client: Axios
- Icons: Lucide React, Boxicons

### Backend
- Runtime: Node.js (CommonJS)
- Framework: Express.js (v5)
- Database: MongoDB
- Object Data Modeling: Mongoose ODM (v9)
- Caching: Redis (via ioredis)
- File Storage: ImageKit Node SDK

### Third-Party Services and Libraries
- AI Integration: Google Generative AI (Gemini API)
- Security: Helmet, Express Rate Limit, Bcrypt, Cookie-Parser
- Performance: Compression (Gzip response compression)
- File Uploads: Multer (disk storage with temporary streaming cleanup)
- Mailing: Nodemailer

---

## System Architecture

```
[ Client: React + Tailwind CSS ]
               |
               v (HTTP / HTTPS with CORS and Credentials)
[ Express.js Application Server ]
   |-- Security Layer (Helmet, Rate Limiter, CORS)
   |-- Compression Layer (Gzip Compression)
   |-- Authentication Layer (JWT + Cookie Parser)
   |
   +---> [ Redis Cache (Upstash Cloud / Docker Port 6380) ]
   |        (Cache-aside with automatic MongoDB fallback for Subjects, Chapters,
   |         Materials, Joined Classes, Quizzes, Flashcards, Summaries & Stats)
   |
   +---> [ MongoDB Database ]
   |        (Optimized queries, Compound Indexing, Aggregation Pipelines)
   |
   +---> [ Google Gemini API ]
   |        (On-demand prompt analysis & quiz generation)
   |
   +---> [ ImageKit Cloud Storage ]
            (Streamed PDF & document assets)
```

---

## Project Directory Structure

```
studyBuddy Project/
|-- backend/
|   |-- api/                # Vercel serverless entry point (index.js)
|   |-- src/
|   |   |-- controller/     # Request handlers and business logic
|   |   |-- db/             # Database layer (db.js for MongoDB, redis.js for ioredis)
|   |   |-- middleware/     # Auth verification, role checks, upload handlers
|   |   |-- models/         # Mongoose schemas (User, Class, Subject, Chapter, etc.)
|   |   |-- routes/         # Modular Express route definitions
|   |   |-- services/       # Cloud storage streaming and AI services
|   |   |-- utils/          # Helper utilities and token handlers
|   |   `-- app.js          # Express app configuration and middleware setup
|   |-- server.js           # Local server entry point and port listener
|   |-- vercel.json         # Vercel deployment configuration
|   |-- package.json        # Backend dependencies and scripts
|   `-- .env.example        # Environment variable template
|
|-- Frontend/
|   |-- src/                # React components, pages, hooks, and context
|   |-- public/             # Static public assets
|   |-- index.html          # HTML entry point
|   |-- vite.config.js      # Vite build configuration
|   `-- package.json        # Frontend dependencies and scripts
|
`-- README.md
```

---

## API Endpoints Reference

### Authentication (`/api/auth`)
- `POST /api/auth/register` - Register a new user account.
- `POST /api/auth/login` - Authenticate user credentials and issue token.
- `POST /api/auth/logout` - Clear authentication session cookie.
- `GET  /api/auth/profile` - Retrieve authenticated user profile.

### Classrooms (`/api/class`)
- `POST /api/class/create` - Create a new classroom (Teacher/Admin).
- `POST /api/class/join` - Enroll into a class via class code (Student).
- `GET  /api/class/enrolled` - Retrieve list of enrolled classes.

### Academic Curriculum & AI Summaries
- `/api/subject` - CRUD operations for subjects, dashboard metrics, and caching.
- `/api/chapter` - Chapter creation, retrieval by subject, and cache invalidation.
- `/api/material` - Upload and stream study material to cloud, fetch cached documents.
- `POST /api/material/summarize-file/:materialId` - Generate & cache structured AI summary for a specific study file.
- `POST /api/material/summarize/:chapterId` - Generate & cache AI summary for chapter materials.

### Quizzes, Flashcards and Analytics (`/api/quiz`)
- `POST /api/quiz/generate` - Generate AI quiz (MCQs or Questions) from chapter, specific `materialId`, uploaded PDF, or topic.
- `POST /api/quiz/flashcards` - Generate & cache AI flashcards (`front` / `back`) for active recall.
- `POST /api/quiz/ask-assistant` - Ask follow-up questions to the AI Study Assistant.
- `POST /api/quiz/submit/:id` - Submit quiz answers and calculate score.
- `GET  /api/quiz/history` - Fetch student quiz history using aggregation.
- `GET  /api/quiz/stats` - Fetch overall quiz metrics and performance analytics (Redis-cached).

### Tasks and Search
- `/api/task` - Student task management and aggregation pipeline metrics.
- `/api/search` - Global parallel search across subjects and study materials.

---

## Environment Variables

Create a `.env` file in the `backend/` directory with the following variables:

```env
# Server Configuration
PORT=3000
FRONTEND_URL=http://localhost:5173

# Database Connection
MONGO_URI=mongodb://localhost:27017/studybuddy

# Redis Cache Configuration
REDIS_URL=redis://localhost:6380

# Security and Authentication
JWT_SECRET=your_jwt_secret_key

# Cloud Storage (ImageKit)
IMAGEKIT_PUBLIC_KEY=your_imagekit_public_key
IMAGEKIT_PRIVATE_KEY=your_imagekit_private_key
IMAGEKIT_URL_ENDPOINT=your_imagekit_url_endpoint

# AI Services (Google Gemini)
GEMINI_API_KEY=your_gemini_api_key

# Email Notification Service (Nodemailer)
EMAIL_USER=your_email@gmail.com
EMAIL_APP_PASSWORD=your_email_app_password
```

---

## Installation and Setup

### Prerequisites
- Node.js (v18 or higher recommended)
- MongoDB instance (local or MongoDB Atlas)
- Redis instance (local service or Docker container)

### 1. Redis Setup (Docker)
Run Redis in a Docker container mapped to port 6380:
```bash
docker run -d --name study-buddy-redis -p 6380:6379 redis:alpine
```

### 2. Backend Setup
```bash
cd backend
npm install
npm start
```
The backend server will run on `http://localhost:3000`.

### 3. Frontend Setup
```bash
cd ../Frontend
npm install
npm run dev
```
The frontend application will be accessible at `http://localhost:5173`.

---

## Performance and Security Optimizations

- **Resilient Redis Caching with MongoDB Fallback:** Redis (Upstash in production, Docker locally) caches read-heavy operations (subjects, chapters, materials, joined classes, quiz history, task/quiz stats, AI summaries, and flashcards) with automatic invalidation on updates and seamless fallback to MongoDB if Redis is unavailable.
- Memory-Safe File Streaming: Replaced in-memory buffer uploads with Multer temporary disk storage and Node.js read streams (`fs.createReadStream`) piped directly to ImageKit, preventing server crashes during large PDF uploads.
- Database Query Optimization: Uses MongoDB Aggregation Pipelines (`$match`, `$lookup`, `$unwind`, `$group`, `$project`) to offload computation to the database engine and minimize network latency.
- Lean Queries: Uses Mongoose `.lean()` for high-volume read endpoints, returning lightweight plain JavaScript objects to reduce memory consumption.
- API Hardening: Configured Helmet to secure HTTP headers, cross-origin resource policy, rate limiting on critical routes, and response compression for reduced payload transfer times.
