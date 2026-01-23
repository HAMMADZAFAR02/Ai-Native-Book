"""
Helper module to import from external agents package (openai-agents).

This module exists to avoid naming conflicts between the local src.agents
package and the installed agents package from openai-agents.
"""
import sys
from pathlib import Path

# Get the parent directory of src to remove from sys.path temporarily
_src_dir = str(Path(__file__).parent.parent)
_chatbot_dir = str(Path(__file__).parent.parent.parent)

# Remove local paths that might shadow the external agents package
_paths_to_remove = [p for p in sys.path if p in (_src_dir, _chatbot_dir)]
for p in _paths_to_remove:
    sys.path.remove(p)

try:
    # Import from the external agents package
    import agents as _external_agents
    Agent = _external_agents.Agent
    Runner = _external_agents.Runner
    function_tool = _external_agents.function_tool
finally:
    # Restore sys.path
    for p in _paths_to_remove:
        if p not in sys.path:
            sys.path.insert(0, p)

__all__ = ['Agent', 'Runner', 'function_tool']
