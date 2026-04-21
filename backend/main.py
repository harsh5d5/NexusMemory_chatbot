import os
import uuid
import uvicorn
from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from openai import OpenAI
from dotenv import load_dotenv
from chat_engine import ChatEngine

load_dotenv()

OPENROUTER_API_KEY = os.getenv("OPENROUTER_API_KEY")

client = OpenAI(
  base_url="https://openrouter.ai/api/v1",
  api_key=OPENROUTER_API_KEY,
)

chat_engine = ChatEngine(client)
app = FastAPI(title="NexusMemory API")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

class ChatRequest(BaseModel):
    message: str
    session_id: str = "default"

@app.get("/")
async def root():
    return {"status": "Online", "engine": "Vortex-RAG"}

@app.post("/chat")
async def chat_endpoint(request: ChatRequest):
    if not OPENROUTER_API_KEY:
        raise HTTPException(status_code=500, detail="API Key Missing")
    try:
        response = chat_engine.get_response(request.message, request.session_id)
        return {"response": response, "session_id": request.session_id}
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@app.post("/new-session")
async def new_session():
    return {"session_id": str(uuid.uuid4())}

@app.get("/history/{session_id}")
async def get_history(session_id: str):
    return {"session_id": session_id, "history": chat_engine.conversations.get(session_id, [])}

if __name__ == "__main__":
    uvicorn.run(app, host="0.0.0.0", port=8000)
