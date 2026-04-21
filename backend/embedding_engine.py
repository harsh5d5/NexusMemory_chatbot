# ============================================
# embedding_engine.py — The Vector Specialist (Local Ollama Version)
# ============================================

import requests

# Optimization: Using the specific local model you pulled to save API load
OLLAMA_URL = "http://localhost:11434/api/embeddings"
EMBEDDING_MODEL = "nomic-embed-text-v2-moe"

def get_embedding(text: str):
    """
    Translates human text into a mathematical vector using Local Ollama.
    This saves your OpenRouter API credits and works faster.
    """
    if not text.strip():
        return None

    try:
        payload = {
            "model": EMBEDDING_MODEL,
            "prompt": text
        }
        
        # Call local Ollama API
        response = requests.post(OLLAMA_URL, json=payload)
        response.raise_for_status()
        
        # Return the vector (list of numbers)
        return response.json()["embedding"]

    except requests.exceptions.ConnectionError:
        raise Exception("Ollama is not running. Please start Ollama to enable AI Memory.")
    except Exception as e:
        raise Exception(f"Local Embedding generation failed: {str(e)}")
