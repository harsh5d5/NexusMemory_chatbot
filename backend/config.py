# ============================================
# config.py — Central Configuration
# ============================================

# System Prompt: Defines the bot's personality
SYSTEM_PROMPT = """You are a helpful, friendly AI assistant. 
You have access to conversation history and should use it to provide contextual, accurate responses.
If the user has told you something before, remember and reference it.
Keep your responses clear, concise, and helpful."""

# List of free models to try via OpenRouter (fallback order)
FREE_MODELS = [
    "google/gemma-4-31b-it:free",
    "google/gemma-4-26b-a4b-it:free",
    "nvidia/nemotron-nano-9b-v2:free",
    "qwen/qwen3-next-80b-a3b-instruct:free",
    "openai/gpt-oss-20b:free",
]

# Max number of recent messages to keep in short-term history (sliding window)
MAX_HISTORY = 20

# ChromaDB settings (for later use with Memory Engine)
CHROMA_COLLECTION_NAME = "chat_memory"
CHROMA_TOP_K = 5  # Number of relevant past messages to retrieve
