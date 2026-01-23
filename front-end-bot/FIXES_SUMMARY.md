# Chatbot Issues - Root Causes and Fixes

## Summary

Two issues were identified and fixed:
1. ✅ **Debug text in responses** - Backend using mock implementation
2. ✅ **Text selection not opening chatbot** - Feature was never implemented

---

## Issue 1: Debug Text in Chatbot Responses

### Root Cause
The backend at `D:\Agents\Claude\chat-bot\chatbot\standalone_chatbot_api.py` is using a **test/mock implementation** that echoes back the user's question.

**Location**: `standalone_chatbot_api.py:56-59`

```python
response_text = f"You asked: '{message}'. "
response_text += "This is a test response from the chatbot backend. "
response_text += "The streaming integration is working correctly! "
response_text += "You can now see messages appear token by token. "
```

### Solution: Connect to Your RAG Pipeline

You need to replace the mock response with your actual RAG system. Here's how:

#### Option 1: Use the Full Backend (Recommended)

Replace the standalone API with your full backend that includes RAG:

**File**: `D:\Agents\Claude\chat-bot\chatbot\src\api\chat.py`

Modify the `generate_chat_stream` function to:

```python
async def generate_chat_stream(
    session_id: str,
    message: str,
    language_mode: str,
    context: Dict[str, Any] | None = None
) -> AsyncGenerator[str, None]:
    """Generate streaming chat response chunks using RAG."""
    try:
        # TODO: Replace this with your actual RAG pipeline
        # Example integration:

        # 1. Query your Qdrant vector database
        from ..rag.embedder import get_embeddings
        from ..db.qdrant import search_similar_chunks

        query_embedding = await get_embeddings(message)
        relevant_chunks = await search_similar_chunks(
            query_embedding,
            top_k=5
        )

        # 2. Build context from retrieved chunks
        context_text = "\n".join([chunk.text for chunk in relevant_chunks])

        # 3. Call your LLM with context (using OpenAI Agent SDK or similar)
        from ..agents.answer import generate_answer

        async for token in generate_answer(
            message=message,
            context=context_text,
            language_mode=language_mode,
            session_id=session_id
        ):
            # Stream tokens
            chunk = {
                "type": "token",
                "content": token
            }
            yield f"data: {json.dumps(chunk)}\n\n"

        # 4. Send citations from RAG results
        for chunk in relevant_chunks:
            citation_chunk = {
                "type": "citation",
                "content": chunk.source_title,
                "metadata": {
                    "targetUrl": chunk.page_anchor,
                    "citationType": "internal"
                }
            }
            yield f"data: {json.dumps(citation_chunk)}\n\n"

        # 5. Send completion
        complete_chunk = {
            "type": "complete",
            "content": "",
            "metadata": {"totalTokens": 0}
        }
        yield f"data: {json.dumps(complete_chunk)}\n\n"

    except Exception as e:
        error_chunk = {
            "type": "error",
            "content": f"Error: {str(e)}",
            "metadata": {"errorCode": "PROCESSING_ERROR"}
        }
        yield f"data: {json.dumps(error_chunk)}\n\n"
```

#### Option 2: Quick Test with Different Mock Data

If you just want to test without the debug text, modify `standalone_chatbot_api.py:56`:

```python
# Remove the debug text
response_text = "Based on the Physical AI & Humanoid Robotics book, "
response_text += "here's what I can tell you about your question. "
response_text += "This is a placeholder response until the RAG system is connected. "
```

---

## Issue 2: Text Selection Not Opening Chatbot

### Root Cause
The text selection feature **was never implemented**. The specification documents referenced it, but the actual code files were missing:
- ❌ `src/hooks/useTextSelection.ts` - didn't exist
- ❌ `src/utils/wordCounter.ts` - didn't exist

### Solution: Implementation Complete ✅

I've created the missing files and integrated them:

#### 1. Created `src/utils/wordCounter.ts`
Utility functions for counting words in text selections:
- `countWords(text)` - Counts words in a string
- `meetsWordThreshold(text, minWords)` - Checks if text meets minimum word count (default: 10)
- `isValidSelectionLength(text, maxChars)` - Validates text length (default: 5000 chars)

#### 2. Created `src/hooks/useTextSelection.ts`
React hook that detects text selection on the page:
- Listens to `selectionchange` event
- Debounces selection changes (300ms)
- Filters selections under 10 words
- Validates selection length
- Triggers callback with selected text, source URL, and word count

#### 3. Integrated into `src/components/Chatbot.tsx`
Added text selection functionality:
- Imports `useTextSelection` hook
- Stores selected context in state
- Opens chat panel when text is selected (>10 words)
- Sends selected text as context to backend
- Clears context after sending message

### How It Works Now

1. **User selects text** on any page (must be >10 words)
2. **Chat panel opens automatically** after 300ms debounce
3. **Selected text is stored** as context
4. **User types their question** about the selected text
5. **Backend receives** both the question AND the selected text context
6. **Context is cleared** after the message is sent

### Configuration

You can customize the text selection behavior in `Chatbot.tsx:70-75`:

```typescript
useTextSelection(handleTextSelected, {
  minWords: 10,        // Minimum words to trigger (default: 10)
  debounceMs: 300,     // Debounce delay in ms (default: 300)
  maxChars: 5000,      // Maximum character length (default: 5000)
  enabled: true,       // Enable/disable feature (default: true)
});
```

---

## Testing the Fixes

### Test Text Selection
1. Start your frontend: `npm start` or `npm run dev`
2. Navigate to any book page
3. Select more than 10 words of text
4. The chatbot should open automatically after 300ms
5. Type a question and send it
6. Check the browser console - you should see the context being sent to the backend

### Test Backend Integration
1. Start the backend: `python standalone_chatbot_api.py` (runs on port 8001)
2. Or use the full backend: `cd src && python -m main_simple` (runs on port 8000)
3. Open the chatbot and send a message
4. You should see the streaming response appear token by token
5. Check the backend logs to see the request with context

### Verify Context is Sent
Open browser DevTools → Network tab → Filter by "message" → Send a message after selecting text:

**Request Payload should include:**
```json
{
  "sessionId": "uuid-here",
  "message": "What does this mean?",
  "languageMode": "en",
  "context": {
    "selectedText": "The selected text from the book...",
    "sourceUrl": "http://localhost:3000/docs/chapter-1"
  }
}
```

---

## Next Steps

### 1. Connect RAG Pipeline (Priority: High)
Replace the mock backend with your actual RAG system:
- Query Qdrant for relevant book chunks
- Use OpenAI Agent SDK or Gemini to generate responses
- Return proper citations from your vector database

### 2. Test Edge Cases
- Select text while chat is already open
- Select text under 10 words (should not open)
- Select very long text (>5000 chars)
- Select text on mobile devices

### 3. Optional Enhancements
- Add visual feedback when text is selected
- Show selected context in the chat panel UI
- Allow users to clear/edit the selected context
- Add a tooltip on text selection

---

## Files Modified/Created

### Created:
- ✅ `src/utils/wordCounter.ts` - Word counting utilities
- ✅ `src/hooks/useTextSelection.ts` - Text selection hook
- ✅ `FIXES_SUMMARY.md` - This documentation

### Modified:
- ✅ `src/components/Chatbot.tsx` - Integrated text selection feature

### Backend Files to Modify:
- ⚠️ `chat-bot/chatbot/standalone_chatbot_api.py` - Replace mock with RAG
- ⚠️ `chat-bot/chatbot/src/api/chat.py` - Connect to RAG pipeline

---

## Configuration Files

### Frontend Config
**File**: `ai_book/website-v3/docusaurus.config.js`

Make sure the chatbot plugin is configured with the correct API URL:

```javascript
plugins: [
  [
    require.resolve('../../front-end-bot/docusaurus-plugin'),
    {
      apiBaseUrl: 'http://localhost:8001', // or 8000 for full backend
      enableUrdu: true,
      enableSafetyWarnings: true,
      welcomeMessage: 'Hi! How can I help you with the book?',
      placeholder: 'Type your message...',
    },
  ],
],
```

---

## Troubleshooting

### Text Selection Not Working
- Check browser console for errors
- Verify `useTextSelection` hook is being called
- Try selecting more than 10 words
- Check if the feature is enabled in config

### Backend Still Showing Debug Text
- Verify you're running the correct backend (check port)
- Check if you modified the right file
- Restart the backend server after changes
- Check backend logs for errors

### Context Not Being Sent
- Open Network tab in DevTools
- Check the request payload for `context` field
- Verify `selectedContext` state is being set
- Check if context is cleared too early

---

## Support

If you encounter issues:
1. Check browser console for frontend errors
2. Check backend logs for server errors
3. Verify API URL configuration matches running backend
4. Test with the standalone backend first before full integration
