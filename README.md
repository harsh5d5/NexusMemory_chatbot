# 🧠 NexusMemory AI
### *The Intelligent Conversational Agent with Long-Term Semantic Memory*

![Main Architecture](/frontend/public/project_flow.png)

---

## 🌟 Overview
NexusMemory is a high-performance, **Multi-Turn Conversational Agent** built using a **RAG (Retrieval-Augmented Generation)** architecture. Unlike standard chatbots, NexusMemory utilizes a vector database to retain "long-term memory," allowing it to remember user facts, preferences, and past interactions across different sessions.

### ⚡ Key Features
- **Semantic Memory**: Uses **ChromaDB** and **Vector Embeddings** to retrieve relevant past contexts.
- **Local Privacy**: Embeddings are generated locally using **Ollama** (`nomic-embed-text`) to save API load and ensure privacy.
- **Smart Orchestration**: Centralized chat engine with **Model Fallback** (tries multiple LLMs via OpenRouter).
- **Premium UI**: A glassmorphic, responsive interface built with **Next.js 14** and **Framer Motion**.
- **Session Isolation**: Unique session IDs ensure private memory streams for different users/chats.

---

## 🛠️ Technology Stack

| Layer | Technology |
|:---|:---|
| **Frontend** | Next.js 14, Tailwind CSS, Lucide Icons, Framer Motion |
| **Backend** | FastAPI (Python 3.10+), Uvicorn |
| **LLM Provider** | OpenRouter (Gemma, Qwen, Nemotron) |
| **Vector DB** | ChromaDB (Persistent Storage) |
| **Embeddings** | Ollama (Local nomic-embed-text) |

---

## 📐 System Architecture

```mermaid
graph TD
    User((User)) -->|Input| UI[Next.js Frontend]
    UI -->|JSON Request| API[FastAPI Backend]
    
    subgraph "The RAG Engine"
        API -->|Orchestrate| CE[Chat Engine]
        CE -->|Query| ME[Memory Engine]
        ME -->|Search| DB[(ChromaDB)]
        ME -->|Local Math| EE[Embedding Engine]
        EE <-->|Text-to-Vector| Ol[Ollama Local]
    end
    
    CE -->|Augmented Prompt| EXT[OpenRouter API]
    EXT -->|AI Response| CE
    CE -->|Final Response| UI
```

---

## 🚀 Getting Started

### 1. Prerequisites
- **Python 3.10+**
- **Node.js 18+**
- **Ollama** installed and running (`ollama pull nomic-embed-text-v2-moe`)

### 2. Installation
```bash
# Clone the repo
git clone https://github.com/yourusername/NexusMemory-AI.git

# Setup Backend
cd backend
pip install -r requirements.txt
# Add your OPENROUTER_API_KEY to .env

# Setup Frontend
cd ../frontend
npm install
```

### 3. Running the Project
```bash
# Terminal 1: Backend
cd backend
python main.py

# Terminal 2: Frontend
cd frontend
npm run dev
```

---

## 📄 License
Distributed under the MIT License. See `LICENSE` for more information.

---
<p align="center">
  Generated with ❤️ for SEM 6 Project • 2024
</p>
