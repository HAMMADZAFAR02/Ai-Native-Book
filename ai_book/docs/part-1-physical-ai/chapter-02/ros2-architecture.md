---
title: "2. Nodes and Topics"
sidebar_position: 3
---

## 2.1 Understanding Nodes

In ROS 2, a **node** is a single-purpose executable—a program that performs one specific task. Think of nodes as specialized workers in a factory: one worker assembles parts, another inspects quality, and a third packages finished products. Each worker focuses on their specific job, and together they create a complete system.

Why break your robot's software into separate nodes instead of writing one large program? Several reasons:

**Modularity**: Each node does one thing well. Your camera node captures images. Your object detection node processes those images. Your navigation node plans paths. If you need to fix a bug in object detection, you only modify that one node.

**Reusability**: A well-designed node can be reused across different robots. A lidar processing node works the same whether it's on a warehouse robot or a self-driving car.

**Fault Isolation**: If one node crashes, other nodes can continue running. Your robot might lose object detection temporarily, but the motor controllers keep working.

**Parallel Execution**: Different nodes can run on different CPU cores or even different computers, maximizing performance.

A typical robot might have dozens of nodes running simultaneously, each handling a specific aspect of the robot's behavior.

## 2.2 Node Lifecycle

Every ROS 2 node goes through a simple lifecycle:

**Initialization**: The node starts up, connects to the ROS 2 network, and sets up its publishers, subscribers, services, and actions. During initialization, the node announces its presence to other nodes through DDS discovery.

**Execution**: The node performs its main work—processing sensor data, publishing messages, responding to service requests, or controlling actuators. Most nodes run in a loop, continuously processing data as it arrives.

**Shutdown**: When the node receives a shutdown signal (like Ctrl+C), it cleans up resources, closes connections, and exits gracefully.

Some advanced nodes use a managed lifecycle with additional states (configuring, activating, deactivating), but most simple nodes follow this basic pattern.

## 2.3 Creating Nodes: Publisher and Subscriber Patterns

Let's look at how nodes communicate using topics. Here's a conceptual example of a publisher node in Python:

```python
# Publisher node - sends sensor data
node.create_publisher(LaserScan, '/scan', qos_profile)
publisher.publish(scan_message)
```

This node publishes laser scan data to a topic called `/scan`. Any node interested in laser data can subscribe to this topic.

Here's a subscriber node that receives this data:

```python
# Subscriber node - receives sensor data
node.create_subscription(LaserScan, '/scan', callback_function, qos_profile)
# callback_function runs whenever a message arrives
```

Notice the pattern: the publisher doesn't know who's listening, and the subscriber doesn't know who's publishing. They're **decoupled**—they only need to agree on the topic name (`/scan`) and message type (`LaserScan`).

:::info Did You Know?
ROS 2 nodes can discover each other automatically across a local network without any configuration. When you start a new node, it broadcasts its presence using DDS multicast, and other nodes immediately become aware of it. This "zero-configuration" networking makes it easy to distribute nodes across multiple computers.
:::

## 2.4 Understanding Topics

A **topic** is a named channel for streaming data. Topics implement the publish-subscribe pattern:

- **Publishers** send messages to a topic
- **Subscribers** receive messages from a topic
- **One-to-many**: One publisher can have many subscribers
- **Many-to-one**: Multiple publishers can publish to the same topic
- **Asynchronous**: Publishers don't wait for subscribers to process messages

Think of a topic like a radio station. The station broadcasts continuously (publisher), and any number of radios can tune in (subscribers). The station doesn't know how many listeners it has, and listeners can tune in or out at any time.

Topics are ideal for **continuous data streams**:
- Sensor data (camera images, lidar scans, IMU readings)
- Robot state (position, velocity, battery level)
- Environmental data (temperature, obstacles detected)

Topics are **not** ideal for:
- One-time requests ("calculate this value for me")
- Long-running tasks that need feedback ("navigate to this location")
- Situations where you need confirmation that a message was received

For those cases, you'll use services or actions (covered in the next section).

## 2.5 Message Types

ROS 2 uses strongly-typed messages. When you create a topic, you specify what type of data it carries. This ensures that publishers and subscribers agree on the data format.

ROS 2 provides many standard message types organized into packages:

**std_msgs**: Basic types like integers, floats, strings, and booleans
```python
# Example: Publishing a simple string
String(data="Hello, robot!")
```

**geometry_msgs**: Geometric data like points, poses, and velocities
```python
# Example: Robot position and orientation
Pose(position=Point(x=1.0, y=2.0, z=0.0), orientation=Quaternion(...))
```

**sensor_msgs**: Sensor data like images, laser scans, and IMU readings
```python
# Example: Camera image
Image(height=480, width=640, encoding="rgb8", data=image_bytes)
```

You can also define custom message types for your specific application, but using standard messages when possible ensures compatibility with existing ROS 2 packages.

## 2.6 Topic Example: Sensor Data Pipeline

Let's walk through a realistic example of how topics connect nodes in a sensor processing pipeline.

**Scenario**: A robot with a camera needs to detect objects and avoid obstacles.

**Node 1: Camera Driver**
- Captures images from the camera hardware
- Publishes to topic: `/camera/image_raw`
- Message type: `sensor_msgs/Image`
- Frequency: 30 Hz (30 images per second)

**Node 2: Object Detector**
- Subscribes to: `/camera/image_raw`
- Processes images to detect objects
- Publishes to topic: `/detected_objects`
- Message type: `vision_msgs/Detection2DArray`

**Node 3: Obstacle Avoidance**
- Subscribes to: `/detected_objects`
- Plans safe paths around detected obstacles
- Publishes to topic: `/cmd_vel` (velocity commands)
- Message type: `geometry_msgs/Twist`

**Node 4: Motor Controller**
- Subscribes to: `/cmd_vel`
- Sends commands to motor hardware
- Executes the planned movements

Notice how data flows through the system:
```
Camera → Image → Object Detector → Detections → Obstacle Avoidance → Velocity → Motors
```

Each node is independent and reusable. You could replace the object detector with a better algorithm without touching the camera driver or motor controller. You could add a new node that also subscribes to `/camera/image_raw` for recording video, without modifying any existing nodes.

This is the power of topic-based communication in ROS 2.

## 2.7 Topic Names and Namespaces

Topics are organized hierarchically using forward slashes, similar to file paths:

- `/camera/image_raw` - Raw camera images
- `/camera/image_compressed` - Compressed camera images
- `/lidar/scan` - Lidar scan data
- `/robot/battery_state` - Battery status

This naming convention helps organize topics logically. When you have multiple robots or multiple cameras, you can use **namespaces** to avoid conflicts:

- `/robot1/camera/image_raw`
- `/robot2/camera/image_raw`

ROS 2 automatically handles namespace remapping, so you can run the same nodes on different robots without code changes.

:::tip Key Takeaways
- Nodes are single-purpose executables that perform specific tasks in your robot's software
- Topics provide publish-subscribe communication for continuous data streams
- Publishers and subscribers are decoupled—they only need to agree on topic name and message type
- Standard message types (std_msgs, geometry_msgs, sensor_msgs) ensure compatibility across packages
- Topic-based architectures make robot software modular, reusable, and easy to extend
:::

---

[← Previous: What is ROS 2?](./what-is-ros2.md) | [Next: Communication Patterns →](./communication-patterns.md)
