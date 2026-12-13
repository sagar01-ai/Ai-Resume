# CareerPilot AI — Intelligent Career Growth Platform

Full-stack AI-powered career growth platform featuring an interactive Resume Builder with PDF export, ATS Resume Analyzer, Live Job & Internship Finder, AI Mock Interview & Quiz Prep, Career Simulator, Comprehensive Career Report generator, and Developer Integrations (GitHub, LeetCode, LinkedIn).

## Tech Stack

- **Frontend:** React 19, Vite, Tailwind CSS, React Router, Framer Motion, Lucide Icons, jsPDF, html2canvas
- **Backend:** Python, FastAPI, Uvicorn, Pydantic Settings, PyJWT, bcrypt, PyMuPDF
- **Database:** MongoDB (via `motor`) with automatic persistent local SQLite fallback (`backend/data/careerpilot.db`) when MongoDB is unavailable
- **AI Engine:** Groq (`llama-3.1-8b-instant`) or OpenAI (`gpt-4o-mini`) via OpenAI-compatible SDK (with built-in mock mode if no API key is configured)

## Project Structure

```text
├── backend/
│   ├── main.py                 # FastAPI entrypoint, CORS, lifespan, /api/health
│   ├── requirements.txt        # Python dependencies
│   ├── .env.example            # Backend environment template
│   ├── routes/
│   │   ├── auth.py             # Register, Login, Google OAuth, /me, domain selection
│   │   ├── resume.py           # Resume save/load, PDF parsing, AI ATS scoring & skills
│   │   ├── jobs.py             # Live job aggregation (Remotive, Internshala, Indeed)
│   │   ├── chatbot.py          # Career chatbot, study plans, mock interviews, quizzes
│   │   ├── profile.py          # Integrations (GitHub/LeetCode/LinkedIn) & quiz history
│   │   └── simulator.py        # Career path salary simulator & comprehensive report
│   └── utils/
│       ├── config.py           # Pydantic settings loader
│       ├── database.py         # Unified MongoDB + persistent SQLite fallback layer
│       ├── security.py         # JWT creation & verification dependencies
│       └── ai_client.py        # Groq/OpenAI client & resilient JSON parser
├── frontend/
│   ├── .env.example            # Frontend environment template
│   ├── vite.config.js          # Vite dev server with /api proxy to backend :8000
│   └── src/
│       ├── config/api.js       # API base URL and error parsing helpers
│       ├── components/         # AuthContext, NotificationContext, Sidebar, Chatbot
│       └── pages/              # AuthPage, DomainSelection, Dashboard, ResumeBuilder,
│                               # ResumeAnalyzer, JobFinder, InterviewPrep,
│                               # CareerSimulator, CareerReportDoc, Integrations
└── run.bat                     # Windows one-click launcher
```

## Quick Start

### 1. Backend Setup

```bash
cd backend
python -m venv venv
# Windows:
venv\Scripts\activate
# macOS/Linux:
# source venv/bin/activate

pip install -r requirements.txt
cp .env.example .env
```

Edit `backend/.env` and set:
- `SECRET_KEY` — a strong random string (32+ characters)
- `GROQ_API_KEY` or `OPENAI_API_KEY` — for live AI features (optional; works in mock mode without keys)
- `MONGO_URI` / `DB_MODE` — defaults to `DB_MODE=auto`, which connects to MongoDB if running at `MONGO_URI` or automatically persists data to a local SQLite database (`backend/data/careerpilot.db`)

Start the backend server:

```bash
uvicorn main:app --host 0.0.0.0 --port 8000 --reload
```

API documentation will be available at `http://localhost:8000/docs` and health check at `http://localhost:8000/api/health`.

### 2. Frontend Setup

```bash
cd frontend
npm install
cp .env.example .env   # optional
npm run dev
```

Open `http://localhost:5173` in your browser. Vite proxies all `/api/*` requests to `http://127.0.0.1:8000` automatically.

### 3. Windows One-Click Launch

After completing steps 1 and 2 once, double-click `run.bat` from the repository root to start both servers.

## Security Notes Before Publishing

- Never commit `backend/.env`, `frontend/.env`, `backend/data/`, `backend/venv/`, or `frontend/node_modules/`. These are already excluded in `.gitignore`.
- Always rotate API keys if they were ever exposed locally before pushing.
