# Pseudocode Templates: VLA Integration Patterns

**Purpose**: Reference templates for code examples in Chapter 5 content
**Note**: All code is pseudocode for educational purposes, not production-ready

---

## Template 1: Whisper API → ROS 2 Voice Command Publishing

**Use in**: Section 3 (voice-to-action.md)
**Complexity**: Moderate (~50 lines)

```python
# Whisper Voice Command to ROS 2 Integration
import openai
import rclpy
from geometry_msgs.msg import Twist
from geometry_msgs.msg import PoseStamped

class VoiceCommandNode:
    def __init__(self):
        # Initialize ROS 2 node
        rclpy.init()
        self.node = rclpy.create_node('voice_command_node')

        # Create publishers
        self.cmd_vel_pub = self.node.create_publisher(Twist, '/cmd_vel', 10)
        self.goal_pub = self.node.create_publisher(PoseStamped, '/goal_pose', 10)

        # Initialize Whisper client
        self.whisper_client = openai.Audio()

    def transcribe_audio(self, audio_file_path):
        """Transcribe audio using Whisper API"""
        with open(audio_file_path, 'rb') as audio_file:
            transcript = self.whisper_client.transcriptions.create(
                model="whisper-1",
                file=audio_file,
                language="en"
            )
        return transcript.text

    def parse_command(self, text):
        """Parse voice command into intent and parameters"""
        text_lower = text.lower()

        if "move forward" in text_lower or "go forward" in text_lower:
            return {"intent": "move", "direction": "forward", "speed": 0.5}
        elif "turn left" in text_lower:
            return {"intent": "turn", "direction": "left", "angular": 0.5}
        elif "turn right" in text_lower:
            return {"intent": "turn", "direction": "right", "angular": -0.5}
        elif "stop" in text_lower:
            return {"intent": "stop"}
        elif "navigate to" in text_lower:
            # Extract location (simplified)
            return {"intent": "navigate", "location": "kitchen"}
        else:
            return {"intent": "unknown"}

    def execute_command(self, command):
        """Publish ROS 2 messages based on parsed command"""
        if command["intent"] == "move":
            twist = Twist()
            twist.linear.x = command["speed"]
            self.cmd_vel_pub.publish(twist)

        elif command["intent"] == "turn":
            twist = Twist()
            twist.angular.z = command["angular"]
            self.cmd_vel_pub.publish(twist)

        elif command["intent"] == "stop":
            twist = Twist()  # All zeros
            self.cmd_vel_pub.publish(twist)

        elif command["intent"] == "navigate":
            goal = PoseStamped()
            goal.header.frame_id = "map"
            # Set goal position (simplified)
            goal.pose.position.x = 2.0
            goal.pose.position.y = 1.0
            self.goal_pub.publish(goal)

    def process_voice_command(self, audio_file):
        """Main workflow: audio → transcription → parsing → execution"""
        try:
            # Step 1: Transcribe
            text = self.transcribe_audio(audio_file)
            print(f"Transcribed: {text}")

            # Step 2: Parse
            command = self.parse_command(text)
            print(f"Parsed command: {command}")

            # Step 3: Execute
            if command["intent"] != "unknown":
                self.execute_command(command)
                print("Command executed successfully")
            else:
                print("Unknown command, ignoring")

        except Exception as e:
            print(f"Error processing voice command: {e}")
```

---

## Template 2: LLM API → Structured Plan Parsing

**Use in**: Section 4 (cognitive-planning.md)
**Complexity**: Complex (~80 lines)

```python
# LLM Cognitive Planning to ROS 2 Actions
import anthropic  # or openai
import re
from typing import List, Dict

class CognitivePlannerNode:
    def __init__(self):
        # Initialize LLM client
        self.llm_client = anthropic.Anthropic(api_key="your-api-key")

        # Initialize ROS 2 publishers (simplified)
        self.action_publishers = {
            "navigate": self.create_navigation_publisher(),
            "grasp": self.create_grasp_publisher(),
            "place": self.create_place_publisher(),
            "scan": self.create_scan_publisher()
        }

    def generate_plan(self, natural_language_command: str) -> str:
        """Generate structured action plan from natural language using LLM"""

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
        response = self.llm_client.messages.create(
            model="claude-3-5-sonnet-20241022",
            max_tokens=500,
            messages=[{"role": "user", "content": prompt}]
        )

        plan_text = response.content[0].text
        return plan_text

    def parse_plan(self, plan_text: str) -> List[Dict]:
        """Parse structured plan text into action list"""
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

    def validate_plan(self, actions: List[Dict]) -> bool:
        """Validate plan for safety and feasibility"""
        for action in actions:
            # Check action type is valid
            if action["type"] not in self.action_publishers:
                print(f"Invalid action type: {action['type']}")
                return False

            # Check required parameters exist
            if action["type"] == "navigate":
                if "x" not in action or "y" not in action:
                    print("Navigate action missing coordinates")
                    return False

            # Add more validation as needed

        return True

    def execute_plan(self, actions: List[Dict]):
        """Execute action plan sequentially via ROS 2"""
        for i, action in enumerate(actions):
            print(f"Executing step {i+1}: {action}")

            try:
                # Publish to appropriate ROS 2 topic/service
                publisher = self.action_publishers[action["type"]]

                if action["type"] == "navigate":
                    self.publish_navigation_goal(action["x"], action["y"])
                elif action["type"] == "grasp":
                    self.publish_grasp_command(action["object"])
                elif action["type"] == "place":
                    self.publish_place_command(action["object"])
                elif action["type"] == "scan":
                    self.publish_scan_command(action["area"])

                # Wait for action completion (simplified)
                self.wait_for_action_completion()

            except Exception as e:
                print(f"Error executing step {i+1}: {e}")
                # Optionally: re-plan or request human assistance
                break

    def process_command(self, command: str):
        """Main workflow: command → LLM plan → parse → validate → execute"""
        # Step 1: Generate plan
        plan_text = self.generate_plan(command)
        print(f"Generated plan:\n{plan_text}")

        # Step 2: Parse plan
        actions = self.parse_plan(plan_text)
        print(f"Parsed actions: {actions}")

        # Step 3: Validate plan
        if not self.validate_plan(actions):
            print("Plan validation failed, aborting")
            return

        # Step 4: Execute plan
        self.execute_plan(actions)
```

---

## Template 3: YOLO Detection → ROS 2 Vision Publishing

**Use in**: Section 5 (cv-integration.md)
**Complexity**: Moderate (~50 lines)

```python
# Computer Vision Integration with Isaac Sim and ROS 2
from ultralytics import YOLO
import rclpy
from sensor_msgs.msg import Image
from vision_msgs.msg import Detection2DArray, Detection2D
from cv_bridge import CvBridge
import numpy as np

class VisionDetectionNode:
    def __init__(self):
        # Initialize ROS 2 node
        rclpy.init()
        self.node = rclpy.create_node('vision_detection_node')

        # Load pre-trained YOLO model
        self.model = YOLO('yolov8n.pt')  # Nano model for speed

        # Create CV bridge for image conversion
        self.bridge = CvBridge()

        # Subscribe to Isaac Sim camera
        self.camera_sub = self.node.create_subscription(
            Image,
            '/camera/rgb/image_raw',
            self.camera_callback,
            10
        )

        # Publish detections
        self.detection_pub = self.node.create_publisher(
            Detection2DArray,
            '/detections',
            10
        )

    def camera_callback(self, msg: Image):
        """Process camera images and publish detections"""
        try:
            # Convert ROS Image to OpenCV format
            cv_image = self.bridge.imgmsg_to_cv2(msg, desired_encoding='bgr8')

            # Run YOLO detection
            results = self.model(cv_image)

            # Convert to ROS 2 detection messages
            detections = self.convert_to_detection_msg(results[0])

            # Publish detections
            self.detection_pub.publish(detections)

        except Exception as e:
            print(f"Error in camera callback: {e}")

    def convert_to_detection_msg(self, yolo_result) -> Detection2DArray:
        """Convert YOLO results to ROS 2 Detection2DArray message"""
        detection_array = Detection2DArray()
        detection_array.header.stamp = self.node.get_clock().now().to_msg()
        detection_array.header.frame_id = "camera_link"

        # Extract bounding boxes and labels
        boxes = yolo_result.boxes

        for box in boxes:
            detection = Detection2D()

            # Bounding box
            x1, y1, x2, y2 = box.xyxy[0].cpu().numpy()
            detection.bbox.center.x = float((x1 + x2) / 2)
            detection.bbox.center.y = float((y1 + y2) / 2)
            detection.bbox.size_x = float(x2 - x1)
            detection.bbox.size_y = float(y2 - y1)

            # Class and confidence
            detection.results[0].id = int(box.cls[0])
            detection.results[0].score = float(box.conf[0])

            # Class name (e.g., "cup", "box")
            class_name = self.model.names[int(box.cls[0])]

            detection_array.detections.append(detection)

            print(f"Detected: {class_name} (confidence: {box.conf[0]:.2f})")

        return detection_array

    def run(self):
        """Spin ROS 2 node"""
        rclpy.spin(self.node)
```

---

## Template 4: End-to-End VLA Pipeline with Error Handling

**Use in**: Section 6 (capstone-project.md)
**Complexity**: Complex (~120 lines)

```python
# Complete VLA Pipeline Integration
import rclpy
from enum import Enum
from typing import Optional

class TaskState(Enum):
    IDLE = 0
    LISTENING = 1
    PLANNING = 2
    DETECTING = 3
    NAVIGATING = 4
    MANIPULATING = 5
    COMPLETED = 6
    FAILED = 7

class VLAPipeline:
    def __init__(self):
        # Initialize all components
        self.voice_node = VoiceCommandNode()
        self.planner_node = CognitivePlannerNode()
        self.vision_node = VisionDetectionNode()

        # State tracking
        self.current_state = TaskState.IDLE
        self.current_plan = None
        self.detected_objects = {}
        self.retry_count = 0
        self.max_retries = 3

    def execute_task(self, audio_file: str):
        """Execute complete VLA task from voice command"""
        try:
            # Step 1: Voice Command Capture
            self.current_state = TaskState.LISTENING
            print("Step 1: Capturing voice command...")

            voice_text = self.voice_node.transcribe_audio(audio_file)
            print(f"Heard: {voice_text}")

            if not voice_text:
                raise Exception("Failed to transcribe audio")

            # Step 2: LLM Plan Generation
            self.current_state = TaskState.PLANNING
            print("Step 2: Generating action plan...")

            plan_text = self.planner_node.generate_plan(voice_text)
            self.current_plan = self.planner_node.parse_plan(plan_text)

            if not self.planner_node.validate_plan(self.current_plan):
                raise Exception("Invalid plan generated")

            print(f"Plan: {self.current_plan}")

            # Step 3: Execute Plan Steps
            for step_num, action in enumerate(self.current_plan):
                print(f"\nExecuting step {step_num + 1}/{len(self.current_plan)}: {action}")

                success = self.execute_action(action)

                if not success:
                    print(f"Step {step_num + 1} failed")
                    self.handle_failure(action, step_num)
                    break

            # Task completed
            self.current_state = TaskState.COMPLETED
            print("\n✓ Task completed successfully!")

        except Exception as e:
            self.current_state = TaskState.FAILED
            print(f"\n✗ Task failed: {e}")
            self.handle_critical_failure(e)

    def execute_action(self, action: dict) -> bool:
        """Execute a single action from the plan"""
        try:
            if action["type"] == "navigate":
                return self.execute_navigation(action)
            elif action["type"] == "scan":
                return self.execute_scan(action)
            elif action["type"] == "grasp":
                return self.execute_grasp(action)
            elif action["type"] == "place":
                return self.execute_place(action)
            else:
                print(f"Unknown action type: {action['type']}")
                return False

        except Exception as e:
            print(f"Error executing action: {e}")
            return False

    def execute_navigation(self, action: dict) -> bool:
        """Navigate to target position"""
        self.current_state = TaskState.NAVIGATING

        # Publish navigation goal
        goal_x = action.get("x", 0.0)
        goal_y = action.get("y", 0.0)

        print(f"Navigating to ({goal_x}, {goal_y})...")

        # Wait for navigation completion (simplified)
        # In real implementation: use Nav2 action client
        success = self.wait_for_navigation_completion()

        return success

    def execute_scan(self, action: dict) -> bool:
        """Scan area for objects using vision"""
        self.current_state = TaskState.DETECTING

        print("Scanning for objects...")

        # Trigger vision detection
        detections = self.vision_node.get_latest_detections()

        # Store detected objects
        for detection in detections:
            obj_name = detection["class_name"]
            self.detected_objects[obj_name] = detection
            print(f"Found: {obj_name} at {detection['position']}")

        return len(detections) > 0

    def execute_grasp(self, action: dict) -> bool:
        """Grasp target object"""
        self.current_state = TaskState.MANIPULATING

        target_object = action.get("object")

        # Check if object was detected
        if target_object not in self.detected_objects:
            print(f"Object '{target_object}' not found in detections")
            return False

        print(f"Grasping {target_object}...")

        # Execute grasp (simplified)
        # In real implementation: use MoveIt2 or manipulation action
        success = self.execute_manipulation_action("grasp", target_object)

        return success

    def execute_place(self, action: dict) -> bool:
        """Place held object"""
        self.current_state = TaskState.MANIPULATING

        target_location = action.get("location", "shelf")

        print(f"Placing object on {target_location}...")

        # Execute place (simplified)
        success = self.execute_manipulation_action("place", target_location)

        return success

    def handle_failure(self, failed_action: dict, step_num: int):
        """Handle action failure with retry or re-planning"""
        self.retry_count += 1

        if self.retry_count < self.max_retries:
            print(f"Retrying action (attempt {self.retry_count}/{self.max_retries})...")

            # Retry the same action
            success = self.execute_action(failed_action)

            if success:
                # Continue with remaining steps
                remaining_steps = self.current_plan[step_num + 1:]
                for action in remaining_steps:
                    self.execute_action(action)
            else:
                # Re-plan if retry fails
                print("Retry failed, requesting re-plan...")
                self.request_replan()
        else:
            print("Max retries exceeded, requesting human assistance")
            self.request_human_assistance()

    def handle_critical_failure(self, error: Exception):
        """Handle critical failures that prevent task completion"""
        print(f"Critical failure: {error}")
        print("Stopping all robot motion...")

        # Emergency stop
        self.voice_node.execute_command({"intent": "stop"})

        # Log failure for analysis
        self.log_failure(error)

    def request_replan(self):
        """Request LLM to generate alternative plan"""
        print("Requesting alternative plan from LLM...")
        # Implementation: Call LLM with failure context
        pass

    def request_human_assistance(self):
        """Request human intervention"""
        print("Human assistance required!")
        # Implementation: Send notification, wait for input
        pass

# Main execution
if __name__ == "__main__":
    pipeline = VLAPipeline()

    # Example: Execute task from voice command
    pipeline.execute_task("voice_command.wav")
```

---

## Usage Notes

1. **All code is pseudocode**: Simplified for educational clarity, not production-ready
2. **Error handling**: Shown conceptually, real implementation needs more robust handling
3. **ROS 2 integration**: Actual message types and service calls may vary
4. **API keys**: Placeholder values, learners must use their own keys
5. **Timing**: Simplified synchronous execution, real systems need async handling

---

## Integration with Content

- **Template 1** → Section 3, Examples 2-3
- **Template 2** → Section 4, Examples 2-3
- **Template 3** → Section 5, Examples 2-3
- **Template 4** → Section 6, Example 1

Each template should be adapted and explained in the corresponding section with:
- Line-by-line explanation of key concepts
- Discussion of design decisions
- Common pitfalls and how to avoid them
- Extension opportunities for learners
