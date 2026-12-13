import pymupdf
from fastapi import APIRouter, Depends, File, HTTPException, UploadFile
from pydantic import BaseModel
from utils.ai_client import extract_json_payload, get_ai_client
from utils.database import get_db
from utils.security import get_current_user_email

router = APIRouter()


def get_resumes_collection():
    return get_db()["resumes"]


def get_analysis_collection():
    return get_db()["analysis"]


class SaveResumeRequest(BaseModel):
    config: dict
    data: dict


@router.post("/save")
async def save_resume(request: SaveResumeRequest, email: str = Depends(get_current_user_email)):
    try:
        resumes_collection = get_resumes_collection()
        await resumes_collection.update_one(
            {"email": email},
            {"$set": {"config": request.config, "data": request.data}},
            upsert=True,
        )
        return {"status": "success"}
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Database error: {str(e)}")


@router.get("/load")
async def load_resume(email: str = Depends(get_current_user_email)):
    try:
        resumes_collection = get_resumes_collection()
        doc = await resumes_collection.find_one({"email": email})
        if doc:
            return {"config": doc.get("config"), "data": doc.get("data")}
        return {"status": "not_found"}
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Database error: {str(e)}")


@router.post("/upload")
async def upload_resume(file: UploadFile = File(...)):
    if not file.filename or not file.filename.lower().endswith(".pdf"):
        raise HTTPException(status_code=400, detail="Only PDF files are currently supported")
    try:
        contents = await file.read()
        doc = pymupdf.open(stream=contents, filetype="pdf")
        text = "".join(page.get_text() for page in doc)
        return {"message": f"Resume {file.filename} parsed successfully.", "text_size": len(text)}
    except Exception as e:
        raise HTTPException(status_code=400, detail=str(e))


class SkillRequest(BaseModel):
    experience_text: str


@router.post("/generate-skills")
async def generate_skills(request: SkillRequest):
    client, model_name = get_ai_client()
    if not client:
        return {"skills": "React.js, Node.js, Python, Tailwind, System Design, Communication"}

    try:
        response = await client.chat.completions.create(
            model=model_name,
            messages=[
                {
                    "role": "system",
                    "content": "Extract exactly 6 concise, comma-separated hard skills from the provided experience text. Only return the comma-separated string.",
                },
                {"role": "user", "content": request.experience_text},
            ],
        )
        return {"skills": response.choices[0].message.content.strip()}
    except Exception as e:
        print(f"Generate skills error: {e}")
        return {"skills": "React.js, Node.js, Python, Tailwind, System Design, Communication"}


@router.post("/analyze")
async def analyze_resume(file: UploadFile = File(...), email: str = Depends(get_current_user_email)):
    if not file.filename or not file.filename.lower().endswith(".pdf"):
        raise HTTPException(status_code=400, detail="Please upload a valid PDF file")

    contents = await file.read()
    try:
        doc = pymupdf.open(stream=contents, filetype="pdf")
    except Exception:
        raise HTTPException(status_code=400, detail="Invalid or corrupted PDF file")

    text = "".join(page.get_text() for page in doc).strip()
    if not text:
        raise HTTPException(
            status_code=400,
            detail="Could not extract readable text from this PDF. Please upload a text-based PDF (not a scanned image).",
        )

    client, model_name = get_ai_client()
    if not client:
        mock_data = {
            "score": 68,
            "matched_skills": ["Python", "Problem Solving"],
            "missing_skills": ["Configure GROQ_API_KEY in backend/.env", "CI/CD Pipelines"],
            "suggestions": ["Configure your Groq or OpenAI API key in backend/.env for live AI ATS scoring."],
            "matched_jobs": ["Backend Developer", "Software Engineer"],
            "application_criteria": "Configure an AI API key in backend/.env to generate personalized job criteria.",
        }
        await get_analysis_collection().update_one(
            {"email": email}, {"$set": {"analysis": mock_data}}, upsert=True
        )
        return mock_data

    try:
        system_content = """You are an expert AI ATS integration system. Output strict JSON only without markdown formatting.

Analyze the following resume text. Output a JSON object exactly with:
- "score": an integer representing ATS score from 0-100 indicating quality
- "matched_skills": an array of up to 4 strong skills identified
- "missing_skills": an array of 3 recommended industry standard skills missing
- "suggestions": an array of 2 short actionable string suggestions to improve it
- "matched_jobs": an array of up to 3 specific job titles this candidate should logically apply for
- "application_criteria": a concise 2-sentence explanation of what criteria they'll need to meet to land those jobs."""

        response = await client.chat.completions.create(
            model=model_name,
            messages=[
                {"role": "system", "content": system_content},
                {"role": "user", "content": f"Resume Text: {text[:12000]}"},
            ],
        )

        response_data = extract_json_payload(response.choices[0].message.content)

        await get_analysis_collection().update_one(
            {"email": email}, {"$set": {"analysis": response_data}}, upsert=True
        )

        return response_data
    except Exception as e:
        print(f"AI parsing error: {e}")
        fallback_data = {
            "score": 60,
            "matched_skills": ["Critical Thinking", "Problem Solving"],
            "missing_skills": ["Quantifiable Metrics", "Cloud Deployment"],
            "suggestions": [
                "Could not reach the AI provider right now. Verify your API key in backend/.env and try again.",
                "Add measurable impact metrics to your experience bullet points.",
            ],
            "matched_jobs": ["General Developer", "Software Engineer"],
            "application_criteria": "Demonstrate core engineering fundamentals and measurable project outcomes.",
        }
        return fallback_data


@router.get("/analysis")
async def get_my_analysis(email: str = Depends(get_current_user_email)):
    doc = await get_analysis_collection().find_one({"email": email})
    if doc and "analysis" in doc:
        return doc["analysis"]
    return {}


class ATSCheckRequest(BaseModel):
    resume_text: str


@router.post("/check-ats")
async def check_ats_draft(request: ATSCheckRequest, email: str = Depends(get_current_user_email)):
    client, model_name = get_ai_client()
    if not client:
        mock_data = {
            "score": 75,
            "matched_skills": ["JavaScript", "React"],
            "missing_skills": ["Docker", "Kubernetes", "AWS"],
            "suggestions": [
                "Add more quantifiable metrics to your recent role.",
                "Configure GROQ_API_KEY or OPENAI_API_KEY in backend/.env for live AI ATS scoring.",
            ],
            "matched_jobs": ["Frontend Engineer", "Full Stack Developer"],
            "application_criteria": "Requires building reliable UI and exposure to CI/CD workflows.",
        }
        await get_analysis_collection().update_one(
            {"email": email}, {"$set": {"analysis": mock_data}}, upsert=True
        )
        return mock_data

    try:
        system_content = """You are an expert AI ATS integration system. Output strict JSON only without markdown formatting.

Analyze the following resume text. Output a JSON object exactly with:
- "score": an integer representing ATS score from 0-100 indicating quality
- "matched_skills": an array of up to 5 strong skills identified
- "missing_skills": an array of 3-4 recommended industry standard skills missing based on their apparent trajectory
- "suggestions": an array of 2-3 short actionable string suggestions to improve it
- "matched_jobs": an array of up to 3 specific job titles this candidate should logically apply for
- "application_criteria": a concise 2-sentence explanation of what criteria they'll need to meet to land those jobs."""

        response = await client.chat.completions.create(
            model=model_name,
            messages=[
                {"role": "system", "content": system_content},
                {"role": "user", "content": f"Resume Text: {request.resume_text[:12000]}"},
            ],
        )

        response_data = extract_json_payload(response.choices[0].message.content)

        await get_analysis_collection().update_one(
            {"email": email}, {"$set": {"analysis": response_data}}, upsert=True
        )

        return response_data
    except Exception as e:
        print(f"ATS check parsing error: {e}")
        fallback_data = {
            "score": 60,
            "matched_skills": ["Draft Experience"],
            "missing_skills": ["Action Verbs", "Quantifiable Metrics"],
            "suggestions": [
                "AI analysis could not complete cleanly. Please try again in a moment.",
                "Ensure you have enough experience and skills detailed.",
            ],
            "matched_jobs": ["Software Developer"],
            "application_criteria": "Verify your experience details and target role keywords.",
        }
        return fallback_data
