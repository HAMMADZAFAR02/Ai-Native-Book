"""
Book content indexing script.

Chunks book content, generates embeddings, and uploads to Qdrant.

Usage:
    python scripts/index_book.py --book-id "robotics-book" --book-version "1.0" \\
        --content-path "data/book_content.txt" --chapter "Chapter 3" \\
        --section "Kinematics" --start-page 45
"""
import argparse
import asyncio
import sys
from pathlib import Path

# Add parent directory to path for imports
sys.path.insert(0, str(Path(__file__).parent.parent))

from src.rag.chunker import chunker
from src.rag.embedder import embedder
from src.rag.citation import citation_mapper
from src.db.qdrant import qdrant_service
from src.config.settings import settings


async def index_book_content(
    book_id: str,
    book_version: str,
    content_path: str,
    chapter: str,
    section: str,
    start_page: int,
    content_type: str = "text"
):
    """
    Index book content into Qdrant.

    Args:
        book_id: Unique book identifier
        book_version: Book version (e.g., "1.0")
        content_path: Path to text file containing book content
        chapter: Chapter title
        section: Section title
        start_page: Starting page number
        content_type: Content type (text, code, diagram, equation, table)
    """
    print(f"📚 Indexing book content: {book_id} v{book_version}")
    print(f"📄 Reading from: {content_path}")

    # Read content
    try:
        with open(content_path, 'r', encoding='utf-8') as f:
            content = f.read()
    except FileNotFoundError:
        print(f"❌ Error: File not found: {content_path}")
        return
    except Exception as e:
        print(f"❌ Error reading file: {e}")
        return

    print(f"📝 Content length: {len(content)} characters")

    # Initialize Qdrant collection
    print("🔧 Initializing Qdrant collection...")
    qdrant_service.init_collection()

    # Chunk content
    print("✂️  Chunking content...")
    chunks = chunker.chunk_text(
        text=content,
        metadata={
            "book_id": book_id,
            "book_version": book_version,
            "chapter": chapter,
            "section": section,
            "content_type": content_type,
        }
    )
    print(f"✅ Created {len(chunks)} chunks")

    # Generate embeddings
    print("🧠 Generating embeddings...")
    chunk_texts = [chunk.text for chunk in chunks]
    embeddings = embedder.embed_batch(chunk_texts, batch_size=100)
    print(f"✅ Generated {len(embeddings)} embeddings")

    # Prepare payloads with citation metadata
    print("📋 Preparing payloads...")
    payloads = []
    for i, chunk in enumerate(chunks):
        # Calculate page number (assuming ~500 chars per page)
        page_offset = chunk.start_pos // 500
        page_number = start_page + page_offset

        payload = citation_mapper.create_citation_metadata(
            chunk_text=chunk.text,
            chapter=chapter,
            section=section,
            page_number=page_number,
            book_id=book_id,
            book_version=book_version,
            content_type=content_type,
            chunk_index=chunk.chunk_index,
            total_chunks=len(chunks),
            start_pos=chunk.start_pos,
            end_pos=chunk.end_pos,
        )
        payloads.append(payload)

    # Upload to Qdrant
    print("⬆️  Uploading to Qdrant...")
    qdrant_service.upsert_chunks(chunks=payloads, vectors=embeddings)
    print(f"✅ Successfully indexed {len(chunks)} chunks to Qdrant")

    print(f"\n🎉 Indexing complete!")
    print(f"   Book ID: {book_id}")
    print(f"   Version: {book_version}")
    print(f"   Chapter: {chapter}")
    print(f"   Section: {section}")
    print(f"   Chunks: {len(chunks)}")
    print(f"   Collection: {settings.qdrant_collection}")


def main():
    """Main entry point for indexing script."""
    parser = argparse.ArgumentParser(
        description="Index book content into Qdrant vector database"
    )
    parser.add_argument(
        "--book-id",
        required=True,
        help="Unique book identifier (e.g., 'robotics-fundamentals')"
    )
    parser.add_argument(
        "--book-version",
        required=True,
        help="Book version (e.g., '1.0', '2.0')"
    )
    parser.add_argument(
        "--content-path",
        required=True,
        help="Path to text file containing book content"
    )
    parser.add_argument(
        "--chapter",
        required=True,
        help="Chapter title (e.g., 'Chapter 3: Kinematics')"
    )
    parser.add_argument(
        "--section",
        required=True,
        help="Section title (e.g., '3.2 Inverse Kinematics')"
    )
    parser.add_argument(
        "--start-page",
        type=int,
        required=True,
        help="Starting page number for this content"
    )
    parser.add_argument(
        "--content-type",
        default="text",
        choices=["text", "code", "diagram", "equation", "table"],
        help="Type of content being indexed"
    )

    args = parser.parse_args()

    # Run async indexing
    asyncio.run(index_book_content(
        book_id=args.book_id,
        book_version=args.book_version,
        content_path=args.content_path,
        chapter=args.chapter,
        section=args.section,
        start_page=args.start_page,
        content_type=args.content_type
    ))


if __name__ == "__main__":
    main()
