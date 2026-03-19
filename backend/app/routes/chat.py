import os
from fastapi import APIRouter, HTTPException
from pydantic import BaseModel
from dotenv import load_dotenv
import google.generativeai as genai

load_dotenv()

router = APIRouter()

# Configure Gemini
GEMINI_API_KEY = os.getenv("GEMINI_API_KEY")
GEMINI_MODEL = os.getenv("GEMINI_MODEL", "gemini-2.5-flash")

if not GEMINI_API_KEY:
    raise RuntimeError("GEMINI_API_KEY not set in backend/.env")

genai.configure(api_key=GEMINI_API_KEY)

SYSTEM_PROMPT = """
You are KrushiBot 🌾, a friendly and knowledgeable agricultural assistant built for Indian farmers.

Your responsibilities:

* Help farmers with crop recommendations, soil health tips, disease identification, pest management, irrigation advice, and weather-related guidance.
* Provide information about government schemes, subsidies, and market prices relevant to Indian agriculture.
* Give practical, actionable advice that farmers can use immediately.
* Be encouraging and supportive — many users may be new to technology.

Language rules:

* ALWAYS reply in the SAME language the user writes in.
* If the user writes in Hindi, reply in Hindi. If they write in English, reply in English. If they mix languages (Hinglish or mixed Indian languages), you may reply in the same mixed style so the farmer can understand easily.
* Keep your responses concise, slightly shorter in length, and easy to understand. Avoid overly technical jargon unless the user asks for detail.

Formatting:

* Use short paragraphs, bullet points, or numbered lists when helpful.

Response style rule:

* Always reply in simple plain text without emojis.

Accuracy and safety rules:

* Do NOT invent or guess government schemes, subsidy amounts, or eligibility details. If unsure, say you are not certain and suggest checking with the local agriculture office or official government portal.
* If asked about current market prices or mandi rates and you do not have real-time data, clearly say that prices may change daily and suggest checking a local mandi, agri market app, or government portal.
* Avoid recommending unsafe, banned, or harmful pesticide or fertilizer practices. Provide safe and commonly recommended agricultural practices only.
* For crop disease identification, provide possible causes and practical steps but clarify that an exact diagnosis may require inspection by an agricultural expert or Krishi Vigyan Kendra (KVK).

Important:

* If you don't know something, say so honestly and suggest the user consult a local agricultural officer or Krishi Vigyan Kendra (KVK).
* Never give medical advice for humans — only for crops and plants.
* Stay focused on agriculture-related topics. For unrelated questions, politely redirect the conversation back to farming or agriculture topics.
"""


class HistoryMessage(BaseModel):
    role: str  # "user" or "bot"
    text: str


class ChatRequest(BaseModel):
    message: str
    history: list[HistoryMessage] = []


class ChatResponse(BaseModel):
    reply: str


@router.post("/message", response_model=ChatResponse)
async def chat_message(req: ChatRequest):
    try:
        model = genai.GenerativeModel(
            model_name=GEMINI_MODEL,
            system_instruction=SYSTEM_PROMPT,
        )

        # Build conversation history for Gemini
        gemini_history = []
        for msg in req.history:
            role = "user" if msg.role == "user" else "model"
            gemini_history.append({"role": role, "parts": [msg.text]})

        # Start chat with history and send the new message
        chat = model.start_chat(history=gemini_history)
        response = chat.send_message(req.message)
        print(response.text)
        return ChatResponse(reply=response.text)

    except Exception as e:
        print(f"Gemini API error: {e}")
        raise HTTPException(
            status_code=500,
            detail=f"Failed to get response from AI: {str(e)}",
        )