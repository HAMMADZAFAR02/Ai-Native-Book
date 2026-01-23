---
sidebar_position: 5
---

# Computer Vision Integration

## The Role of Vision in VLA Systems

Computer vision serves as the perceptual foundation of Vision-Language-Action systems. While LLMs provide cognitive reasoning and voice recognition enables natural language input, vision grounds the robot's understanding in physical reality. When a user says "Pick up the blue box," the vision system answers critical questions: Where is the blue box? What does it look like? Are there obstacles in the path?

In the VLA pipeline, vision operates at two key stages. **During planning**, vision provides environmental context that informs LLM-generated plans. If the LLM generates "STEP 1: navigate to blue_box," the vision system must first detect the blue box and provide its coordinates. **During execution**, vision monitors progress and detects failures. If the robot navigates to where the blue box should be but vision confirms it's not there, the system can trigger re-planning or error recovery.

Unlike traditional robot vision systems that require custom-trained models for each object type, VLA systems leverage **pre-trained object detection models**. Models like YOLO (You Only Look Once), trained on datasets containing millions of labeled images, can detect hundreds of common object categories out-of-the-box. This eliminates the need for collecting training data, labeling images, and training models—tasks that typically require weeks of effort and machine learning expertise.

For robotics applications, vision systems must balance accuracy and speed. A detection model that achieves 99% accuracy but runs at 1 frame per second (FPS) is less useful than a 95% accurate model running at 30 FPS. Real-time feedback enables responsive robot behavior and smooth human-robot interaction.

## Setting Up YOLO for Object Detection

YOLO represents the state-of-the-art in real-time object detection. The latest version, YOLOv8, achieves exceptional performance: 60+ FPS on NVIDIA RTX 4080 GPUs while maintaining high accuracy across 80 object categories from the COCO dataset (Common Objects in Context).

**Installation**: The `ultralytics` package provides a Python interface to YOLOv8:

```bash
pip install ultralytics
```

**Loading Pre-trained Models**: YOLOv8 offers multiple model sizes trading off speed and accuracy:

- **YOLOv8n (nano)**: Fastest, smallest (3.2M parameters), ideal for embedded systems
- **YOLOv8s (small)**: Balanced performance for most robotics applications
- **YOLOv8m (medium)**: Higher accuracy, moderate speed
- **YOLOv8l (large)**: High accuracy, slower inference
- **YOLOv8x (extra-large)**: Maximum accuracy, slowest

For learning and prototyping, start with YOLOv8n or YOLOv8s. These models provide sufficient accuracy for common objects while maintaining real-time performance on consumer GPUs.

```python
# Example 1: Loading Pre-trained YOLO Model
from ultralytics import YOLO

# Load pre-trained model (downloads weights automatically on first run)
model = YOLO('yolov8n.pt')  # Nano model for speed

# Model is ready to use - no training required
# Supports 80 object categories: person, cup, bottle, chair, etc.

# Run inference on an image
results = model('path/to/image.jpg')

# Access detections
for result in results:
    boxes = result.boxes  # Bounding boxes
    for box in boxes:
        class_id = int(box.cls[0])  # Object class
        confidence = float(box.conf[0])  # Detection confidence
        class_name = model.names[class_id]  # Human-readable name

        print(f"Detected: {class_name} (confidence: {confidence:.2f})")
```

**Supported Object Categories**: YOLOv8 pre-trained models detect 80 common objects including: person, bicycle, car, motorcycle, airplane, bus, train, truck, boat, traffic light, fire hydrant, stop sign, parking meter, bench, bird, cat, dog, horse, sheep, cow, elephant, bear, zebra, giraffe, backpack, umbrella, handbag, tie, suitcase, frisbee, skis, snowboard, sports ball, kite, baseball bat, baseball glove, skateboard, surfboard, tennis racket, bottle, wine glass, cup, fork, knife, spoon, bowl, banana, apple, sandwich, orange, broccoli, carrot, hot dog, pizza, donut, cake, chair, couch, potted plant, bed, dining table, toilet, tv, laptop, mouse, remote, keyboard, cell phone, microwave, oven, toaster, sink, refrigerator, book, clock, vase, scissors, teddy bear, hair drier, toothbrush.

This vocabulary covers most household and office objects, making pre-trained YOLO suitable for domestic robotics applications without additional training.

:::info Did You Know?
YOLOv8 achieves 60+ frames per second on an NVIDIA RTX 4080 GPU while maintaining over 50% mean Average Precision (mAP) on the COCO dataset. This real-time performance enables robots to react to dynamic environments—detecting moving objects, tracking people, and updating plans based on changing conditions.
:::

## Isaac Sim Camera Integration

NVIDIA Isaac Sim provides simulated camera sensors that publish images to ROS 2 topics, mimicking real robot cameras. Integrating YOLO with Isaac Sim cameras requires subscribing to image topics, converting ROS messages to formats YOLO expects, and processing frames in real-time.

**Camera Topics**: Isaac Sim cameras typically publish to topics like:
- `/camera/rgb/image_raw`: Raw RGB images
- `/camera/depth/image_raw`: Depth images
- `/camera/camera_info`: Camera calibration parameters

For object detection, subscribe to the RGB image topic.

**Image Conversion**: ROS 2 uses the `sensor_msgs/Image` message type, while YOLO expects NumPy arrays or OpenCV images. The `cv_bridge` package handles this conversion:

```bash
pip install cv-bridge
```

**Complete Integration Example**:

```python
# Example 2: Isaac Sim Camera to YOLO Detection
import rclpy
from rclpy.node import Node
from sensor_msgs.msg import Image
from cv_bridge import CvBridge
from ultralytics import YOLO
import numpy as np

class VisionDetectionNode(Node):
    def __init__(self):
        super().__init__('vision_detection_node')

        # Load pre-trained YOLO model
        self.model = YOLO('yolov8n.pt')

        # Create CV bridge for image conversion
        self.bridge = CvBridge()

        # Subscribe to Isaac Sim camera
        self.camera_sub = self.create_subscription(
            Image,
            '/camera/rgb/image_raw',
            self.camera_callback,
            10
        )

        self.get_logger().info('Vision detection node initialized')

    def camera_callback(self, msg: Image):
        """Process camera images and detect objects"""
        try:
            # Convert ROS Image to OpenCV format
            cv_image = self.bridge.imgmsg_to_cv2(msg, desired_encoding='bgr8')

            # Run YOLO detection
            results = self.model(cv_image)

            # Process detections
            self.process_detections(results[0])

        except Exception as e:
            self.get_logger().error(f"Error in camera callback: {e}")

    def process_detections(self, result):
        """Extract and log detection information"""
        boxes = result.boxes

        for box in boxes:
            # Extract bounding box coordinates
            x1, y1, x2, y2 = box.xyxy[0].cpu().numpy()

            # Extract class and confidence
            class_id = int(box.cls[0])
            confidence = float(box.conf[0])
            class_name = self.model.names[class_id]

            # Log detection
            self.get_logger().info(
                f"Detected: {class_name} at ({x1:.1f}, {y1:.1f}) "
                f"confidence: {confidence:.2f}"
            )

def main():
    rclpy.init()
    node = VisionDetectionNode()
    rclpy.spin(node)
    rclpy.shutdown()

if __name__ == '__main__':
    main()
```

**Performance Considerations**: Processing every camera frame can be computationally expensive. For robotics applications, consider:
- **Frame Skipping**: Process every Nth frame (e.g., every 3rd frame) to reduce CPU/GPU load
- **Confidence Thresholding**: Filter detections below a confidence threshold (e.g., 0.5) to reduce false positives
- **Region of Interest**: Process only relevant image regions when searching for specific objects

## Object Detection Workflow

The complete object detection workflow integrates camera input, YOLO inference, and result processing:

**1. Image Acquisition**: Subscribe to camera topic and receive image messages at camera frame rate (typically 30 FPS).

**2. Preprocessing**: Convert ROS Image messages to OpenCV format. Optionally resize images to match YOLO's expected input size (640x640 pixels by default). YOLO handles resizing automatically, but manual resizing can improve performance.

**3. Inference**: Pass the image to YOLO's prediction method. Inference time depends on model size and hardware (typically 10-50ms on modern GPUs).

**4. Postprocessing**: Extract bounding boxes, class labels, and confidence scores. Filter detections based on confidence thresholds. Convert pixel coordinates to robot coordinate frames if needed for navigation.

**5. Result Publishing**: Publish detections to ROS 2 topics for consumption by planning and control systems.

## Publishing Detection Results to ROS 2

To integrate vision with the broader VLA pipeline, publish detection results to ROS 2 topics that other nodes can subscribe to. The `vision_msgs` package provides standardized message types for detections:

```bash
sudo apt install ros-humble-vision-msgs
```

**Publishing Detections**:

```python
# Example 3: Publishing Detections to ROS 2
from vision_msgs.msg import Detection2DArray, Detection2D, ObjectHypothesisWithPose

class VisionDetectionNode(Node):
    def __init__(self):
        super().__init__('vision_detection_node')

        # ... (previous initialization code)

        # Publish detections
        self.detection_pub = self.create_publisher(
            Detection2DArray,
            '/detections',
            10
        )

    def camera_callback(self, msg: Image):
        """Process camera images and publish detections"""
        try:
            # Convert and detect (as before)
            cv_image = self.bridge.imgmsg_to_cv2(msg, desired_encoding='bgr8')
            results = self.model(cv_image)

            # Convert to ROS 2 detection messages
            detections = self.convert_to_detection_msg(results[0])

            # Publish detections
            self.detection_pub.publish(detections)

        except Exception as e:
            self.get_logger().error(f"Error in camera callback: {e}")

    def convert_to_detection_msg(self, yolo_result) -> Detection2DArray:
        """Convert YOLO results to ROS 2 Detection2DArray message"""
        detection_array = Detection2DArray()
        detection_array.header.stamp = self.get_clock().now().to_msg()
        detection_array.header.frame_id = "camera_link"

        # Extract bounding boxes and labels
        boxes = yolo_result.boxes

        for box in boxes:
            detection = Detection2D()

            # Bounding box center and size
            x1, y1, x2, y2 = box.xyxy[0].cpu().numpy()
            detection.bbox.center.position.x = float((x1 + x2) / 2)
            detection.bbox.center.position.y = float((y1 + y2) / 2)
            detection.bbox.size_x = float(x2 - x1)
            detection.bbox.size_y = float(y2 - y1)

            # Class and confidence
            hypothesis = ObjectHypothesisWithPose()
            hypothesis.hypothesis.class_id = str(int(box.cls[0]))
            hypothesis.hypothesis.score = float(box.conf[0])

            detection.results.append(hypothesis)

            # Add to array
            detection_array.detections.append(detection)

            # Log detection
            class_name = self.model.names[int(box.cls[0])]
            self.get_logger().info(
                f"Published: {class_name} (confidence: {box.conf[0]:.2f})"
            )

        return detection_array
```

**Consuming Detections**: Other nodes in the VLA pipeline (planning, navigation, manipulation) can subscribe to `/detections` to access real-time object information. For example, when the LLM generates "grasp object: cup," the manipulation controller subscribes to `/detections`, filters for objects with class "cup," and uses the bounding box coordinates to compute grasp poses.

**Integration with Planning**: Vision detections inform LLM planning in two ways:
1. **Pre-planning**: Before generating a plan, query the vision system for available objects and their locations. Include this information in the LLM prompt to generate context-aware plans.
2. **Runtime Validation**: During plan execution, verify that expected objects are detected. If the plan assumes a cup is present but vision doesn't detect one, trigger re-planning or error recovery.

In the next section, we'll integrate all VLA components—voice, LLM planning, and vision—into a comprehensive capstone project demonstrating autonomous task execution from natural language commands.
