## Chapter 2 Specification: ROS 2 Fundamentals

**Created**: 2026-01-14
**Status**: Ready for Writing
**Target Audience**: Beginners who completed Chapter 1

## Purpose

Introduce ROS 2 fundamentals through conceptual explanations and small Python code examples. Readers will learn core ROS 2 concepts including nodes, communication patterns (topics, services, actions), and package structure without requiring full hands-on implementation.

## Clarifications

### Session 2026-01-14

- Initial specification created based on Chapter 1 format
- Prerequisites: Chapter 1 completed, basic programming knowledge
- Focus: Conceptual understanding with small Python code examples
- Length reduced to 3,000-4,000 words to match Chapter 1 style
- Q: What level of code completeness should Python snippets demonstrate? → A: Pseudocode-like with Python syntax (conceptual, may not run)
- Q: What should be the typical length constraint for code examples? → A: Maximum 2-3 lines per example
- Q: What functionality should the example system demonstrate? → A: Abstract architecture description only (no specific functionality, just node relationships)
- Q: How detailed should DDS Middleware and QoS explanations be? → A: High-level analogy only (what it does, not how it works)
- Q: Should every section have a Key Takeaway box? → A: One comprehensive box at chapter end only
- Q: Which resources should be included in Section 11.3 Additional Resources? → A: Official docs plus GitHub repositories (ros2/ros2, ros2/examples)
- Q: What topics should the "Did You Know?" facts cover? → A: Mix of real-world applications, historical context, and community statistics
- Q: How many nodes and what complexity should the Example System (Section 10) demonstrate? → A: 2-3 nodes showing only topic-based communication (minimal example)
- Q: Which ROS 2 distribution should be targeted? → A: Humble Hawksbill LTS (supported until 2027)
- Q: What format should the Key Takeaway box bullet points use? → A: Single-sentence summaries of each major section

## Learning Outcomes

By the end of this chapter, readers should be able to:

- Explain the purpose and architecture of ROS 2
- Understand what nodes are and how they communicate
- Describe topic-based communication (pub/sub pattern) and when to use it
- Describe service-based communication (request/response pattern) and when to use it
- Describe action-based communication (long-running tasks with feedback) and when to use it
- Understand ROS 2 package structure and components
- Explain the purpose of launch files and parameters
- Understand the difference between topics, services, and actions
- Recognize basic ROS 2 code patterns in Python examples

## Content Outline

### 1. Introduction to ROS 2
- **1.1 What is ROS 2?**: Middleware for robot communication and coordination
- **1.2 Why ROS 2?**: Key improvements over ROS 1 and benefits for robotics
- **1.3 The ROS 2 Ecosystem**: Tools, packages, and community

### 2. ROS 2 Architecture & Core Concepts
- **2.1 The ROS 2 Graph**: Nodes, topics, services, actions as a computational graph
- **2.2 DDS Middleware**: High-level analogy explaining what it does (not how it works)
- **2.3 Quality of Service (QoS)**: High-level analogy for reliability and durability settings
- **2.4 ROS 2 vs. ROS 1**: Key improvements (no roscore, better real-time support, security)

### 3. Understanding ROS 2 Nodes
- **3.1 What is a Node?**: Single-purpose executable in the ROS graph
- **3.2 Node Lifecycle**: Initialization, execution, and shutdown
- **3.3 Simple Publisher Node**: Conceptual example with Python code
- **3.4 Simple Subscriber Node**: Conceptual example with Python code
- **3.5 Node Communication**: How nodes discover and connect to each other

### 4. Topics: Publish-Subscribe Communication
- **4.1 Understanding Topics**: One-to-many, asynchronous communication
- **4.2 When to Use Topics**: Continuous data streams (sensor data, robot state)
- **4.3 Message Types**: Standard messages (std_msgs, geometry_msgs, sensor_msgs)
- **4.4 Topic Example**: Sensor data publisher/subscriber pattern with Python code
- **4.5 Quality of Service (QoS)**: High-level analogy for reliability and durability settings

### 5. Services: Request-Response Communication
- **5.1 Understanding Services**: Synchronous, one-to-one communication
- **5.2 When to Use Services**: One-time requests (configuration, computation)
- **5.3 Service Structure**: Request and response message types
- **5.4 Service Server Pattern**: Conceptual example with Python code
- **5.5 Service Client Pattern**: Conceptual example with Python code
- **5.6 Service Example**: Calculator service illustration

### 6. Actions: Long-Running Tasks with Feedback
- **6.1 Understanding Actions**: Asynchronous tasks with feedback and cancellation
- **6.2 When to Use Actions**: Long-running operations (navigation, manipulation)
- **6.3 Action Structure**: Goal, feedback, and result messages
- **6.4 Action Server Pattern**: Conceptual example with Python code
- **6.5 Action Client Pattern**: Conceptual example with Python code
- **6.6 Action Example**: Navigation task illustration

### 7. ROS 2 Package Structure
- **7.1 What is a Package?**: Organizational unit for ROS 2 code
- **7.2 Package Components**: package.xml, setup.py, and source files
- **7.3 Package Dependencies**: How packages depend on each other
- **7.4 Workspace Concept**: Organizing multiple packages
- **7.5 Build System Overview**: Introduction to colcon

### 8. Launch Files and Parameters
- **8.1 Why Launch Files?**: Starting multiple nodes with one command
- **8.2 Launch File Concept**: Declarative system configuration
- **8.3 Launch File Components**: Nodes, parameters, remappings, namespaces
- **8.4 Parameters**: Runtime configuration for nodes
- **8.5 Example Launch File**: Multi-node system illustration with Python code

### 9. Choosing the Right Communication Pattern
- **9.1 Topics vs. Services vs. Actions**: Decision framework
- **9.2 Use Case Examples**: When to use each pattern
- **9.3 Combining Patterns**: Multi-pattern system design
- **9.4 Best Practices**: Communication pattern guidelines

### 10. Example System: Simple Robot Controller
- **10.1 System Overview**: Abstract architecture showing node organization
- **10.2 Node Design**: Breaking down functionality into nodes (conceptual roles)
- **10.3 Communication Flow**: Topics and services in the system (pattern selection rationale)
- **10.4 System Description**: Text-based description of the ROS 2 graph and relationships

### 11. What's Next: Moving to Simulation
- **11.1 Chapter Summary**: Key concepts review with comprehensive Key Takeaway box
- **11.2 Preview of Chapter 3**: Introduction to Gazebo simulation and hands-on implementation
- **11.3 Additional Resources**: Official ROS 2 documentation (docs.ros.org), ros2/ros2 GitHub repository, ros2/examples GitHub repository

## Must Cover

- Clear explanation of ROS 2 architecture and core concepts
- Small Python code examples (2-3 lines max) for publisher, subscriber, service, and action patterns
- Explanation of when to use topics vs. services vs. actions with decision framework
- Overview of ROS 2 package structure and components
- Conceptual understanding of launch files and parameters
- At least one abstract system architecture example showing how components relate (no implementation)

## Must NOT Cover

- Advanced ROS 2 features (lifecycle nodes, components, real-time)
- C++ implementations (Python only for this chapter)
- Complex robotics algorithms (SLAM, navigation, manipulation)
- Hardware integration (focus on simulation/virtual nodes)
- ROS 1 compatibility or migration
- Deep dive into DDS internals or network configuration
- Production deployment or security hardening

## Writing Guidelines

### Tone & Style
- Conceptual and educational approach
- Use active voice and second person ("you will learn")
- Explain WHY before showing WHAT for each concept
- Use analogies to relate ROS concepts to familiar programming patterns
- Balance theory with illustrative examples
- Maintain enthusiasm without being overly casual

### Structure
- **Target length**: 3,000-4,000 words
- **Reading time**: 15-20 minutes
- Use short paragraphs (3-5 sentences) for scannability
- Include one comprehensive "Key Takeaway" box at chapter end with 3-5 bullet points summarizing main concepts
- Use small Python code snippets to illustrate patterns
- Use bullet points for lists and key concepts

### Examples & Code
- Every abstract concept must have a concrete example
- Use pseudocode-like Python syntax to illustrate patterns (conceptual, may not run)
- Keep code examples very short: maximum 2-3 lines per example
- Focus on showing structure and flow rather than implementation details
- Omit imports, error handling, and boilerplate for clarity
- Use consistent naming conventions throughout
- Use callout boxes for "Did You Know?" facts

### Illustrations
- Use text-based representations to show node relationships
- Show message flow between nodes with simple text descriptions
- Include architecture descriptions for system examples

### Accessibility
- Use proper heading hierarchy (H1 → H2 → H3)
- Define all acronyms on first use (e.g., "ROS 2 (Robot Operating System 2)")
- Define all ROS-specific terms on first use
- Include links to official documentation for deeper dives
- Avoid color as the only means of conveying information

## Quality Criteria

- **Readability**: Flesch Reading Ease score of 60+ (standard/easy)
- **Length**: 3,000-4,000 words
- **Completeness**: All sections in the outline are covered
- **Clarity**: All technical terms defined on first use, each concept explained clearly
- **Progression**: Concepts build logically from simple to complex
- **Conceptual Understanding**: Focus on understanding patterns and architecture
- **Code Quality**: Examples are clear, readable, and illustrate key concepts with Python
- **Engagement**: Include at least 3 "Did You Know?" or interesting facts

## Key Terms

All terms listed below must be clearly defined the first time they appear in the chapter.

- Node
- Topic
- Publisher
- Subscriber
- Message
- Service
- Service Server
- Service Client
- Action
- Action Server
- Action Client
- Package
- Workspace
- Colcon
- Launch file
- Parameter
- QoS (Quality of Service)
- DDS (Data Distribution Service)
- ROS 2 Graph
- Namespace
- Remapping
- Entry point

## Success Indicators

After completing this chapter, a learner should:
- Understand the ROS 2 architecture and core concepts
- Be able to explain the difference between topics, services, and actions
- Understand when to use each communication pattern
- Recognize ROS 2 code patterns in Python examples
- Understand ROS 2 package structure and organization
- Feel prepared to move into hands-on implementation (Chapter 3)
- Have a clear mental model of how ROS 2 systems are designed

---

**Ready to write**: This spec provides everything needed to create Chapter 2. Focus on conceptual understanding, clear explanations, and small Python code examples that build learner confidence with ROS 2 fundamentals.
