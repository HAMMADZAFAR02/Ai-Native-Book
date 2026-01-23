---
title: "1. What is ROS 2?"
sidebar_position: 2
---

## 1.1 What is ROS 2?

ROS 2 (Robot Operating System 2) is not actually an operating system—it's a middleware framework that helps different parts of a robot communicate with each other. Think of it as the nervous system of a robot: just as your nervous system coordinates messages between your brain, eyes, and muscles, ROS 2 coordinates messages between a robot's sensors, decision-making software, and motors.

When you build a robot, you typically have many separate programs running simultaneously. One program might process camera images to detect objects. Another might plan a path through a room. A third might control the motors in the robot's legs. ROS 2 provides the infrastructure that lets these programs discover each other, exchange data, and work together as a unified system.

**Why "2"?** ROS 2 is the successor to the original ROS (ROS 1), which was created in 2007 at Stanford University and later developed by Willow Garage. While ROS 1 revolutionized robotics research, it had limitations for production robots—particularly around real-time performance, security, and multi-robot systems. ROS 2, released in 2017, was redesigned from the ground up to address these challenges while maintaining the core concepts that made ROS 1 successful.

## 1.2 Why ROS 2?

ROS 2 solves several critical problems in robotics development:

**Reusability**: Instead of writing everything from scratch, you can use thousands of existing ROS 2 packages. Need to process lidar data? There's a package for that. Want to implement SLAM (Simultaneous Localization and Mapping)? Multiple packages exist. This dramatically accelerates development.

**Modularity**: ROS 2 encourages breaking your robot's software into small, focused components called nodes. Each node does one thing well. This makes your code easier to test, debug, and maintain. If your vision system has a bug, you can fix it without touching your navigation code.

**Standardization**: ROS 2 provides standard message formats for common robotics data like sensor readings, images, and robot poses. This means packages from different developers can work together seamlessly. It's like having a universal language for robot components.

**Community**: The ROS ecosystem includes thousands of developers worldwide. When you encounter a problem, someone has likely solved it before. The community provides packages, tutorials, and support that would be impossible for any single company to create.

**Production-Ready**: Unlike ROS 1, ROS 2 was designed for commercial robots, not just research. It supports real-time systems, has built-in security features, and works on embedded platforms. Companies like Amazon Robotics, BMW, and Boston Dynamics use ROS 2 in production systems.

## 1.3 The ROS 2 Ecosystem

The ROS 2 ecosystem consists of several layers:

**Core Middleware**: The fundamental communication infrastructure that lets nodes talk to each other. This is what you install when you install ROS 2.

**Standard Packages**: Common functionality like coordinate transformations (tf2), robot state publishing, and diagnostic tools. These come with most ROS 2 distributions.

**Community Packages**: Thousands of packages for specific sensors, algorithms, and robot platforms. Examples include navigation stacks, manipulation libraries, and sensor drivers.

**Tools**: Command-line utilities and graphical tools for debugging, visualization, and system monitoring. Tools like `ros2 topic`, `rviz2`, and `rqt` help you understand what your robot is doing.

**Distributions**: ROS 2 releases named versions (like Ubuntu does) approximately every six months. Long-Term Support (LTS) releases like **Humble Hawksbill** (released May 2022, supported until 2027) provide stability for production systems. This textbook targets ROS 2 Humble.

:::info Did You Know?
ROS 2 supports over 10 different programming languages through client libraries, but Python and C++ are the most commonly used. Python is great for rapid prototyping and high-level logic, while C++ is preferred for performance-critical components like sensor processing and control loops.
:::

## 1.4 The ROS 2 Graph

At the heart of ROS 2 is the concept of a computational graph. Imagine your robot's software as a network of interconnected programs, each represented as a node in a graph:

```
Nodes (programs):
  ├─ camera_node (publishes images)
  ├─ object_detector (processes images, publishes detections)
  ├─ path_planner (plans routes based on detections)
  └─ motor_controller (executes planned movements)

Communication channels:
  ├─ Topics (continuous data streams)
  ├─ Services (request/response interactions)
  └─ Actions (long-running tasks with feedback)
```

**Nodes** are individual programs or processes. Each node typically handles one specific task. A camera node might capture images, while a separate node processes those images to detect objects.

**Topics** are named channels for streaming data. Nodes can publish messages to topics or subscribe to topics to receive messages. Topics use a publish-subscribe pattern: one node publishes data, and any number of nodes can subscribe to receive it.

**Services** provide synchronous request-response communication. When you need to ask another node to perform a calculation or retrieve information, you use a service. The requesting node waits for a response before continuing.

**Actions** handle long-running tasks that need feedback. If you tell a robot to navigate to a location, that might take several seconds or minutes. Actions let you monitor progress, receive intermediate feedback, and cancel the task if needed.

This graph structure makes ROS 2 systems flexible and scalable. You can add new nodes, remove existing ones, or replace components without rewriting your entire system.

## 1.5 DDS Middleware: The Smart Postal Service

Under the hood, ROS 2 uses DDS (Data Distribution Service) as its communication middleware. Think of DDS as a smart postal service for your robot's data.

In a traditional postal service, you address a letter to a specific recipient. DDS works differently—it uses a **publish-subscribe model**. Instead of addressing messages to specific recipients, publishers announce "I have data about topic X" and subscribers say "I'm interested in topic X." DDS automatically routes the data to all interested parties.

Why is this powerful? Imagine you have a camera publishing images. Initially, only your object detection node subscribes to those images. Later, you add a recording node to save images for debugging. With DDS, you don't need to modify the camera node—the new subscriber automatically starts receiving images. The camera doesn't even know how many subscribers exist.

DDS also handles network complexity. If nodes run on different computers, DDS manages the network communication transparently. It discovers nodes automatically, handles network failures gracefully, and optimizes data transfer based on network conditions.

## 1.6 Quality of Service (QoS): Shipping Options for Data

Just as shipping companies offer different delivery options (overnight, standard, economy), ROS 2 lets you specify Quality of Service (QoS) policies for your data.

**Reliability**: Should every message be guaranteed to arrive, or is it okay to drop some? For sensor data streaming at 30 Hz, dropping occasional messages might be acceptable. For critical commands like "emergency stop," you want guaranteed delivery.

**Durability**: Should new subscribers receive old messages, or only new ones? If a node starts late, should it get historical data? For robot state information, you might want new subscribers to immediately receive the latest state. For sensor streams, you typically only want new data.

**History**: How many messages should be queued if a subscriber can't keep up? A small queue saves memory but risks dropping messages. A large queue handles temporary slowdowns but uses more resources.

Think of QoS as choosing between email (reliable, stored, can be retrieved later) and a phone call (real-time, but if you miss it, it's gone). ROS 2 lets you make these trade-offs based on your application's needs.

## 1.7 ROS 2 vs. ROS 1: Key Improvements

If you've heard of ROS 1, you might wonder what changed in ROS 2. Here are the major improvements:

**No Central Master**: ROS 1 required a central "roscore" process. If it crashed, your entire robot stopped working. ROS 2 uses DDS for peer-to-peer discovery—nodes find each other automatically without a single point of failure.

**Real-Time Support**: ROS 2 can run on real-time operating systems, making it suitable for safety-critical applications like autonomous vehicles and industrial robots. ROS 1 had no real-time guarantees.

**Security**: ROS 2 includes built-in security features like authentication and encryption. ROS 1 had no security—any program could control your robot.

**Multi-Robot Systems**: ROS 2 handles multiple robots communicating over networks much better than ROS 1. The DDS middleware was designed for distributed systems from the start.

**Better Python 3 Support**: ROS 1 was tied to Python 2, which reached end-of-life in 2020. ROS 2 fully supports Python 3.

**Cross-Platform**: ROS 2 runs on Linux, Windows, and macOS. ROS 1 primarily supported Linux.

For new projects, ROS 2 is the clear choice. The ROS community is actively developing ROS 2, while ROS 1 reached end-of-life in 2025.

:::tip Key Takeaways
- ROS 2 is middleware that coordinates communication between different parts of a robot's software
- The ROS 2 Graph consists of nodes (programs) communicating via topics, services, and actions
- DDS middleware provides automatic discovery and flexible publish-subscribe communication
- Quality of Service (QoS) policies let you tune reliability, durability, and performance trade-offs
- ROS 2 improves on ROS 1 with no central master, real-time support, security, and better multi-robot capabilities
:::

---

[← Previous: Introduction](./intro.md) | [Next: Nodes and Topics →](./ros2-architecture.md)
