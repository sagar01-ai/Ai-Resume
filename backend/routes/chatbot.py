from typing import Dict, List
from urllib.parse import quote_plus
from fastapi import APIRouter
from pydantic import BaseModel
from utils.ai_client import extract_json_payload, get_ai_client

router = APIRouter()


class ChatRequest(BaseModel):
    message: str


@router.post("/chat")
async def chat_with_ai(request: ChatRequest):
    client, model_name = get_ai_client()
    if not client:
        return {
            "reply": f"[MOCK MODE] You said: '{request.message}'. To get real AI career advice, please configure GROQ_API_KEY or OPENAI_API_KEY in backend/.env."
        }

    try:
        system_instruction = "You are CareerPilot AI, an expert career counselor. Give short, concise, and highly actionable advice for job seekers."
        response = await client.chat.completions.create(
            model=model_name,
            messages=[
                {"role": "system", "content": system_instruction},
                {"role": "user", "content": request.message},
            ],
        )
        return {"reply": response.choices[0].message.content}
    except Exception as e:
        print(f"Chat error: {e}")
        return {
            "reply": "We could not process that request right now due to an AI provider issue. Please verify your API key in backend/.env and try again."
        }


class RoleRequest(BaseModel):
    role: str


@router.post("/study-plan")
async def generate_study_plan(request: RoleRequest):
    client, model_name = get_ai_client()
    if not client:
        encoded_role = quote_plus(f"{request.role} interview")
        return {
            "topics": ["Core Fundamentals", "Advanced Problem Solving", "System Design"],
            "lectures": [
                {
                    "title": f"Mastering {request.role} Interviews",
                    "url": f"https://youtube.com/results?search_query={encoded_role}",
                }
            ],
            "notes": "MOCK MODE: Configure GROQ_API_KEY or OPENAI_API_KEY in backend/.env to generate dynamic study plans.",
        }

    try:
        system_instruction = (
            'You are an expert career counselor and senior interviewer. Provide a short, structured study plan for an interview in the given role. '
            'Output JSON EXACTLY in this schema: {"topics": ["topic1", "topic2", "topic3"], "lectures": [{"title": "A highly relevant mock lecture tutorial title", "url": "https://youtube.com/results?search_query=url+encoded+topic"}], "notes": "A 3 sentence dense paragraph of crucial study advice and focus areas for this exact role."} '
            "Do not use markdown blocks outside the JSON."
        )

        response = await client.chat.completions.create(
            model=model_name,
            messages=[
                {"role": "system", "content": system_instruction},
                {"role": "user", "content": f"User Profile/Role: {request.role}"},
            ],
        )
        return extract_json_payload(response.choices[0].message.content)
    except Exception as e:
        print(f"Study Plan error: {e}")
        encoded_role = quote_plus(f"{request.role} full course")
        return {
            "topics": ["Fundamentals", "Problem Solving & Patterns", "System Architecture"],
            "lectures": [
                {
                    "title": f"Complete {request.role} Tutorial",
                    "url": f"https://youtube.com/results?search_query={encoded_role}",
                }
            ],
            "notes": "We encountered an issue reaching the AI engine. Focus on core fundamentals, build 2-3 solid projects, and practice articulating your design trade-offs.",
        }


class InterviewRequest(BaseModel):
    role: str
    messages: List[Dict[str, str]]


@router.post("/interview")
async def interview_with_ai(request: InterviewRequest):
    client, model_name = get_ai_client()
    if not client:
        last_user_message = request.messages[-1]["content"] if request.messages else "Hello"
        return {
            "reply": f"[MOCK MODE] (Interviewing for {request.role}) That's an interesting point. Can you elaborate further? (You said: {last_user_message})"
        }

    system_prompt = (
        f"You are an expert technical and behavioral interviewer. You are conducting an interview for the role of '{request.role}'. "
        "Ask relevant, challenging questions one by one. Evaluate the candidate's answers thoughtfully. "
        "Maintain a professional, encouraging but realistic interviewer tone. Do not break character."
    )

    try:
        formatted_messages = [{"role": "system", "content": system_prompt}]
        if not request.messages:
            formatted_messages.append(
                {
                    "role": "user",
                    "content": f"Hello, I am ready to start my interview for the {request.role} role. Please introduce yourself and ask the first question.",
                }
            )
        else:
            for m in request.messages:
                formatted_messages.append({"role": m["role"], "content": m["content"]})

        response = await client.chat.completions.create(
            model=model_name,
            messages=formatted_messages,
        )
        return {"reply": response.choices[0].message.content.strip()}
    except Exception as e:
        print(f"Interview error: {e}")
        return {
            "reply": "Impressive point! Unfortunately my AI connection experienced a brief hiccup. Could you walk me through a critical project you've completed recently?"
        }


@router.post("/quiz")
async def generate_quiz(request: RoleRequest):
    client, model_name = get_ai_client()
    if not client:
        return [
            {
                "question": f"[MOCK] What is a core principle in {request.role}?",
                "options": ["Scalability", "Typing fast", "Ignoring bugs", "Deleting logs"],
                "correctAnswer": "Scalability",
                "explanation": "Scalability is often a critical factor across different technical domains.",
            },
            {
                "question": f"[MOCK] Which tool is most commonly used by {request.role} professionals?",
                "options": ["Hammer", "Git", "Screwdriver", "Paint"],
                "correctAnswer": "Git",
                "explanation": "Git is an industry standard version control system.",
            },
        ]

    try:
        system_instruction = (
            "You are an expert technical assessor. Generate a 5-question multiple-choice quiz "
            "tailored to the specific professional role provided by the user. "
            'Output JSON EXACTLY in this schema (an array of objects): '
            '[{"question": "...", "options": ["A", "B", "C", "D"], "correctAnswer": "...", "explanation": "..."}]. '
            "Ensure the correctAnswer exactly matches one of the options. "
            "Do not include any text, markdown formatting, or triple backticks outside the JSON array."
        )

        response = await client.chat.completions.create(
            model=model_name,
            messages=[
                {"role": "system", "content": system_instruction},
                {"role": "user", "content": f"Role: {request.role}"},
            ],
        )
        return extract_json_payload(response.choices[0].message.content)
    except Exception as e:
        print(f"Quiz error: {e}")
        return [
            {
                "question": "Which version control system is standard in modern engineering teams?",
                "options": ["Git", "FTP", "Zip archives", "Email attachments"],
                "correctAnswer": "Git",
                "explanation": f"Fallback question shown because live quiz generation encountered an error: {str(e)}",
            }
        ]
