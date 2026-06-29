# SkillSync AI 🚀

> **AI-powered career platform** — ATS resume scanning, Gemini AI feedback, mock interview generation, real-time notifications, and analytics dashboards. Built with React 19, Node.js, MongoDB, Redis, Socket.io, and deployed on Vercel + Render.

<div align="center">

![CI](https://github.com/yourusername/skillsync-ai/actions/workflows/ci.yml/badge.svg)
![Deploy](https://github.com/yourusername/skillsync-ai/actions/workflows/deploy.yml/badge.svg)
![License](https://img.shields.io/badge/license-MIT-blue.svg)
![Node](https://img.shields.io/badge/node-20%2B-green)
![React](https://img.shields.io/badge/react-19-blue)

</div>

---

## ✨ Features

| Feature | Description |
|---|---|
| **ATS Scanner** | Gemini AI analyzes resume vs job description — score, keywords, breakdown by section |
| **AI Resume Feedback** | Expert-level critique: strengths, improvements, section-by-section suggestions |
| **Mock Interview Generator** | Tailored questions by role, type, difficulty — behavioral, technical, system design |
| **Real-time Notifications** | Socket.io pushes alerts the instant AI analysis completes |
| **Analytics Dashboard** | Recharts — ATS history, activity heatmap, interview type breakdown, radar chart |
| **Role-Based Access Control** | 4 tiers: `user` → `premium` → `recruiter` → `admin` |
| **JWT + Refresh Tokens** | Secure auth with token rotation, blacklisting via Redis, multi-device support |
| **Cloudinary Uploads** | Avatar + resume file uploads with CDN delivery |
| **Admin Panel** | Manage users, update roles, suspend accounts, view platform analytics |
| **Docker Compose** | One command spins up API + Frontend + MongoDB + Redis |
| **GitHub Actions CI/CD** | Lint, type-check, Docker build → auto-deploy to Render + Vercel |

---

## 🏗 Tech Stack

### Backend
```
Node.js 20      Express.js      MongoDB + Mongoose
Redis + ioredis  Socket.io       Google Gemini AI
Cloudinary      JWT             bcryptjs
Winston         Helmet          express-rate-limit
```

### Frontend
```
React 19        TypeScript      Vite 6
Tailwind CSS    Framer Motion   React Query (TanStack)
React Hook Form Zod             Recharts
Socket.io-client Axios          React Router 7
react-hot-toast Lucide React    date-fns
```

### Infrastructure
```
Docker + Compose   GitHub Actions    Render (backend)
Vercel (frontend)  MongoDB Atlas     Redis (Render)
Cloudinary CDN     Nginx (SPA)
```

---

## 🚀 Quick Start

### Prerequisites
- Node.js 20+
- Docker + Docker Compose
- MongoDB (local or Atlas)
- Redis (local or cloud)
- Google Gemini API key
- Cloudinary account

### 1 — Clone & Install
```bash
git clone https://github.com/yourusername/skillsync-ai.git
cd skillsync-ai
make install
```

### 2 — Configure Environment
```bash
make setup-env
```

Then edit `backend/.env`:
```env
MONGODB_URI=mongodb://localhost:27017/skillsync
REDIS_URL=redis://localhost:6379
JWT_ACCESS_SECRET=your_super_secret_32_char_min
JWT_REFRESH_SECRET=your_other_secret_32_char_min
GEMINI_API_KEY=AIza...
CLOUDINARY_CLOUD_NAME=your_cloud
CLOUDINARY_API_KEY=your_key
CLOUDINARY_API_SECRET=your_secret
CLIENT_URL=http://localhost:5173
```

And `frontend/.env`:
```env
VITE_API_URL=http://localhost:5000/api
VITE_WS_URL=http://localhost:5000
```

### 3 — Start Development
```bash
make dev
```
- Frontend → http://localhost:5173  
- Backend API → http://localhost:5000  
- Health check → http://localhost:5000/health

### 4 — Seed Demo Data
```bash
make seed
```

Demo accounts after seeding:

| Role | Email | Password |
|---|---|---|
| Admin | admin@skillsync.ai | Admin123! |
| Premium | alex@skillsync.ai | User1234! |
| Free | user@skillsync.ai | User1234! |

---

## 🐳 Docker

Start everything with one command:
```bash
make docker-up
```

This starts:
- **MongoDB** on port 27017
- **Redis** on port 6379  
- **Backend API** on port 5000
- **Frontend** on port 80

```bash
make docker-logs      # tail all logs
make docker-down      # stop all services
make docker-reset     # full reset with volume wipe
```

---

## 📁 Project Structure

```
skillsync-ai/
├── .github/
│   └── workflows/
│       ├── ci.yml          # Test, type-check, Docker build
│       └── deploy.yml      # Deploy to Render + Vercel
│
├── backend/
│   ├── src/
│   │   ├── config/         # DB, Redis, Socket.io, Cloudinary
│   │   ├── controllers/    # Route handlers
│   │   ├── middleware/     # Auth, RBAC, error handling, validation
│   │   ├── models/         # Mongoose schemas
│   │   ├── routes/         # Express routers
│   │   ├── scripts/        # seed.js
│   │   ├── services/       # Gemini AI, notifications
│   │   ├── utils/          # Logger, AppError, JWT tokens
│   │   ├── app.js          # Express app config
│   │   └── server.js       # Entry point
│   ├── Dockerfile
│   ├── .env.example
│   └── package.json
│
├── frontend/
│   ├── src/
│   │   ├── components/
│   │   │   ├── layout/     # AppLayout, AuthLayout
│   │   │   ├── resume/     # ATSReport, AIFeedbackPanel
│   │   │   └── ui/         # ScoreRing, StatCard, AILoader, etc.
│   │   ├── context/        # AuthContext, SocketContext
│   │   ├── hooks/          # useDebounce, useLocalStorage, etc.
│   │   ├── pages/
│   │   │   ├── auth/       # Login, Register
│   │   │   ├── resumes/    # Resumes, ResumeEditor, ResumeDetail
│   │   │   ├── interviews/ # Interviews, InterviewSession
│   │   │   └── admin/      # AdminPanel
│   │   ├── services/       # api.ts (axios)
│   │   ├── types/          # TypeScript interfaces
│   │   ├── App.tsx
│   │   └── main.tsx
│   ├── Dockerfile
│   ├── nginx.conf
│   ├── tailwind.config.js
│   └── package.json
│
├── docker-compose.yml
├── render.yaml
├── vercel.json
├── Makefile
└── README.md
```

---

## 🔌 API Reference

### Auth
| Method | Endpoint | Description |
|---|---|---|
| POST | `/api/auth/register` | Register new user |
| POST | `/api/auth/login` | Login + get tokens |
| POST | `/api/auth/refresh` | Rotate refresh token |
| POST | `/api/auth/logout` | Blacklist token |
| GET  | `/api/auth/me` | Get current user |
| PATCH | `/api/auth/change-password` | Change password |

### Resumes
| Method | Endpoint | Description |
|---|---|---|
| GET | `/api/resumes` | List user's resumes |
| POST | `/api/resumes` | Create resume |
| GET | `/api/resumes/:id` | Get resume detail |
| PUT | `/api/resumes/:id` | Update resume |
| DELETE | `/api/resumes/:id` | Delete resume |
| POST | `/api/resumes/:id/ats-scan` | Run ATS analysis |
| POST | `/api/resumes/:id/ai-feedback` | Get AI feedback |
| POST | `/api/resumes/generate-summary` | AI summary generator |

### Interviews
| Method | Endpoint | Description |
|---|---|---|
| GET | `/api/interviews` | List interviews |
| POST | `/api/interviews` | Generate interview |
| GET | `/api/interviews/:id` | Get session |
| POST | `/api/interviews/:id/answer` | Submit + evaluate answer |
| POST | `/api/interviews/:id/complete` | Complete session |

### Analytics
| Method | Endpoint | Description |
|---|---|---|
| GET | `/api/analytics/me` | User analytics |
| GET | `/api/analytics/admin` | Platform analytics (admin) |

---

## 🔐 Authentication Flow

```
Client                    Server
  │                          │
  ├─── POST /auth/login ─────►
  │                          ├── Verify credentials
  │                          ├── Issue accessToken (15m JWT)
  │                          ├── Issue refreshToken (7d JWT, HttpOnly cookie)
  │◄── { accessToken } ──────┤
  │                          │
  │  [Token expires]         │
  │                          │
  ├─── POST /auth/refresh ───►
  │    (cookie: refreshToken) ├── Verify + rotate refresh token
  │◄── { accessToken } ──────┤
  │                          │
  ├─── POST /auth/logout ────►
  │                          ├── Blacklist accessToken in Redis
  │                          └── Remove refreshToken from DB
```

---

## 🌐 Deployment

### Backend → Render
1. Push to `main` branch
2. GitHub Actions triggers deploy workflow
3. Render deploy hook fires automatically
4. Health check confirms deployment at `https://api.skillsync.ai/health`

### Frontend → Vercel
1. After backend is healthy, Vercel CLI deploys the built frontend
2. `vercel.json` configures SPA routing (all routes → `index.html`)
3. Assets are cached for 1 year with immutable headers

### Required GitHub Secrets
```
DOCKER_USERNAME          Docker Hub username
DOCKER_TOKEN             Docker Hub access token
RENDER_DEPLOY_HOOK_URL   From Render dashboard → Settings → Deploy Hook
VERCEL_TOKEN             From Vercel dashboard → Settings → Tokens
```

---

## 🧪 Available Make Commands

```bash
make install        # Install all npm dependencies
make dev            # Start backend + frontend concurrently
make dev-back       # Backend only (nodemon)
make dev-front      # Frontend only (vite)
make seed           # Seed MongoDB with demo data
make build          # Production build of frontend
make docker-up      # Start all services via Docker Compose
make docker-down    # Stop Docker services
make docker-logs    # Tail container logs
make docker-reset   # Nuke volumes and rebuild
make setup-env      # Copy .env.example files
make clean          # Delete node_modules and dist
make reset          # clean + install
```

---

## 📝 Environment Variables

### Backend (`backend/.env`)
| Variable | Required | Description |
|---|---|---|
| `MONGODB_URI` | ✅ | MongoDB connection string |
| `REDIS_URL` | ✅ | Redis connection URL |
| `JWT_ACCESS_SECRET` | ✅ | Min 32 chars, random |
| `JWT_REFRESH_SECRET` | ✅ | Min 32 chars, random |
| `GEMINI_API_KEY` | ✅ | Google AI Studio key |
| `CLOUDINARY_CLOUD_NAME` | ✅ | Cloudinary cloud name |
| `CLOUDINARY_API_KEY` | ✅ | Cloudinary API key |
| `CLOUDINARY_API_SECRET` | ✅ | Cloudinary secret |
| `CLIENT_URL` | ✅ | Frontend URL for CORS |
| `SMTP_HOST` | ⚪ | Email SMTP host |
| `SMTP_USER` | ⚪ | Email address |
| `SMTP_PASS` | ⚪ | App password |

### Frontend (`frontend/.env`)
| Variable | Required | Description |
|---|---|---|
| `VITE_API_URL` | ✅ | Backend API base URL |
| `VITE_WS_URL` | ✅ | WebSocket server URL |

---

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch: `git checkout -b feature/amazing-feature`
3. Commit changes: `git commit -m 'feat: add amazing feature'`
4. Push to branch: `git push origin feature/amazing-feature`
5. Open a Pull Request

CI will run automatically on your PR — all checks must pass before merging.

---

## 📄 License

MIT © 2025 SkillSync AI

---

<div align="center">
  Built with ❤️ using React 19 · Node.js · MongoDB · Redis · Gemini AI · Socket.io
</div>
