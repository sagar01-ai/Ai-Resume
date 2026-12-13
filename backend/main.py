from contextlib import asynccontextmanager
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from routes import auth, chatbot, jobs, profile, resume, simulator
from utils.config import settings
from utils.database import close_db, get_db, get_db_status, init_db


@asynccontextmanager
async def lifespan(app: FastAPI):
    await init_db()
    db = get_db()
    await db["users"].create_index("email", unique=True)
    yield
    await close_db()


app = FastAPI(title="CareerPilot AI API", version="1.0.0", lifespan=lifespan)

raw_origins = [o.strip() for o in (settings.CORS_ORIGINS or "*").split(",") if o.strip()]
allow_all = raw_origins == ["*"]

app.add_middleware(
    CORSMiddleware,
    allow_origins=raw_origins,
    allow_credentials=not allow_all,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(auth.router, prefix="/api/auth", tags=["Auth"])
app.include_router(resume.router, prefix="/api/resume", tags=["Resume"])
app.include_router(jobs.router, prefix="/api/jobs", tags=["Jobs"])
app.include_router(chatbot.router, prefix="/api/ai", tags=["AI Chatbot"])
app.include_router(profile.router, prefix="/api/profile", tags=["Profile"])
app.include_router(simulator.router, prefix="/api/simulator", tags=["Simulator"])


@app.get("/api/health")
async def health_check():
    db_status = get_db_status()
    return {
        "status": "ok",
        "database": db_status.get("mode", "unknown"),
        "details": db_status,
    }


@app.get("/")
async def root():
    return {"message": "Welcome to CareerPilot AI API"}
