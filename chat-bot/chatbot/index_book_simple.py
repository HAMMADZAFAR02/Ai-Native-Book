"""
Simple script to index book markdown files into Qdrant.

Usage: python index_book_simple.py
"""
import os
import glob
from pathlib import Path
from qdrant_client import QdrantClient
from qdrant_client.models import Distance, VectorParams, PointStruct
import google.generativeai as genai
from dotenv import load_dotenv
import uuid

# Load environment
load_dotenv()

# Configuration
QDRANT_URL = os.getenv("QDRANT_URL", "http://localhost:6333")
QDRANT_API_KEY = os.getenv("QDRANT_API_KEY", "")
GOOGLE_API_KEY = os.getenv("GOOGLE_API_KEY")
COLLECTION_NAME = "book_content_v1"

# Initialize clients
if QDRANT_API_KEY:
    qdrant = QdrantClient(url=QDRANT_URL, api_key=QDRANT_API_KEY)
    print(f"Connecting to Qdrant Cloud: {QDRANT_URL}")
else:
    qdrant = QdrantClient(url=QDRANT_URL)
    print(f"Connecting to Local Qdrant: {QDRANT_URL}")
genai.configure(api_key=GOOGLE_API_KEY)

def chunk_text(text, chunk_size=500, overlap=100):
    """Split text into overlapping chunks."""
    words = text.split()
    chunks = []
    for i in range(0, len(words), chunk_size - overlap):
        chunk = ' '.join(words[i:i + chunk_size])
        if chunk.strip():
            chunks.append(chunk)
    return chunks

def extract_metadata_from_path(file_path):
    """Extract chapter and section from file path."""
    parts = Path(file_path).parts

    # Find chapter
    chapter = "Unknown"
    for part in parts:
        if part.startswith("chapter-"):
            chapter = part.replace("chapter-", "Chapter ").replace("-", " ").title()
            break

    # Get section from filename
    filename = Path(file_path).stem
    section = filename.replace("-", " ").title()

    return chapter, section

def index_markdown_file(file_path):
    """Index a single markdown file."""
    print(f"Processing: {file_path}")

    # Read file
    with open(file_path, 'r', encoding='utf-8') as f:
        content = f.read()

    # Skip if empty
    if not content.strip():
        print(f"  Skipped (empty)")
        return 0

    # Extract metadata
    chapter, section = extract_metadata_from_path(file_path)

    # Chunk content
    chunks = chunk_text(content)
    print(f"  Created {len(chunks)} chunks")

    if not chunks:
        return 0

    # Generate embeddings
    print(f"  Generating embeddings...")
    embeddings = []
    for chunk in chunks:
        result = genai.embed_content(
            model="models/text-embedding-004",
            content=chunk,
            task_type="retrieval_document"
        )
        embeddings.append(result['embedding'])

    # Create points
    points = []
    for i, (chunk, embedding) in enumerate(zip(chunks, embeddings)):
        point = PointStruct(
            id=str(uuid.uuid4()),
            vector=embedding,
            payload={
                "chunk_text": chunk,
                "chapter": chapter,
                "section": section,
                "page_number": i + 1,
                "book_id": "physical-ai-book",
                "book_version": "1.0",
                "source_file": str(file_path)
            }
        )
        points.append(point)

    # Upload to Qdrant
    qdrant.upsert(collection_name=COLLECTION_NAME, points=points, wait=True)
    print(f"  Uploaded {len(points)} chunks")

    return len(points)

def main():
    """Main indexing function."""
    print("=" * 60)
    print("Book Content Indexer")
    print("=" * 60)

    # Create collection if it doesn't exist
    try:
        qdrant.get_collection(COLLECTION_NAME)
        print(f"Collection '{COLLECTION_NAME}' already exists")
    except:
        print(f"Creating collection '{COLLECTION_NAME}'...")
        qdrant.create_collection(
            collection_name=COLLECTION_NAME,
            vectors_config=VectorParams(size=768, distance=Distance.COSINE)
        )
        print("Collection created!")

    # Find all markdown files
    docs_path = Path(__file__).parent.parent.parent / "ai_book" / "docs"
    if not docs_path.exists():
        docs_path = Path(__file__).parent.parent.parent / "ai_book" / "website-v3" / "docs"

    print(f"\nSearching for markdown files in: {docs_path}")
    md_files = list(docs_path.glob("**/*.md"))
    print(f"Found {len(md_files)} markdown files")

    # Index each file
    total_chunks = 0
    for i, file_path in enumerate(md_files, 1):
        print(f"\n[{i}/{len(md_files)}] {file_path.name}")
        try:
            chunks = index_markdown_file(file_path)
            total_chunks += chunks
        except Exception as e:
            print(f"  ERROR: {e}")

    print("\n" + "=" * 60)
    print(f"Indexing Complete!")
    print(f"Total files processed: {len(md_files)}")
    print(f"Total chunks indexed: {total_chunks}")
    print("=" * 60)

if __name__ == "__main__":
    main()
