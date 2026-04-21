from openai import OpenAI
from config import SYSTEM_PROMPT, FREE_MODELS, MAX_HISTORY
from memory_engine import MemoryEngine

class ChatEngine:
    def __init__(self, client: OpenAI):
        self.client = client
        self.memory = MemoryEngine()
        self.conversations = {}

    def _manage_history(self, session_id: str, role: str, content: str):
        if session_id not in self.conversations:
            self.conversations[session_id] = []
        
        self.conversations[session_id].append({"role": role, "content": content})
        
        if len(self.conversations[session_id]) > MAX_HISTORY:
            self.conversations[session_id] = self.conversations[session_id][-MAX_HISTORY:]

    def get_response(self, user_message: str, session_id: str = "default") -> str:
        messages = [{"role": "system", "content": SYSTEM_PROMPT}]

        try:
            memories = self.memory.retrieve_relevant(user_message, session_id)
            if memories:
                messages.append({
                    "role": "system", 
                    "content": f"Past conversation context:\n{memories}"
                })
        except:
            pass

        if session_id in self.conversations:
            messages.extend(self.conversations[session_id])

        messages.append({"role": "user", "content": user_message})

        last_err = "Unknown Error"
        for model in FREE_MODELS:
            try:
                completion = self.client.chat.completions.create(
                    model=model,
                    messages=messages,
                    extra_headers={"X-Title": "NexusMemory Chat"}
                )
                
                res = completion.choices[0].message.content
                
                # Persistence
                self._manage_history(session_id, "user", user_message)
                self._manage_history(session_id, "assistant", res)
                self.memory.store_message("user", user_message, session_id)
                self.memory.store_message("assistant", res, session_id)
                
                return res
            except Exception as e:
                last_err = str(e)
                continue

        raise Exception(f"Service Unavailable: {last_err}")
