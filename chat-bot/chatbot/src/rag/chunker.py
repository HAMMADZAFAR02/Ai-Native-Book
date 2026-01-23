"""
Text chunking for RAG pipeline.

Splits book content into semantic chunks with overlap while preserving
code blocks, equations, and natural boundaries.
"""
import re
from typing import List, Dict, Any
from dataclasses import dataclass


@dataclass
class TextChunk:
    """Represents a chunk of text with metadata."""
    text: str
    start_pos: int
    end_pos: int
    chunk_index: int
    metadata: Dict[str, Any]


class TextChunker:
    """
    Chunks text into overlapping segments for RAG pipeline.

    Configuration:
    - chunk_size: 512 tokens (approximately 2048 characters)
    - overlap: 128 tokens (approximately 512 characters)
    - Preserves: code blocks (```), equations ($$), paragraphs
    """

    def __init__(self, chunk_size: int = 512, overlap: int = 128):
        """
        Initialize chunker with size and overlap configuration.

        Args:
            chunk_size: Target chunk size in tokens (default: 512)
            overlap: Overlap size in tokens (default: 128)
        """
        self.chunk_size = chunk_size
        self.overlap = overlap
        # Approximate: 1 token ≈ 4 characters
        self.chunk_chars = chunk_size * 4
        self.overlap_chars = overlap * 4

    def _find_code_blocks(self, text: str) -> List[tuple]:
        """
        Find code block boundaries in text.

        Args:
            text: Input text

        Returns:
            List of (start, end) tuples for code blocks
        """
        code_blocks = []
        pattern = r'```[\s\S]*?```'
        for match in re.finditer(pattern, text):
            code_blocks.append((match.start(), match.end()))
        return code_blocks

    def _find_equation_blocks(self, text: str) -> List[tuple]:
        """
        Find equation block boundaries in text.

        Args:
            text: Input text

        Returns:
            List of (start, end) tuples for equation blocks
        """
        equation_blocks = []
        pattern = r'\$\$[\s\S]*?\$\$'
        for match in re.finditer(pattern, text):
            equation_blocks.append((match.start(), match.end()))
        return equation_blocks

    def _is_in_protected_block(
        self,
        position: int,
        protected_blocks: List[tuple]
    ) -> bool:
        """
        Check if position is inside a protected block.

        Args:
            position: Character position
            protected_blocks: List of (start, end) tuples

        Returns:
            True if position is in a protected block
        """
        for start, end in protected_blocks:
            if start <= position <= end:
                return True
        return False

    def _find_split_point(
        self,
        text: str,
        target_pos: int,
        protected_blocks: List[tuple]
    ) -> int:
        """
        Find optimal split point near target position.

        Prefers: paragraph breaks > sentence breaks > word breaks

        Args:
            text: Input text
            target_pos: Target split position
            protected_blocks: Blocks to avoid splitting

        Returns:
            Optimal split position
        """
        # Search window: ±100 characters from target
        search_start = max(0, target_pos - 100)
        search_end = min(len(text), target_pos + 100)
        search_text = text[search_start:search_end]

        # Try paragraph break (double newline)
        para_breaks = [m.start() for m in re.finditer(r'\n\n', search_text)]
        for pos in sorted(para_breaks, key=lambda p: abs(p - (target_pos - search_start))):
            abs_pos = search_start + pos
            if not self._is_in_protected_block(abs_pos, protected_blocks):
                return abs_pos + 2  # After the double newline

        # Try sentence break (. ! ?)
        sent_breaks = [m.end() for m in re.finditer(r'[.!?]\s+', search_text)]
        for pos in sorted(sent_breaks, key=lambda p: abs(p - (target_pos - search_start))):
            abs_pos = search_start + pos
            if not self._is_in_protected_block(abs_pos, protected_blocks):
                return abs_pos

        # Fallback: word break
        word_breaks = [m.start() for m in re.finditer(r'\s+', search_text)]
        for pos in sorted(word_breaks, key=lambda p: abs(p - (target_pos - search_start))):
            abs_pos = search_start + pos
            if not self._is_in_protected_block(abs_pos, protected_blocks):
                return abs_pos

        # Last resort: target position
        return target_pos

    def chunk_text(
        self,
        text: str,
        metadata: Dict[str, Any] = None
    ) -> List[TextChunk]:
        """
        Split text into overlapping chunks.

        Args:
            text: Input text to chunk
            metadata: Optional metadata to attach to chunks

        Returns:
            List of TextChunk objects
        """
        if not text:
            return []

        metadata = metadata or {}
        chunks = []

        # Find protected blocks (code, equations)
        protected_blocks = (
            self._find_code_blocks(text) +
            self._find_equation_blocks(text)
        )

        position = 0
        chunk_index = 0

        while position < len(text):
            # Calculate chunk end position
            chunk_end = min(position + self.chunk_chars, len(text))

            # Find optimal split point if not at end
            if chunk_end < len(text):
                chunk_end = self._find_split_point(text, chunk_end, protected_blocks)

            # Extract chunk text
            chunk_text = text[position:chunk_end].strip()

            if chunk_text:
                chunk = TextChunk(
                    text=chunk_text,
                    start_pos=position,
                    end_pos=chunk_end,
                    chunk_index=chunk_index,
                    metadata={
                        **metadata,
                        "chunk_index": chunk_index,
                        "total_chunks": None,  # Will be set after all chunks created
                    }
                )
                chunks.append(chunk)
                chunk_index += 1

            # Move position forward with overlap
            position = chunk_end - self.overlap_chars

            # Ensure we make progress
            if position <= chunks[-1].start_pos if chunks else 0:
                position = chunk_end

        # Update total_chunks in metadata
        for chunk in chunks:
            chunk.metadata["total_chunks"] = len(chunks)

        return chunks


# Global chunker instance
chunker = TextChunker(chunk_size=512, overlap=128)
