"""
Gemini embeddings for RAG pipeline.

Generates 768-dimensional embeddings using Google's text-embedding-004 model.
"""
import google.generativeai as genai
from typing import List, Optional
from tenacity import retry, stop_after_attempt, wait_exponential

from ..config.settings import settings


class GeminiEmbedder:
    """
    Gemini text embedder for semantic search.

    Uses text-embedding-004 model to generate 768-dimensional embeddings.
    """

    def __init__(self):
        """Initialize Gemini embedder with API key."""
        genai.configure(api_key=settings.google_api_key)
        self.model_name = "models/text-embedding-004"

    @retry(
        stop=stop_after_attempt(3),
        wait=wait_exponential(multiplier=1, min=2, max=10)
    )
    def embed_text(self, text: str) -> List[float]:
        """
        Generate embedding for a single text.

        Args:
            text: Input text to embed

        Returns:
            768-dimensional embedding vector

        Raises:
            Exception: If embedding generation fails after retries
        """
        if not text or not text.strip():
            raise ValueError("Text cannot be empty")

        result = genai.embed_content(
            model=self.model_name,
            content=text,
            task_type="retrieval_document"
        )

        return result['embedding']

    @retry(
        stop=stop_after_attempt(3),
        wait=wait_exponential(multiplier=1, min=2, max=10)
    )
    def embed_batch(
        self,
        texts: List[str],
        batch_size: int = 100
    ) -> List[List[float]]:
        """
        Generate embeddings for multiple texts in batches.

        Args:
            texts: List of texts to embed
            batch_size: Number of texts per batch (max 100)

        Returns:
            List of 768-dimensional embedding vectors

        Raises:
            Exception: If embedding generation fails after retries
        """
        if not texts:
            return []

        embeddings = []

        # Process in batches
        for i in range(0, len(texts), batch_size):
            batch = texts[i:i + batch_size]

            # Filter out empty texts
            valid_batch = [t for t in batch if t and t.strip()]

            if not valid_batch:
                continue

            # Generate embeddings for batch
            result = genai.embed_content(
                model=self.model_name,
                content=valid_batch,
                task_type="retrieval_document"
            )

            embeddings.extend(result['embedding'])

        return embeddings

    def embed_query(self, query: str) -> List[float]:
        """
        Generate embedding for a search query.

        Uses task_type="retrieval_query" for optimal query embeddings.

        Args:
            query: Search query text

        Returns:
            768-dimensional embedding vector
        """
        if not query or not query.strip():
            raise ValueError("Query cannot be empty")

        result = genai.embed_content(
            model=self.model_name,
            content=query,
            task_type="retrieval_query"
        )

        return result['embedding']


# Global embedder instance
embedder = GeminiEmbedder()
