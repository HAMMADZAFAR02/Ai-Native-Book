---
sidebar_position: 3
---

# Voice-to-Action with Whisper

## Understanding OpenAI Whisper

OpenAI Whisper is a state-of-the-art automatic speech recognition (ASR) system trained on 680,000 hours of multilingual and multitask supervised data. Unlike traditional ASR systems that require domain-specific training, Whisper generalizes across accents, background noise, and technical terminology—making it ideal for robotics applications where voice commands may come from diverse users in varied environments.

**API vs Local Deployment**: Whisper offers two deployment options. The **Whisper API** (cloud-based) provides the simplest integration path. You send audio files to OpenAI's servers and receive transcriptions within 1-3 seconds. This approach requires an internet connection and incurs per-request costs (approximately $0.006 per minute of audio). The **local Whisper** option runs models on your own hardware, eliminating API costs and latency but requiring significant GPU resources (4-8GB VRAM for real-time performance).

For this chapter, we'll focus on the Whisper API as the primary approach. It offers the best balance of accuracy, ease of integration, and development speed for learning VLA systems.

**Accuracy Expectations**: Whisper achieves 95%+ word error rate (WER) for clear speech in quiet environments. Performance degrades with background noise, heavy accents, or domain-specific jargon. For robotics commands—typically short, imperative sentences like "Move forward" or "Pick up the cup"—accuracy exceeds 90% in typical indoor environments. This reliability makes Whisper suitable for production VLA systems with appropriate error handling.

:::info Did You Know?
Whisper was trained on 680,000 hours of multilingual audio data scraped from the web, making it one of the most robust speech recognition systems available. It can transcribe speech in 99 languages and translate many of them to English, enabling multilingual robot control without language-specific models.
:::

## Setting Up the Whisper API

**Prerequisites**: You'll need an OpenAI API key and the Python client library. If you don't have an API key, create an account at platform.openai.com and generate a key from the API keys section.

**Installation**:
```bash
pip install openai
```

**Configuration**: Store your API key securely using environment variables rather than hardcoding it in scripts:

```bash
export OPENAI_API_KEY='your-api-key-here'
```

For persistent configuration, add this line to your `~/.bashrc` or `~/.zshrc` file.

**Basic API Call**: Here's a minimal example demonstrating Whisper transcription:

```python
# Example 1: Basic Whisper API Transcription
import openai
import os

# Initialize OpenAI client
client = openai.OpenAI(api_key=os.environ.get("OPENAI_API_KEY"))

def transcribe_audio(audio_file_path):
    """
    Transcribe audio file using Whisper API

    Args:
        audio_file_path: Path to audio file (mp3, mp4, wav, etc.)

    Returns:
        Transcribed text string
    """
    try:
        with open(audio_file_path, 'rb') as audio_file:
            transcript = client.audio.transcriptions.create(
                model="whisper-1",
                file=audio_file,
                language="en"  # Optional: specify language for better accuracy
            )

        return transcript.text

    except Exception as e:
        print(f"Transcription error: {e}")
        return None

# Usage
if __name__ == "__main__":
    result = transcribe_audio("voice_command.wav")
    print(f"Transcribed: {result}")
    # Output: "Move forward three meters"
```

**Supported Audio Formats**: Whisper accepts mp3, mp4, mpeg, mpga, m4a, wav, and webm formats. Files must be under 25MB. For robotics applications, 16kHz WAV files provide a good balance of quality and file size.

## Voice Command Recognition Workflow

Integrating Whisper into a robotics system requires capturing audio, transcribing it, and handling the results. Here's the complete workflow:

**1. Audio Capture**: Use Python's `sounddevice` or `pyaudio` libraries to record audio from a microphone. For robotics applications, implement voice activity detection (VAD) to automatically start/stop recording when speech is detected, avoiding the need for manual triggers.

**2. Transcription**: Send the recorded audio to Whisper API. Typical latency is 1-3 seconds depending on audio length and network conditions.

**3. Validation**: Check that transcription succeeded and contains valid content. Empty transcriptions or error responses should trigger retry logic or user feedback.

**4. Command Processing**: Parse the transcribed text to extract intent and parameters, then route to appropriate robot subsystems.

## ROS 2 Integration

Once you have transcribed text, the next step is translating natural language commands into ROS 2 messages that control the robot. This requires command parsing and topic publishing.

**Command Parsing**: Extract intent and parameters from transcribed text. A simple approach uses keyword matching:

```python
# Example 2: Voice Command to ROS 2 Integration
import rclpy
from rclpy.node import Node
from geometry_msgs.msg import Twist, PoseStamped
import openai
import os

class VoiceCommandNode(Node):
    def __init__(self):
        super().__init__('voice_command_node')

        # Initialize Whisper client
        self.client = openai.OpenAI(api_key=os.environ.get("OPENAI_API_KEY"))

        # Create ROS 2 publishers
        self.cmd_vel_pub = self.create_publisher(Twist, '/cmd_vel', 10)
        self.goal_pub = self.create_publisher(PoseStamped, '/goal_pose', 10)

        self.get_logger().info('Voice command node initialized')

    def transcribe_audio(self, audio_file_path):
        """Transcribe audio using Whisper API"""
        try:
            with open(audio_file_path, 'rb') as audio_file:
                transcript = self.client.audio.transcriptions.create(
                    model="whisper-1",
                    file=audio_file,
                    language="en"
                )
            return transcript.text
        except Exception as e:
            self.get_logger().error(f"Transcription failed: {e}")
            return None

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
            # Extract location (simplified - real implementation needs NLP)
            return {"intent": "navigate", "location": "kitchen"}
        else:
            return {"intent": "unknown"}

    def execute_command(self, command):
        """Publish ROS 2 messages based on parsed command"""
        if command["intent"] == "move":
            twist = Twist()
            twist.linear.x = command["speed"]
            self.cmd_vel_pub.publish(twist)
            self.get_logger().info(f"Moving {command['direction']}")

        elif command["intent"] == "turn":
            twist = Twist()
            twist.angular.z = command["angular"]
            self.cmd_vel_pub.publish(twist)
            self.get_logger().info(f"Turning {command['direction']}")

        elif command["intent"] == "stop":
            twist = Twist()  # All zeros
            self.cmd_vel_pub.publish(twist)
            self.get_logger().info("Stopping")

        elif command["intent"] == "navigate":
            goal = PoseStamped()
            goal.header.frame_id = "map"
            goal.header.stamp = self.get_clock().now().to_msg()
            # Set goal position (simplified)
            goal.pose.position.x = 2.0
            goal.pose.position.y = 1.0
            self.goal_pub.publish(goal)
            self.get_logger().info(f"Navigating to {command['location']}")

        else:
            self.get_logger().warn("Unknown command, ignoring")

    def process_voice_command(self, audio_file):
        """Main workflow: audio → transcription → parsing → execution"""
        # Step 1: Transcribe
        text = self.transcribe_audio(audio_file)
        if not text:
            return

        self.get_logger().info(f"Transcribed: {text}")

        # Step 2: Parse
        command = self.parse_command(text)
        self.get_logger().info(f"Parsed: {command}")

        # Step 3: Execute
        self.execute_command(command)

def main():
    rclpy.init()
    node = VoiceCommandNode()

    # Process a voice command
    node.process_voice_command("voice_command.wav")

    rclpy.shutdown()

if __name__ == '__main__':
    main()
```

This example demonstrates the complete pipeline from audio file to robot action. The `parse_command` method uses simple keyword matching—sufficient for basic commands but limited for complex instructions. In the next section on cognitive planning, we'll replace this with LLM-based parsing for more sophisticated understanding.

## Error Handling and Validation

Robust voice control requires handling various failure modes:

**Background Noise**: Whisper is relatively noise-resistant, but loud environments can cause transcription errors. Implement confidence scoring by checking transcription length and content. If the transcribed text is very short (< 3 characters) or contains only filler words, prompt the user to repeat the command.

**Unclear Speech**: Mumbled or fast speech may produce garbled transcriptions. Validate commands before execution:

```python
# Example 3: Command Validation
def validate_command(command):
    """
    Validate parsed command before execution

    Returns:
        (is_valid, error_message)
    """
    # Check intent is recognized
    valid_intents = ["move", "turn", "stop", "navigate"]
    if command["intent"] not in valid_intents:
        return False, "Unrecognized command"

    # Check required parameters exist
    if command["intent"] == "move" and "speed" not in command:
        return False, "Move command missing speed parameter"

    if command["intent"] == "navigate" and "location" not in command:
        return False, "Navigate command missing location"

    # Check parameter ranges for safety
    if command["intent"] == "move":
        if command["speed"] > 1.0 or command["speed"] < 0:
            return False, "Speed must be between 0 and 1.0 m/s"

    return True, None

# Usage in execute_command
is_valid, error = validate_command(command)
if not is_valid:
    self.get_logger().error(f"Invalid command: {error}")
    return
```

**Invalid Commands**: When users issue commands outside the robot's capabilities, provide clear feedback. Instead of silently ignoring unknown commands, publish status messages or use text-to-speech to inform the user: "I don't understand that command. Please try again."

**API Failures**: Network issues or API outages can cause transcription failures. Implement retry logic with exponential backoff:

```python
import time

def transcribe_with_retry(audio_file, max_retries=3):
    """Transcribe with automatic retry on failure"""
    for attempt in range(max_retries):
        try:
            result = transcribe_audio(audio_file)
            if result:
                return result
        except Exception as e:
            if attempt < max_retries - 1:
                wait_time = 2 ** attempt  # Exponential backoff
                print(f"Retry {attempt + 1}/{max_retries} after {wait_time}s")
                time.sleep(wait_time)
            else:
                print("Max retries exceeded")
                return None
```

## Troubleshooting Common Issues

**Issue**: "Authentication error" when calling Whisper API
- **Solution**: Verify your API key is set correctly: `echo $OPENAI_API_KEY`. Ensure the key has not expired and has sufficient credits.

**Issue**: Transcription returns empty string
- **Solution**: Check audio file format and size. Ensure the file contains actual speech (not silence). Try playing the file to verify it's not corrupted.

**Issue**: High latency (>5 seconds) for transcription
- **Solution**: Check network connection. Consider reducing audio file size by using lower sample rates (16kHz is sufficient for speech). For real-time applications, explore local Whisper deployment.

**Issue**: Transcription accuracy is poor
- **Solution**: Improve audio quality by using a better microphone or reducing background noise. Specify the language parameter explicitly. Consider using the `prompt` parameter to provide context about expected vocabulary.

## Advanced: Local Whisper Installation

For applications requiring low latency or offline operation, you can run Whisper locally. This requires installing the `whisper` package and downloading model weights:

```bash
pip install openai-whisper
```

Local models range from "tiny" (39M parameters, fast but less accurate) to "large" (1550M parameters, most accurate but slower). For robotics applications, the "base" or "small" models offer good accuracy-speed tradeoffs. See the official Whisper repository for detailed local deployment instructions.

In the next section, we'll enhance command understanding by integrating Large Language Models for cognitive planning, enabling robots to handle complex, multi-step instructions that go beyond simple keyword matching.
