import chromadb
import time
import uuid
from config import CHROMA_COLLECTION_NAME, CHROMA_TOP_K
from embedding_engine import get_embedding

class MemoryEngine:
    def __init__(self):
        self.client = chromadb.PersistentClient(path="./chroma_db")
        self.collection = self.client.get_or_create_collection(
            name=CHROMA_COLLECTION_NAME,
            metadata={"hnsw:space": "cosine"}
        )

    def store_message(self, role: str, content: str, session_id: str):
        if not content.strip(): return
        
        self.collection.add(
            ids=[str(uuid.uuid4())],
            embeddings=[get_embedding(content)],
            documents=[content],
            metadatas=[{"role": role, "session_id": session_id, "ts": time.time()}]
        )

    def retrieve_relevant(self, query: str, session_id: str):
        if not query.strip(): return ""

        results = self.collection.query(
            query_embeddings=[get_embedding(query)],
            n_results=CHROMA_TOP_K,
            where={"session_id": session_id}
        )
        
        docs = results.get("documents", [[]])[0]
        return "\n".join([f"- {d}" for d in docs]) if docs else ""
