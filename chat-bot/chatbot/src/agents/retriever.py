"""
Retriever agent for RAG pipeline using OpenAI Agents SDK.

Uses the official OpenAI Agents SDK with Gemini 2.0 Flash for intelligent
query analysis and vector database search.
"""
from typing import List, Dict, Any, Optional
from ._external import Agent, Runner, function_tool
from ..db.qdrant import qdrant_service
from ..rag.embedder import embedder
from ..rag.citation import citation_mapper, ChunkCitation
from ..config.settings import settings


# Define search tool for the agent
@function_tool
def search_book_content(
    search_query: str,
    chapter_filter: Optional[str] = None,
    section_filter: Optional[str] = None,
    top_k: int = 5,
    score_threshold: float = 0.7
) -> List[Dict[str, Any]]:
    """
    Search book content using semantic similarity.

    Use this to find relevant passages from the book that answer the user's question.
    You can filter by chapter or section if the user mentions specific parts of the book.

    Args:
        search_query: The search query to find relevant content. Reformulate the user's
                     question into a clear search query if needed.
        chapter_filter: Optional chapter filter (e.g., 'Chapter 3'). Use if user mentions
                       a specific chapter.
        section_filter: Optional section filter (e.g., '3.2 Inverse Kinematics'). Use if
                       user mentions a specific section.
        top_k: Number of results to retrieve. Default is 5. Use more for broad topics,
              fewer for specific questions.
        score_threshold: Minimum similarity score (0.0-1.0). Default is 0.7. Lower for
                        broader search, higher for precise matches.

    Returns:
        List of search results with citations
    """
    # Build Qdrant filter
    filter_dict = {}
    if chapter_filter:
        filter_dict["chapter"] = chapter_filter
    if section_filter:
        filter_dict["section"] = section_filter

    # Generate query embedding
    query_vector = embedder.embed_query(search_query)

    # Search Qdrant
    results = qdrant_service.search(
        query_vector=query_vector,
        limit=top_k,
        score_threshold=score_threshold,
        filter_dict=filter_dict if filter_dict else None
    )

    # Convert to serializable format
    search_results = []
    for result in results:
        search_results.append({
            "chunk_id": result["id"],
            "score": result["score"],
            "chapter": result["payload"].get("chapter", ""),
            "section": result["payload"].get("section", ""),
            "page_number": result["payload"].get("page_number", 0),
            "excerpt": result["payload"].get("chunk_text", "")[:500]
        })

    return search_results


class RetrieverAgent:
    """
    Intelligent retriever agent using OpenAI Agents SDK.

    The agent uses the search_book_content tool to:
    - Analyze user queries and extract intent
    - Identify filters from natural language (chapter, section, etc.)
    - Decide optimal search parameters (top_k, threshold)
    - Execute Qdrant searches with intelligent parameters
    """

    def __init__(self):
        """Initialize retriever agent with OpenAI Agents SDK."""
        # Create agent with search tool
        self.agent = Agent(
            name="Book Content Retriever",
            instructions="""You are an intelligent book content retrieval agent.
Your job is to analyze user queries and search the book's vector database effectively.

When a user asks a question:
1. Identify if they mention specific chapters or sections
2. Reformulate their question into a clear search query if needed
3. Decide appropriate search parameters (top_k, threshold)
4. Call the search_book_content function with optimal parameters

Examples:
- "What is inverse kinematics in chapter 3?" → search with chapter_filter="Chapter 3"
- "Explain PID controllers" → search without filters, use clear query
- "Tell me about the section on path planning" → extract section info if possible

Always call the search_book_content tool to retrieve relevant content.""",
            tools=[search_book_content],
            model=settings.gemini_model_retriever  # Use Gemini model
        )

        self.qdrant = qdrant_service
        self.embedder = embedder
        self.citation_mapper = citation_mapper

    async def retrieve(
        self,
        query: str,
        top_k: int = None,
        score_threshold: float = None,
        selected_text: Optional[str] = None,
        filters: Optional[Dict[str, Any]] = None
    ) -> List[ChunkCitation]:
        """
        Retrieve relevant chunks for a query using OpenAI Agents SDK.

        The agent analyzes the query and intelligently decides how to search.

        Args:
            query: User query text
            top_k: Number of chunks to retrieve (default: from settings)
            score_threshold: Minimum similarity score (default: from settings)
            selected_text: Optional text selection to constrain search
            filters: Optional metadata filters (e.g., {"chapter": "Chapter 3"})

        Returns:
            List of ChunkCitation objects with relevance scores
        """
        # Handle selected-text mode (bypass agent for direct search)
        if selected_text:
            return await self._retrieve_from_selected_text(
                query=query,
                selected_text=selected_text,
                top_k=top_k or settings.top_k_chunks
            )

        try:
            # Run agent with OpenAI Agents SDK
            result = await Runner.run(
                self.agent,
                input=f"Find relevant content to answer: {query}"
            )

            # Extract search results from agent's tool calls
            # The agent will have called search_book_content and we get the results
            search_results = self._extract_search_results_from_agent(result)

            # Convert to ChunkCitation objects
            citations = []
            for search_result in search_results:
                citation = self.citation_mapper.extract_citation_from_payload(
                    chunk_id=search_result["chunk_id"],
                    payload={
                        "chapter": search_result["chapter"],
                        "section": search_result["section"],
                        "page_number": search_result["page_number"],
                        "chunk_text": search_result["excerpt"],
                        "book_id": "robotics-book",  # TODO: Make configurable
                        "book_version": "1.0"
                    },
                    score=search_result["score"]
                )
                citations.append(citation)

            return citations

        except Exception as e:
            # Fallback to simple search on errors
            print(f"Agent error in retriever: {e}. Falling back to simple search.")
            return await self._fallback_search(query, top_k, score_threshold)

    def _extract_search_results_from_agent(self, result) -> List[Dict[str, Any]]:
        """
        Extract search results from agent execution result.

        Args:
            result: Result object from Runner.run()

        Returns:
            List of search results
        """
        # The agent's tool calls will have returned search results
        # We need to extract them from the result object
        # TODO: Verify the exact structure of result object

        # For now, assume the result has a way to access tool outputs
        # This might need adjustment based on actual SDK behavior
        if hasattr(result, 'tool_outputs') and result.tool_outputs:
            # Get the last tool output (search results)
            return result.tool_outputs[-1]

        # Fallback: return empty list if we can't extract results
        return []

    async def _fallback_search(
        self,
        query: str,
        top_k: Optional[int],
        score_threshold: Optional[float]
    ) -> List[ChunkCitation]:
        """
        Fallback search without agent (direct Qdrant search).

        Args:
            query: Search query
            top_k: Number of results
            score_threshold: Minimum score

        Returns:
            List of ChunkCitation objects
        """
        # Generate query embedding
        query_vector = self.embedder.embed_query(query)

        # Search Qdrant
        results = self.qdrant.search(
            query_vector=query_vector,
            limit=top_k or settings.top_k_chunks,
            score_threshold=score_threshold or settings.similarity_threshold,
            filter_dict=None
        )

        # Convert to citations
        citations = []
        for result in results:
            citation = self.citation_mapper.extract_citation_from_payload(
                chunk_id=result["id"],
                payload=result["payload"],
                score=result["score"]
            )
            citations.append(citation)

        return citations

    async def _retrieve_from_selected_text(
        self,
        query: str,
        selected_text: str,
        top_k: int
    ) -> List[ChunkCitation]:
        """
        Retrieve from selected text only (selected-text mode).

        In this mode, we don't search Qdrant. Instead, we treat the
        selected text as the only available context.

        Args:
            query: User query
            selected_text: Highlighted text from user
            top_k: Number of chunks (always 1 for selected text)

        Returns:
            Single ChunkCitation with selected text
        """
        # Create a pseudo-citation for selected text
        citation = ChunkCitation(
            chunk_id="selected_text",
            location=self.citation_mapper.extract_citation_from_payload(
                chunk_id="selected_text",
                payload={
                    "chapter": "Selected Text",
                    "section": "User Selection",
                    "page_number": 0,
                    "chunk_text": selected_text,
                    "book_id": "selected",
                    "book_version": "1.0"
                }
            ).location,
            excerpt=selected_text[:500] + "..." if len(selected_text) > 500 else selected_text,
            relevance_score=1.0  # Perfect match since it's user-selected
        )

        return [citation]


# Global retriever agent instance
retriever_agent = RetrieverAgent()
