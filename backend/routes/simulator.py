import json
from fastapi import APIRouter, Depends, HTTPException
from pydantic import BaseModel
from utils.ai_client import extract_json_payload, get_ai_client
from utils.database import get_db
from utils.security import get_current_user_email

router = APIRouter()


class CareerPathRequest(BaseModel):
    target_role: str
    experience_level: str
    skills: list[str]
    location: str = "Global"


@router.post("/career-path")
async def simulate_career_path(
    request: CareerPathRequest, email: str = Depends(get_current_user_email)
):
    current_client, model_name = get_ai_client()

    if not current_client:
        return {
            "status": "mock",
            "salary_range": "$100k - $150k",
            "promotion_track": ["Junior Developer", "Mid-Level Engineer", "Senior Architect"],
            "company_requirements": [
                {"company": "Google", "gaps": ["System Design", "Cloud Native"]},
                {"company": "Startups", "gaps": ["Fast Shipping", "Fullstack"]},
            ],
        }

    try:
        system_prompt = """You are an expert AI Career Simulator and Salary Estimator.
Output ONLY valid JSON matching this exact schema:
{
  "salary_range": "$XXXk - $YYYk",
  "promotion_track": ["Role 1", "Role 2", "Role 3"],
  "company_requirements": [
    {"company": "Company Name", "gaps": ["Missing Skill 1", "Missing Skill 2"]}
  ]
}
Do not use markdown outside the JSON."""

        user_content = (
            f"Target Role: {request.target_role}\n"
            f"Experience: {request.experience_level}\n"
            f"Current Skills: {', '.join(request.skills)}\n"
            f"Location preference: {request.location}"
        )

        response = await current_client.chat.completions.create(
            model=model_name,
            messages=[
                {"role": "system", "content": system_prompt},
                {"role": "user", "content": user_content},
            ],
            response_format={"type": "json_object"},
        )

        return extract_json_payload(response.choices[0].message.content)
    except Exception as e:
        print(f"Simulator Error: {e}")
        raise HTTPException(status_code=500, detail="AI simulation failed")


@router.get("/comprehensive-report")
async def generate_comprehensive_report(email: str = Depends(get_current_user_email)):
    db = get_db()
    current_client, model_name = get_ai_client()

    user_doc = await db["users"].find_one({"email": email})
    resume_doc = await db["resumes"].find_one({"email": email})

    if not current_client:
        return {
            "title": "Please Configure API Key",
            "summary": "The AI is currently inactive. Configure GROQ_API_KEY or OPENAI_API_KEY in backend/.env to generate your customized dynamic report.",
            "skills_analysis": "System Offline.",
            "suggested_jobs": [
                {"title": "Pending System Configuration", "reason": "Requires active AI models."}
            ],
            "suggested_internships": [
                {"title": "Pending System Configuration", "reason": "Requires active AI models."}
            ],
            "action_plan": [
                "Configure API Keys in backend/.env",
                "Restart the Backend Server",
                "Refresh this page",
            ],
        }

    try:
        user_context = f"Domain: {user_doc.get('domain', 'Unknown') if user_doc else 'Unknown'}\n"
        if resume_doc and "data" in resume_doc:
            r_data = resume_doc["data"]
            personal_info = r_data.get("basics") or r_data.get("personalInfo") or {}
            user_context += f"Resume Profile: {personal_info.get('summary', '')}\n"
            user_context += f"Education: {json.dumps(r_data.get('education', []))}\n"
            user_context += f"Experience: {json.dumps(r_data.get('experience', []))}\n"
            user_context += f"Projects: {json.dumps(r_data.get('projects', []))}\n"
            user_context += f"Skills: {r_data.get('skills', '')}\n"

        system_prompt = """You are Kari, a world-class AI Career Advisor. Analyze the user's FULL profile and generate a highly detailed, professional career report.
Output ONLY strict JSON matching this exact schema:
{
  "title": "A strong, personalized title",
  "summary": "A 3-4 sentence comprehensive overview of their profile strength and trajectory.",
  "skills_analysis": "Detailed 3 sentence evaluation of their technical arsenal.",
  "suggested_jobs": [
    {"title": "Specific Job Title 1", "reason": "Detailed reason why based on their exact skills"}
  ],
  "suggested_internships": [
    {"title": "Specific Internship Title 1", "reason": "Detailed reason why"}
  ],
  "action_plan": ["Specific Step 1", "Specific Step 2", "Specific Step 3", "Specific Step 4"]
}
Do not include any text outside the JSON block."""

        response = await current_client.chat.completions.create(
            model=model_name,
            messages=[
                {"role": "system", "content": system_prompt},
                {"role": "user", "content": f"User Data:\n{user_context}"},
            ],
            response_format={"type": "json_object"},
        )

        return extract_json_payload(response.choices[0].message.content)
    except Exception as e:
        print(f"Report Generation Error: {e}")
        return {
            "title": "AI Report Generation Disrupted",
            "summary": "We attempted to generate your dynamic report, but the AI module encountered an error processing your data.",
            "skills_analysis": "Please check your profile details or try again.",
            "suggested_jobs": [{"title": "System Rebooting", "reason": "Internal AI parsing error."}],
            "suggested_internships": [],
            "action_plan": [
                "Ensure your resume profile contains valid data",
                "Check backend console for exact errors",
            ],
        }
