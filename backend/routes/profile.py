from datetime import datetime, timezone
from fastapi import APIRouter, Depends, HTTPException
from pydantic import BaseModel
from utils.database import get_db
from utils.security import get_current_user_email

router = APIRouter()


def get_profiles_collection():
    return get_db()["profiles"]


class IntegrationsModel(BaseModel):
    github: str = ""
    leetcode: str = ""
    linkedin: str = ""


@router.post("/integrations")
async def save_integrations(data: IntegrationsModel, email: str = Depends(get_current_user_email)):
    try:
        profiles_col = get_profiles_collection()
        await profiles_col.update_one(
            {"email": email},
            {"$set": {"integrations": data.model_dump()}},
            upsert=True,
        )
        return {"status": "success"}
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


@router.get("/integrations")
async def get_integrations(email: str = Depends(get_current_user_email)):
    try:
        profiles_col = get_profiles_collection()
        doc = await profiles_col.find_one({"email": email})
        if doc and "integrations" in doc:
            return doc["integrations"]
        return {"github": "", "leetcode": "", "linkedin": ""}
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


class QuizScoreModel(BaseModel):
    role: str
    score: int
    total: int


@router.post("/quiz-score")
async def save_quiz_score(data: QuizScoreModel, email: str = Depends(get_current_user_email)):
    try:
        profiles_col = get_profiles_collection()
        quiz_entry = {
            "role": data.role,
            "score": data.score,
            "total": data.total,
            "date": datetime.now(timezone.utc).isoformat(),
        }
        await profiles_col.update_one(
            {"email": email},
            {"$push": {"quiz_history": quiz_entry}},
            upsert=True,
        )
        return {"status": "success", "entry": quiz_entry}
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


@router.get("/quiz-history")
async def get_quiz_history(email: str = Depends(get_current_user_email)):
    try:
        profiles_col = get_profiles_collection()
        doc = await profiles_col.find_one({"email": email})
        if doc and "quiz_history" in doc:
            return doc["quiz_history"]
        return []
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))
