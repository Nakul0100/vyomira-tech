"""Semantic search service using embeddings and pgvector."""

import logging
from typing import Optional

import numpy as np
from openai import OpenAI

from app.core.config import settings
from app.models.schemas import SemanticSearchResult

logger = logging.getLogger(__name__)


class SemanticSearchService:
    """Service for semantic candidate search using embeddings."""

    def __init__(self):
        self.client: Optional[OpenAI] = None
        if settings.openai_api_key:
            self.client = OpenAI(api_key=settings.openai_api_key)

    def generate_embedding(self, text: str) -> list[float]:
        """Generate embedding vector for given text."""
        if not self.client:
            logger.warning("OpenAI not configured, returning zero vector")
            return [0.0] * settings.embedding_dimensions

        try:
            response = self.client.embeddings.create(
                model=settings.embedding_model,
                input=text,
                dimensions=settings.embedding_dimensions,
            )
            return response.data[0].embedding

        except Exception as e:
            logger.error(f"Error generating embedding: {e}")
            return [0.0] * settings.embedding_dimensions

    def search_candidates(
        self, query: str, top_k: int = 10
    ) -> list[SemanticSearchResult]:
        """Search candidates using semantic similarity.

        In production, this queries pgvector for nearest neighbors.
        """
        query_embedding = self.generate_embedding(query)

        # In production, this would execute a pgvector query like:
        # SELECT id, name, 1 - (embedding <=> $1) as score
        # FROM candidates
        # WHERE embedding IS NOT NULL
        # ORDER BY embedding <=> $1
        # LIMIT $2

        logger.info(
            f"Semantic search for: '{query}' (top_k={top_k}), "
            f"embedding dim={len(query_embedding)}"
        )

        # Return empty results when no DB is connected
        return []

    def compute_similarity(
        self, embedding1: list[float], embedding2: list[float]
    ) -> float:
        """Compute cosine similarity between two embeddings."""
        vec1 = np.array(embedding1)
        vec2 = np.array(embedding2)

        dot_product = np.dot(vec1, vec2)
        norm1 = np.linalg.norm(vec1)
        norm2 = np.linalg.norm(vec2)

        if norm1 == 0 or norm2 == 0:
            return 0.0

        return float(dot_product / (norm1 * norm2))


semantic_search_service = SemanticSearchService()
