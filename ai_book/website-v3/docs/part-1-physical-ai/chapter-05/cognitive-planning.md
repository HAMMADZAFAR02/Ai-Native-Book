---
sidebar_position: 4
---

# Cognitive Planning with LLMs

## Why LLMs for Robot Planning

Traditional robot planning systems use symbolic reasoning, search algorithms, or behavior trees to decompose tasks. These approaches work well for structured domains with well-defined action spaces, but they struggle with the ambiguity and variability of natural language instructions. When a user says "Clean up the living room," a traditional planner needs explicit rules defining what "clean up" means, which objects belong where, and how to prioritize actions.

Large Language Models offer a fundamentally different approach. Trained on vast corpora of human-written text—including instructions, procedures, task descriptions, and common-sense knowledge—LLMs have learned implicit representations of how tasks decompose into steps. They understand that "clean up" typically involves identifying misplaced objects, categorizing them, and returning them to appropriate locations. This knowledge emerges from training data, not explicit programming.

**Task Decomposition**: LLMs excel at breaking high-level goals into sequential subtasks. Given "Make breakfast," an LLM can infer the steps: retrieve ingredients, prepare cooking equipment, execute cooking procedures, and serve the meal. This decomposition leverages patterns learned from recipes, how-to guides, and procedural text.

**Structured Outputs**: Modern LLMs can be prompted to generate outputs in specific formats. By designing prompts that request step-by-step plans with standardized action labels (STEP 1, STEP 2, etc.), we ensure LLM outputs are parseable by robot control systems. This bridges the gap between free-form natural language and structured robot commands.

**Contextual Reasoning**: LLMs consider context when planning. If you say "Put the dishes away" in a kitchen, the LLM infers dishes should go in cabinets. The same command in a dining room might mean clearing the table. This contextual awareness reduces the need for environment-specific programming.

:::info Did You Know?
Research shows that GPT-4 achieves over 80% accuracy on household task decomposition benchmarks, correctly breaking complex instructions like "Prepare the guest room" into appropriate sequences of cleaning, organizing, and setup actions. This performance rivals human-generated task plans for common scenarios.
:::

## LLM API Setup

Several LLM providers offer APIs suitable for robotics planning. Your choice depends on factors like cost, latency, output quality, and deployment constraints.

**OpenAI GPT-4**: The most capable commercial option. GPT-4 excels at complex reasoning and produces high-quality structured outputs. Typical latency is 2-5 seconds for planning requests. Pricing is token-based (approximately $0.03 per 1K input tokens, $0.06 per 1K output tokens). For robotics applications generating 10-20 plans per hour, monthly costs are typically $5-20.

**Anthropic Claude**: Comparable to GPT-4 in reasoning capability with similar pricing. Claude offers longer context windows (up to 200K tokens), useful for providing extensive environmental context or robot capability descriptions. Latency is similar to GPT-4.

**Open-Source Alternatives**: Models like Llama 3, Mistral, or Phi-3 can run locally, eliminating API costs and latency. However, they require significant GPU resources (16GB+ VRAM for 7B parameter models) and may produce lower-quality plans than commercial options. For learning and prototyping, open-source models offer a cost-effective starting point.

**Installation Example (OpenAI)**:
```bash
pip install openai
export OPENAI_API_KEY='your-api-key-here'
```

**Installation Example (Anthropic)**:
```bash
pip install anthropic
export ANTHROPIC_API_KEY='your-api-key-here'
```

**Basic API Call**:
```python
# Example 1: LLM API Call for Robotics Planning
import anthropic
import os

def generate_plan(natural_language_command):
    """
    Generate structured action plan from natural language using LLM

    Args:
        natural_language_command: User instruction (e.g., "Find the cup")

    Returns:
        Structured plan as text
    """
    client = anthropic.Anthropic(api_key=os.environ.get("ANTHROPIC_API_KEY"))

    # Craft prompt for structured output
    prompt = f"""You are a robot task planner. Given a natural language command,
generate a step-by-step action plan using this format:

STEP 1: [action] [parameters]
STEP 2: [action] [parameters]
...

Available actions: navigate, grasp, place, scan
Parameters: Use (x, y) for positions, object names for targets

Command: {natural_language_command}

Plan:"""

    # Call LLM API
    response = client.messages.create(
        model="claude-3-5-sonnet-20241022",
        max_tokens=500,
        messages=[{"role": "user", "content": prompt}]
    )

    plan_text = response.content[0].text
    return plan_text

# Usage
if __name__ == "__main__":
    command = "Find the blue box and place it on the shelf"
    plan = generate_plan(command)
    print(plan)
    # Output:
    # STEP 1: scan area: living_room
    # STEP 2: navigate to (2.0, 3.0)
    # STEP 3: grasp object: blue_box
    # STEP 4: navigate to (5.0, 1.0)
    # STEP 5: place object: shelf
```

## Prompt Engineering for Robotics

The quality of LLM-generated plans depends heavily on prompt design. Effective prompts specify the output format, constrain the action space, and provide relevant context.

**Key Prompt Components**:

1. **Role Definition**: "You are a robot task planner" sets the context and primes the LLM for robotics-specific reasoning.

2. **Format Specification**: Explicitly define the output structure. Use examples to demonstrate the desired format:
   ```
   STEP 1: navigate to (x, y)
   STEP 2: grasp object: [object_name]
   ```

3. **Action Space**: List available actions to constrain the LLM's outputs. Without this constraint, the LLM might generate actions the robot cannot execute (e.g., "open door" when the robot lacks manipulation capabilities).

4. **Parameter Types**: Specify how parameters should be formatted. For navigation, use coordinate tuples. For manipulation, use object names. This standardization simplifies parsing.

5. **Context (Optional)**: Provide environmental information or robot capabilities to improve plan quality. For example: "The robot is currently at (0, 0). Known object locations: cup at (1, 2), shelf at (5, 1)."

:::tip Prompt Template
```
You are a robot task planner for a mobile manipulator.

Available actions:
- navigate to (x, y): Move to coordinates
- scan area: [area_name]: Detect objects in area
- grasp object: [object_name]: Pick up object
- place object: [location]: Put down held object

Current state:
- Robot position: (0, 0)
- Held object: none

Generate a step-by-step plan for: {user_command}

Format each step as:
STEP N: [action] [parameters]
```
:::

**Iterative Refinement**: Test your prompts with diverse commands and refine based on output quality. Common issues include:
- LLM generates invalid actions → Add explicit action constraints
- Parameters are ambiguous → Provide parameter format examples
- Plans are too verbose → Add "Be concise" instruction
- Plans skip necessary steps → Add "Include all required steps" instruction

## Plan Parsing and Validation

Once the LLM generates a plan, you must parse the text into structured data that robot control systems can execute. This involves extracting action types and parameters, then validating the plan for safety and feasibility.

**Parsing Strategy**: Use regular expressions to extract structured information from the LLM's text output:

```python
# Example 2: Parsing LLM-Generated Plans
import re
from typing import List, Dict

def parse_plan(plan_text: str) -> List[Dict]:
    """
    Parse structured plan text into action list

    Args:
        plan_text: LLM-generated plan with STEP N: format

    Returns:
        List of action dictionaries
    """
    actions = []

    # Extract steps using regex
    step_pattern = r"STEP \d+: (\w+)(.*)"
    matches = re.findall(step_pattern, plan_text)

    for action_type, params_str in matches:
        action = {"type": action_type.lower()}

        # Parse parameters based on action type
        if action_type.lower() == "navigate":
            # Extract coordinates: "to (1.0, 2.0)"
            coord_match = re.search(r"\(([^,]+),\s*([^)]+)\)", params_str)
            if coord_match:
                action["x"] = float(coord_match.group(1))
                action["y"] = float(coord_match.group(2))

        elif action_type.lower() in ["grasp", "place"]:
            # Extract object name: "object: cup"
            obj_match = re.search(r"object:\s*(\w+)", params_str)
            if obj_match:
                action["object"] = obj_match.group(1)

        elif action_type.lower() == "scan":
            # Extract area: "area: kitchen"
            area_match = re.search(r"area:\s*(\w+)", params_str)
            if area_match:
                action["area"] = area_match.group(1)

        actions.append(action)

    return actions

# Usage
plan_text = """
STEP 1: scan area: kitchen
STEP 2: navigate to (2.0, 3.0)
STEP 3: grasp object: cup
STEP 4: navigate to (0.0, 0.0)
STEP 5: place object: counter
"""

actions = parse_plan(plan_text)
print(actions)
# Output:
# [
#   {"type": "scan", "area": "kitchen"},
#   {"type": "navigate", "x": 2.0, "y": 3.0},
#   {"type": "grasp", "object": "cup"},
#   {"type": "navigate", "x": 0.0, "y": 0.0},
#   {"type": "place", "object": "counter"}
# ]
```

**Validation**: Before executing a plan, validate it for safety and feasibility:

```python
def validate_plan(actions: List[Dict], robot_capabilities: List[str]) -> bool:
    """
    Validate plan for safety and feasibility

    Args:
        actions: Parsed action list
        robot_capabilities: List of actions robot can perform

    Returns:
        True if plan is valid, False otherwise
    """
    for action in actions:
        # Check action type is valid
        if action["type"] not in robot_capabilities:
            print(f"Invalid action type: {action['type']}")
            return False

        # Check required parameters exist
        if action["type"] == "navigate":
            if "x" not in action or "y" not in action:
                print("Navigate action missing coordinates")
                return False

        if action["type"] == "grasp":
            if "object" not in action:
                print("Grasp action missing object parameter")
                return False

        # Safety checks (example: workspace boundaries)
        if action["type"] == "navigate":
            if abs(action["x"]) > 10 or abs(action["y"]) > 10:
                print("Navigation target outside safe workspace")
                return False

    return True
```

## Execution and Error Handling

With a validated plan, the final step is executing actions sequentially via ROS 2 topics and services:

```python
# Example 3: Plan Execution with ROS 2 Integration
import rclpy
from rclpy.node import Node
from geometry_msgs.msg import PoseStamped
from std_msgs.msg import String

class PlanExecutorNode(Node):
    def __init__(self):
        super().__init__('plan_executor_node')

        # Create publishers for different action types
        self.nav_goal_pub = self.create_publisher(PoseStamped, '/goal_pose', 10)
        self.grasp_pub = self.create_publisher(String, '/grasp_command', 10)
        self.scan_pub = self.create_publisher(String, '/scan_command', 10)

    def execute_plan(self, actions: List[Dict]):
        """Execute action plan sequentially via ROS 2"""
        for i, action in enumerate(actions):
            self.get_logger().info(f"Executing step {i+1}/{len(actions)}: {action}")

            try:
                if action["type"] == "navigate":
                    self.execute_navigation(action["x"], action["y"])

                elif action["type"] == "grasp":
                    self.execute_grasp(action["object"])

                elif action["type"] == "place":
                    self.execute_place(action["object"])

                elif action["type"] == "scan":
                    self.execute_scan(action["area"])

                # Wait for action completion (simplified)
                self.wait_for_completion()

            except Exception as e:
                self.get_logger().error(f"Error executing step {i+1}: {e}")
                # Handle failure: re-plan or request assistance
                self.handle_execution_failure(action, i)
                break

    def execute_navigation(self, x: float, y: float):
        """Publish navigation goal"""
        goal = PoseStamped()
        goal.header.frame_id = "map"
        goal.header.stamp = self.get_clock().now().to_msg()
        goal.pose.position.x = x
        goal.pose.position.y = y
        self.nav_goal_pub.publish(goal)

    def execute_grasp(self, object_name: str):
        """Publish grasp command"""
        msg = String()
        msg.data = object_name
        self.grasp_pub.publish(msg)

    def execute_place(self, location: str):
        """Publish place command"""
        msg = String()
        msg.data = location
        self.grasp_pub.publish(msg)

    def execute_scan(self, area: str):
        """Publish scan command"""
        msg = String()
        msg.data = area
        self.scan_pub.publish(msg)

    def wait_for_completion(self):
        """Wait for current action to complete (simplified)"""
        # In real implementation: use action clients with feedback
        import time
        time.sleep(2)  # Placeholder

    def handle_execution_failure(self, failed_action: Dict, step_num: int):
        """Handle execution failures"""
        self.get_logger().warn(f"Action failed: {failed_action}")
        # Options: retry, re-plan with LLM, request human assistance
```

**Failure Handling Strategies**:
- **Retry**: Attempt the same action again (useful for transient failures)
- **Re-plan**: Call the LLM again with updated context about the failure
- **Human Assistance**: Request operator intervention for unrecoverable failures

:::tip Key Takeaways
- **LLMs enable** task decomposition through learned patterns from training data, not explicit programming
- **Prompt engineering** is critical—specify output format, action space, and parameter types clearly
- **Plan parsing** uses regex to extract structured actions and parameters from LLM text outputs
- **Validation layers** check plans for safety and feasibility before execution
- **Sequential execution** with error handling enables robust plan execution via ROS 2 topics and services
:::

In the next section, we'll integrate computer vision to enable robots to perceive their environment, allowing LLM-generated plans to reference real objects detected in camera feeds.
