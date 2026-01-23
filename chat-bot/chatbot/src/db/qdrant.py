"""
Qdrant vector database client.

Provides connection to Qdrant and collection management for book content embeddings.
Uses the latest Qdrant Query API (v1.10.0+) for optimal performance.
"""
from qdrant_client import QdrantClient
from qdrant_client.models import (
    Distance,
    VectorParams,
    PointStruct,
    Filter,
    FieldCondition,
    MatchValue,
    SearchParams,
    HnswConfigDiff
)
from typing import List, Dict, Any, Optional
import uuid
import logging

from ..config.settings import settings

# Configure logger
logger = logging.getLogger(__name__)


class QdrantService:
    """Qdrant vector database service for semantic search."""

    def __init__(self):
        """Initialize Qdrant client."""
        self.client = QdrantClient(
            url=settings.qdrant_url,
            api_key=settings.qdrant_api_key,
        )
        self.collection_name = settings.qdrant_collection

    def init_collection(self):
        """
        Initialize Qdrant collection with proper configuration.

        Creates collection if it doesn't exist with:
        - 768 dimensions (Gemini text-embedding-004)
        - Cosine distance metric
        - HNSW indexing (m=16, ef_construct=100)

        This method is idempotent and safe to call multiple times.
        """
        try:
            # Check if collection exists
            collections = self.client.get_collections().collections
            collection_names = [col.name for col in collections]

            if self.collection_name in collection_names:
                logger.info(f"Collection '{self.collection_name}' already exists, skipping creation")
                return

            # Create collection with typed HnswConfigDiff model
            self.client.create_collection(
                collection_name=self.collection_name,
                vectors_config=VectorParams(
                    size=768,  # Gemini text-embedding-004 dimension
                    distance=Distance.COSINE,
                ),
                hnsw_config=HnswConfigDiff(
                    m=16,
                    ef_construct=100,
                )
            )
            logger.info(f"Successfully created collection '{self.collection_name}' with 768-dim vectors and cosine distance")

        except Exception as e:
            logger.error(f"Failed to initialize collection '{self.collection_name}': {e}")
            raise

    def upsert_chunks(
        self,
        chunks: List[Dict[str, Any]],
        vectors: List[List[float]]
    ) -> None:
        """
        Upsert book content chunks with embeddings to Qdrant.

        Args:
            chunks: List of chunk metadata dicts
            vectors: List of embedding vectors (768-dim)
        """
        try:
            points = [
                PointStruct(
                    id=str(uuid.uuid4()),
                    vector=vector,
                    payload=chunk
                )
                for chunk, vector in zip(chunks, vectors)
            ]

            self.client.upsert(
                collection_name=self.collection_name,
                points=points,
                wait=True  # Ensure synchronous completion
            )
            logger.info(f"Successfully upserted {len(points)} chunks to collection '{self.collection_name}'")

        except Exception as e:
            logger.error(f"Failed to upsert chunks to collection '{self.collection_name}': {e}")
            raise

    def search(
        self,
        query_vector: List[float],
        limit: int = 5,
        score_threshold: float = 0.7,
        filter_dict: Optional[Dict[str, Any]] = None
    ) -> List[Dict[str, Any]]:
        """
        Search for similar chunks using vector similarity.

        Uses the latest Qdrant Query API (v1.10.0+) for optimal performance.

        Args:
            query_vector: Query embedding (768-dim)
            limit: Number of results to return (default: 5)
            score_threshold: Minimum similarity score (default: 0.7)
            filter_dict: Optional metadata filters (e.g., {"chapter": "Chapter 3"})

        Returns:
            List of matching chunks with scores and metadata
        """
        try:
            # Build proper Filter object if filters provided
            query_filter = None
            if filter_dict:
                conditions = []
                for key, value in filter_dict.items():
                    conditions.append(
                        FieldCondition(
                            key=key,
                            match=MatchValue(value=value)
                        )
                    )
                query_filter = Filter(must=conditions)

            # Use query_points (recommended as of v1.10.0)
            results = self.client.query_points(
                collection_name=self.collection_name,
                query=query_vector,
                limit=limit,
                score_threshold=score_threshold,
                query_filter=query_filter,
                with_payload=True,
                with_vectors=False,  # Don't return vectors to save bandwidth
                search_params=SearchParams(
                    hnsw_ef=128,  # Higher ef for better accuracy
                    exact=False,  # Use approximate search for speed
                )
            )

            logger.info(f"Search executed on collection '{self.collection_name}': found {len(results.points)} results (limit={limit}, threshold={score_threshold})")

            # Convert QueryResponse to our format
            return [
                {
                    "id": point.id,
                    "score": point.score,
                    "payload": point.payload,
                }
                for point in results.points
            ]

        except Exception as e:
            logger.error(f"Search failed on collection '{self.collection_name}': {e}")
            raise

    def close(self):
        """Close Qdrant client connection."""
        self.client.close()


# Global Qdrant service instance
qdrant_service = QdrantService()
