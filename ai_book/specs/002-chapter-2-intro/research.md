# ROS 2 Fundamentals Research

**Date**: 2026-01-14
**Purpose**: Research findings to inform Chapter 2 content creation
**Target Audience**: Beginners with basic programming knowledge

---

## 1. ROS 2 Architecture & Computational Graph

### What is the ROS 2 Computational Graph?

The **ROS 2 computational graph** is a peer-to-peer network of processes (called nodes) that communicate with each other to accomplish robotic tasks. Think of it as a social network for robot software components.

**Key Components**:
- **Nodes**: Individual processes that perform specific computations (e.g., sensor processing, motor control)
- **Topics**: Named buses over which nodes exchange messages (pub/sub pattern)
- **Services**: Request/response interactions between nodes (client/server pattern)
- **Actions**: Long-running tasks with feedback and cancellation support
- **Parameters**: Configuration values that can be set at runtime

**Analogy for Beginners**:
Think of the ROS 2 graph like a company organization:
- **Nodes** are employees, each with a specific job
- **Topics** are announcement boards where anyone can post updates and anyone can read them
- **Services** are like asking a colleague for help - you ask a question and wait for an answer
- **Actions** are like assigning a long project - you get progress updates and can cancel if needed

### How Components Relate

```
Node A (Camera)  ──publishes──>  Topic: /camera/image  ──subscribes──>  Node B (Vision)
                                                                              │
                                                                              │ calls service
                                                                              ▼
Node C (Motor)  <──sends goal──  Action: /navigate  <──action server──  Node D (Planner)
```

**Key Insight**: Nodes are loosely coupled - they don't need to know about each other directly. They only need to know the topic/service/action names. This makes systems modular and flexible.

---

## 2. DDS Middleware - High-Level Explanation

### What is DDS?

**DDS (Data Distribution Service)** is the communication layer that ROS 2 uses under the hood. It's like the postal service for your robot's software.

**High-Level Analogy for Beginners**:

Think of DDS as a **smart postal service** for robot data:
- You don't need to know where other nodes are located (IP addresses, ports)
- You just "publish" a message to a topic name, and DDS delivers it to all subscribers
- DDS handles network discovery, routing, and delivery automatically
- It works across different computers, operating systems, and networks

**What DDS Does (Not How)**:
1. **Automatic Discovery**: Nodes find each other automatically without a central server
2. **Flexible Communication**: Supports one-to-one, one-to-many, and many-to-many patterns
3. **Quality of Service**: Lets you configure reliability, durability, and other delivery guarantees
4. **Cross-Platform**: Works on Linux, Windows, macOS, and embedded systems
5. **Real-Time Capable**: Supports deterministic communication for time-critical applications

**Why This Matters**:
- ROS 1 required a central "roscore" server - if it crashed, everything stopped
- ROS 2 with DDS is decentralized - nodes can come and go without breaking the system
- Better for real-world robots that need reliability and real-time performance

**Beginner Takeaway**: "DDS is the invisible communication layer that makes ROS 2 nodes talk to each other automatically. You don't need to manage connections - just publish and subscribe to topics."

---

## 3. Quality of Service (QoS) - High-Level Explanation

### What is QoS?

**Quality of Service (QoS)** settings let you configure how messages are delivered between nodes. It's like choosing shipping options for a package.

**High-Level Analogy for Beginners**:

Think of QoS like **shipping options** when sending a package:
- **Reliability**: Do you want guaranteed delivery (like certified mail) or best-effort (like regular mail)?
- **Durability**: Should late-joining subscribers receive old messages (like a voicemail) or only new ones?
- **History**: How many past messages should be kept (like an inbox size limit)?
- **Deadline**: How quickly must messages arrive to be useful?

### Key QoS Concepts for Beginners

**1. Reliability**
- **Reliable**: Guaranteed delivery (like TCP) - use for critical data (commands, state)
- **Best Effort**: Fast but may lose messages (like UDP) - use for high-frequency sensor data

**Example Use Cases**:
- Camera images at 30 FPS → Best Effort (losing one frame is okay)
- Emergency stop command → Reliable (must not be lost)

**2. Durability**
- **Transient Local**: New subscribers get the last published message (like a status board)
- **Volatile**: New subscribers only get messages published after they join (like a live stream)

**Example Use Cases**:
- Robot position → Transient Local (new nodes should know current position)
- Sensor stream → Volatile (only care about new data)

**3. History**
- **Keep Last N**: Store the last N messages (like keeping the 10 most recent emails)
- **Keep All**: Store all messages until delivered (like a full inbox)

**Beginner Takeaway**: "QoS settings let you trade off between speed, reliability, and resource usage. For most beginners, the default settings work fine. As you build more complex systems, you'll tune QoS for each topic based on its purpose."

### Common QoS Profiles

ROS 2 provides pre-configured profiles:
- **Sensor Data**: Best effort, volatile (fast, lossy - good for high-frequency sensors)
- **Services**: Reliable, volatile (guaranteed delivery for request/response)
- **Parameters**: Reliable, transient local (configuration should be reliable and persistent)
- **System Default**: Reliable, volatile (safe default for most topics)

---

## 4. Communication Patterns - When to Use Each

### Decision Framework

| Pattern | Timing | Cardinality | Use When | Example |
|---------|--------|-------------|----------|---------|
| **Topic** | Asynchronous | 1-to-many | Continuous data streams | Camera images, sensor readings, robot state |
| **Service** | Synchronous | 1-to-1 | One-time requests | Get configuration, compute path, trigger action |
| **Action** | Asynchronous | 1-to-1 | Long-running tasks with feedback | Navigate to goal, pick up object, execute trajectory |

### Topics: Publish-Subscribe Pattern

**When to Use Topics**:
- Continuous data streams (sensor data, robot state)
- Broadcasting information to multiple listeners
- Fire-and-forget communication (don't need confirmation)
- High-frequency updates (10+ Hz)

**Real-World Examples**:
- Camera publishing images at 30 FPS
- IMU publishing orientation at 100 Hz
- Robot publishing its position continuously
- Lidar publishing scan data

**Key Characteristics**:
- Publishers don't know who's listening (or if anyone is)
- Subscribers don't know who's publishing
- Multiple publishers and subscribers can use the same topic
- Non-blocking - publisher doesn't wait for subscribers

**Analogy**: Like a radio station broadcasting - anyone can tune in, and the station doesn't know who's listening.

### Services: Request-Response Pattern

**When to Use Services**:
- One-time requests that need a response
- Computations or queries (not continuous data)
- Configuration or state changes
- When you need to know if the operation succeeded

**Real-World Examples**:
- Request path planning from point A to B
- Ask for current battery level
- Trigger camera calibration
- Set motor speed limits

**Key Characteristics**:
- Synchronous - client waits for response
- One client, one server at a time
- Server must be running when request is made
- Blocking - client pauses until response arrives

**Analogy**: Like calling a help desk - you ask a question and wait for an answer before continuing.

### Actions: Long-Running Tasks with Feedback

**When to Use Actions**:
- Tasks that take significant time (seconds to minutes)
- Need progress updates during execution
- Need ability to cancel mid-execution
- Want to know final result (success/failure)

**Real-World Examples**:
- Navigate to a goal position (with progress updates)
- Pick up an object (with grasp status updates)
- Execute a multi-step manipulation task
- Charge battery (with percentage updates)

**Key Characteristics**:
- Asynchronous - client doesn't block
- Provides goal, feedback, and result messages
- Can be cancelled by client
- One client, one server (but server can handle multiple goals)

**Analogy**: Like ordering food delivery - you place an order (goal), get tracking updates (feedback), and receive confirmation when delivered (result). You can also cancel before it arrives.

### Decision Tree for Beginners

```
Is it continuous data?
  YES → Use TOPIC
  NO ↓

Does it take more than 1 second?
  YES → Use ACTION
  NO ↓

Do you need a response?
  YES → Use SERVICE
  NO → Use TOPIC
```

---

## 5. ROS 2 Package Structure

### What is a Package?

A **ROS 2 package** is the organizational unit for ROS 2 code. It's like a Python module or npm package - a self-contained bundle of code, configuration, and dependencies.

### Essential Components of a Python Package

**1. package.xml** (Package Manifest)
- Declares package name, version, description
- Lists dependencies on other packages
- Specifies maintainer and license
- Required for all ROS 2 packages

**Example Structure**:
```xml
<package format="3">
  <name>my_robot_controller</name>
  <version>0.1.0</version>
  <description>Controller for my robot</description>
  <maintainer email="you@example.com">Your Name</maintainer>
  <license>Apache-2.0</license>

  <depend>rclpy</depend>
  <depend>std_msgs</depend>
  <depend>geometry_msgs</depend>
</package>
```

**2. setup.py** (Python Build Configuration)
- Defines how to install the package
- Specifies entry points (executable nodes)
- Lists package data files
- Python-specific (C++ packages use CMakeLists.txt)

**Key Sections**:
```python
setup(
    name='my_robot_controller',
    packages=['my_robot_controller'],
    install_requires=['setuptools'],
    entry_points={
        'console_scripts': [
            'controller_node = my_robot_controller.controller:main',
        ],
    },
)
```

**3. setup.cfg** (Python Configuration)
- Tells Python where to install scripts
- Usually minimal for ROS 2 packages

**4. Source Directory** (e.g., `my_robot_controller/`)
- Contains Python modules and nodes
- `__init__.py` makes it a Python package
- Node scripts with main() functions

**5. Resource Directory** (optional)
- Launch files
- Configuration files (YAML, JSON)
- URDF/SDF robot descriptions
- Parameter files

### Package Directory Structure

```
my_robot_controller/
├── package.xml              # Package manifest
├── setup.py                 # Python build config
├── setup.cfg                # Python install config
├── resource/                # Package marker
│   └── my_robot_controller
├── my_robot_controller/     # Python source code
│   ├── __init__.py
│   ├── controller.py        # Node implementation
│   └── utils.py             # Helper functions
├── launch/                  # Launch files
│   └── controller.launch.py
├── config/                  # Configuration files
│   └── params.yaml
└── test/                    # Unit tests
    └── test_controller.py
```

### Workspace Concept

A **workspace** is a directory containing one or more packages. It's where you build and develop your ROS 2 code.

**Standard Workspace Structure**:
```
ros2_ws/                     # Workspace root
├── src/                     # Source space (your packages)
│   ├── package_1/
│   ├── package_2/
│   └── package_3/
├── build/                   # Build artifacts (auto-generated)
├── install/                 # Installed packages (auto-generated)
└── log/                     # Build logs (auto-generated)
```

**Workflow**:
1. Create packages in `src/`
2. Run `colcon build` to compile
3. Source `install/setup.bash` to use packages
4. Run nodes with `ros2 run package_name node_name`

### Colcon Build System

**Colcon** is the build tool for ROS 2 (replaces catkin from ROS 1).

**Key Commands**:
- `colcon build` - Build all packages in workspace
- `colcon build --packages-select my_package` - Build specific package
- `colcon test` - Run tests
- `colcon list` - List packages in workspace

**Why Colcon?**:
- Supports multiple build systems (Python setuptools, CMake, etc.)
- Parallel builds for faster compilation
- Isolated build environments
- Works with ROS 2's modular architecture

---

## 6. Launch Files - Purpose and Components

### What are Launch Files?

**Launch files** let you start multiple nodes, set parameters, and configure your robot system with a single command. Instead of opening 10 terminals to start 10 nodes, you run one launch file.

**Analogy**: Like a startup script for your entire robot system - it orchestrates all the pieces.

### Purpose of Launch Files

1. **Start Multiple Nodes**: Launch entire robot systems with one command
2. **Set Parameters**: Configure nodes at startup
3. **Remap Topics**: Change topic names without modifying code
4. **Use Namespaces**: Run multiple instances of the same node
5. **Conditional Logic**: Start nodes based on conditions
6. **Include Other Launch Files**: Compose complex systems from smaller pieces

### Key Components

**1. Node Declarations**
- Specify which nodes to start
- Set node names and namespaces
- Configure parameters and remappings

**2. Parameters**
- Runtime configuration values
- Can be loaded from YAML files
- Override default values

**3. Remappings**
- Change topic/service names
- Connect nodes without code changes
- Example: `/camera/image` → `/front_camera/image`

**4. Namespaces**
- Group related nodes
- Avoid name conflicts
- Example: `/robot1/camera` vs `/robot2/camera`

**5. Arguments**
- Make launch files configurable
- Pass values from command line
- Example: `robot_name:=robot1`

### Python Launch File Example (Conceptual)

```python
from launch import LaunchDescription
from launch_ros.actions import Node

def generate_launch_description():
    return LaunchDescription([
        Node(
            package='my_robot',
            executable='camera_node',
            name='camera',
            parameters=[{'frame_rate': 30}]
        ),
        Node(
            package='my_robot',
            executable='controller_node',
            name='controller',
            remappings=[('/cmd_vel', '/robot/cmd_vel')]
        ),
    ])
```

**What This Does**:
- Starts two nodes: `camera_node` and `controller_node`
- Sets camera frame rate to 30 FPS
- Remaps controller's velocity commands to `/robot/cmd_vel`

### Launch File Types

ROS 2 supports three formats:
1. **Python** (`.launch.py`) - Most flexible, recommended for new projects
2. **XML** (`.launch.xml`) - Declarative, good for simple launches
3. **YAML** (`.launch.yaml`) - Simplest, limited functionality

**Recommendation for Beginners**: Start with Python launch files - they're more powerful and easier to debug.

### Common Launch Patterns

**Pattern 1: Basic Multi-Node Launch**
```python
# Start sensor nodes and processing nodes together
Node(package='sensors', executable='camera'),
Node(package='sensors', executable='lidar'),
Node(package='perception', executable='object_detector'),
```

**Pattern 2: Parameterized Launch**
```python
# Load parameters from YAML file
Node(
    package='my_robot',
    executable='controller',
    parameters=['/path/to/config.yaml']
)
```

**Pattern 3: Conditional Launch**
```python
# Start simulation or real robot based on argument
use_sim = LaunchConfiguration('use_sim')
Node(
    package='gazebo_ros',
    executable='spawn_entity',
    condition=IfCondition(use_sim)
)
```

---

## 7. Best Practices for Teaching ROS 2 to Beginners

### Effective Analogies

**1. ROS 2 Graph = Social Network**
- Nodes are people
- Topics are group chats (anyone can post/read)
- Services are direct messages (one-on-one)
- Actions are project assignments (with progress updates)

**2. DDS = Smart Postal Service**
- Automatic delivery without knowing addresses
- Different shipping options (QoS)
- Works across different locations (networks)

**3. QoS = Shipping Options**
- Reliable = Certified mail (guaranteed)
- Best Effort = Regular mail (fast but may lose)
- Durability = Voicemail (late joiners get old messages)

**4. Package = Python Module**
- Self-contained code bundle
- Declares dependencies
- Can be installed and imported

**5. Launch File = Startup Script**
- Orchestrates multiple programs
- Sets configuration
- One command to start everything

### Pedagogical Progression

**Stage 1: Concepts First**
- Explain WHY before WHAT
- Use analogies to familiar concepts
- Show the big picture before details

**Stage 2: Simple Examples**
- Start with minimal code (2-3 lines)
- Focus on patterns, not implementation
- Omit boilerplate for clarity

**Stage 3: Build Complexity Gradually**
- Single node → Multiple nodes
- One topic → Multiple topics
- Topics only → Topics + Services + Actions

**Stage 4: Practical Context**
- Show real-world use cases
- Explain when to use each pattern
- Provide decision frameworks

### Common Beginner Pitfalls to Address

**1. Confusion About Nodes vs. Processes**
- Clarify: One node = one process (usually)
- Can have multiple nodes in one process (advanced)

**2. Topic Names and Namespaces**
- Explain absolute vs. relative names
- Show how namespaces prevent conflicts

**3. Synchronous vs. Asynchronous**
- Services block, topics don't
- Actions are async but provide feedback

**4. When to Use Each Pattern**
- Provide clear decision tree
- Give concrete examples for each

**5. Package Dependencies**
- Explain build-time vs. run-time dependencies
- Show how to declare in package.xml

### Engagement Strategies

**1. "Did You Know?" Facts**
- ROS 2 can run on Mars rovers (real-time capable)
- DDS is used in military and aerospace systems
- ROS 2 supports multiple programming languages

**2. Real-World Context**
- Show how concepts apply to actual robots
- Reference industry use cases
- Connect to familiar technologies

**3. Progressive Disclosure**
- Start simple, add complexity gradually
- Defer advanced topics to later chapters
- Focus on 80% use cases first

**4. Visual Representations**
- Use text-based diagrams for node graphs
- Show message flow with arrows
- Illustrate architecture with simple layouts

### Key Principles for Beginner Content

1. **Conceptual Understanding First**: Focus on mental models before syntax
2. **Minimal Code Examples**: 2-3 lines max, omit boilerplate
3. **Clear Terminology**: Define every term on first use
4. **Practical Context**: Always explain when/why to use something
5. **Build Confidence**: Start simple, celebrate small wins
6. **Avoid Overwhelm**: Defer advanced topics, focus on fundamentals
7. **Use Analogies**: Connect to familiar programming concepts
8. **Provide Frameworks**: Give decision trees and guidelines

---

## 8. Additional Research Notes

### ROS 2 vs. ROS 1 Key Improvements (Brief)

For context (not deep dive):
- **No roscore**: Decentralized architecture with DDS
- **Real-time support**: Better for time-critical applications
- **Security**: Built-in authentication and encryption
- **Cross-platform**: Better Windows and macOS support
- **Multiple languages**: Python, C++, and more

### Standard Message Types (Reference)

Common message packages beginners will encounter:
- **std_msgs**: Basic types (String, Int32, Float64, Bool)
- **geometry_msgs**: Poses, velocities, transforms (Pose, Twist, Transform)
- **sensor_msgs**: Sensor data (Image, LaserScan, Imu, PointCloud2)
- **nav_msgs**: Navigation (Odometry, Path, OccupancyGrid)

### Useful ROS 2 CLI Commands (Reference)

Commands beginners should know:
- `ros2 run <package> <node>` - Run a node
- `ros2 topic list` - List active topics
- `ros2 topic echo <topic>` - Print messages
- `ros2 node list` - List active nodes
- `ros2 service list` - List available services
- `ros2 launch <package> <launch_file>` - Run launch file

### Official Documentation Links

For "Additional Resources" section:
- ROS 2 Documentation: https://docs.ros.org/
- ROS 2 Tutorials: https://docs.ros.org/en/humble/Tutorials.html
- ROS 2 Concepts: https://docs.ros.org/en/humble/Concepts.html
- ROS Discourse (Community): https://discourse.ros.org/
- ROS Answers (Q&A): https://answers.ros.org/

---

## 9. Content Creation Guidelines

### Writing Approach

**For Each Section**:
1. Start with WHY (purpose/motivation)
2. Explain WHAT (concept/definition)
3. Show HOW (example/pattern)
4. Clarify WHEN (use cases/decision criteria)

**Code Example Format**:
```python
# Conceptual example - may not run as-is
node.create_publisher(String, 'topic_name', 10)
node.create_subscription(String, 'topic_name', callback, 10)
```

**Callout Box Format**:
```
**Did You Know?**
ROS 2 is used in autonomous vehicles, warehouse robots, and even space exploration!
```

**Key Takeaway Box Format** (End of Chapter):
```
**Key Takeaways**
- ROS 2 uses a computational graph where nodes communicate via topics, services, and actions
- Topics are for continuous data streams (pub/sub pattern)
- Services are for one-time requests (request/response pattern)
- Actions are for long-running tasks with feedback
- Packages organize code, and launch files start multiple nodes together
```

### Readability Targets

- **Flesch Reading Ease**: 60+ (standard/easy)
- **Sentence Length**: 15-20 words average
- **Paragraph Length**: 3-5 sentences
- **Technical Terms**: Define on first use
- **Code Examples**: 2-3 lines maximum

### Tone Examples

**Good**: "When your robot needs to send sensor data continuously, you'll use topics. Think of topics like a radio station - the sensor broadcasts data, and any node can tune in to listen."

**Avoid**: "Topics implement the publish-subscribe pattern using DDS middleware with configurable QoS policies for reliable data distribution."

---

## 10. Summary for Content Creation

This research provides:

1. **Clear Definitions**: All key ROS 2 concepts explained at beginner level
2. **Effective Analogies**: Tested metaphors for abstract concepts
3. **Decision Frameworks**: When to use topics vs. services vs. actions
4. **Code Patterns**: Minimal examples showing structure
5. **Pedagogical Approach**: How to teach concepts progressively
6. **Quality Guidelines**: Readability, tone, and structure standards

**Ready to Write**: All research needed for Chapter 2 content creation is complete. Focus on conceptual understanding, use provided analogies, keep code examples minimal (2-3 lines), and maintain beginner-friendly tone throughout.

---

**Research Complete**: 2026-01-14
