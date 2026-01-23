"""
Citation mapping for RAG pipeline.

Tracks chunk-to-book-location mapping and generates citations for responses.
"""
from typing import Dict, Any, List, Optional
from dataclasses import dataclass


@dataclass
class BookLocation:
    """Represents a location in the book."""
    chapter: str
    section: str
    page_number: int
    book_id: str
    book_version: str


@dataclass
class ChunkCitation:
    """Citation information for a chunk."""
    chunk_id: str
    location: BookLocation
    excerpt: str
    relevance_score: Optional[float] = None


class CitationMapper:
    """
    Maps chunks to book locations and generates citations.

    Maintains the relationship between text chunks and their source locations
    in the original book for accurate citation generation.
    """

    def create_citation_metadata(
        self,
        chunk_text: str,
        chapter: str,
        section: str,
        page_number: int,
        book_id: str = "default",
        book_version: str = "1.0",
        **additional_metadata
    ) -> Dict[str, Any]:
        """
        Create citation metadata for a chunk.

        Args:
            chunk_text: The text content of the chunk
            chapter: Chapter title
            section: Section title
            page_number: Page number in book
            book_id: Book identifier
            book_version: Book version
            **additional_metadata: Additional metadata fields

        Returns:
            Citation metadata dictionary for Qdrant payload
        """
        metadata = {
            "chunk_text": chunk_text,
            "chapter": chapter,
            "section": section,
            "page_number": page_number,
            "book_id": book_id,
            "book_version": book_version,
            **additional_metadata
        }

        return metadata

    def extract_citation_from_payload(
        self,
        chunk_id: str,
        payload: Dict[str, Any],
        score: Optional[float] = None
    ) -> ChunkCitation:
        """
        Extract citation information from Qdrant payload.

        Args:
            chunk_id: Unique chunk identifier
            payload: Qdrant payload containing chunk metadata
            score: Relevance score from search

        Returns:
            ChunkCitation object
        """
        location = BookLocation(
            chapter=payload.get("chapter", "Unknown"),
            section=payload.get("section", "Unknown"),
            page_number=payload.get("page_number", 0),
            book_id=payload.get("book_id", "default"),
            book_version=payload.get("book_version", "1.0")
        )

        # Create excerpt (first 500 chars of chunk text)
        chunk_text = payload.get("chunk_text", "")
        excerpt = chunk_text[:500] + "..." if len(chunk_text) > 500 else chunk_text

        return ChunkCitation(
            chunk_id=chunk_id,
            location=location,
            excerpt=excerpt,
            relevance_score=score
        )

    def format_citation(self, citation: ChunkCitation) -> Dict[str, Any]:
        """
        Format citation for API response.

        Args:
            citation: ChunkCitation object

        Returns:
            Formatted citation dictionary
        """
        return {
            "chunk_id": citation.chunk_id,
            "chapter": citation.location.chapter,
            "section": citation.location.section,
            "page_number": citation.location.page_number,
            "excerpt": citation.excerpt,
        }

    def format_citations(
        self,
        citations: List[ChunkCitation]
    ) -> List[Dict[str, Any]]:
        """
        Format multiple citations for API response.

        Args:
            citations: List of ChunkCitation objects

        Returns:
            List of formatted citation dictionaries
        """
        return [self.format_citation(c) for c in citations]

    def generate_citation_text(self, citation: ChunkCitation) -> str:
        """
        Generate human-readable citation text.

        Args:
            citation: ChunkCitation object

        Returns:
            Formatted citation string (e.g., "Chapter 3, Section 3.2, Page 45")
        """
        return (
            f"{citation.location.chapter}, "
            f"{citation.location.section}, "
            f"Page {citation.location.page_number}"
        )

    def deduplicate_citations(
        self,
        citations: List[ChunkCitation]
    ) -> List[ChunkCitation]:
        """
        Remove duplicate citations based on location.

        Keeps the citation with the highest relevance score for each location.

        Args:
            citations: List of ChunkCitation objects

        Returns:
            Deduplicated list of citations
        """
        seen_locations = {}

        for citation in citations:
            location_key = (
                citation.location.chapter,
                citation.location.section,
                citation.location.page_number
            )

            if location_key not in seen_locations:
                seen_locations[location_key] = citation
            else:
                # Keep citation with higher score
                existing = seen_locations[location_key]
                if (citation.relevance_score or 0) > (existing.relevance_score or 0):
                    seen_locations[location_key] = citation

        return list(seen_locations.values())


# Global citation mapper instance
citation_mapper = CitationMapper()
