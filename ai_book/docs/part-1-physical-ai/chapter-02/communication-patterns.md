---
title: "3. Communication Patterns"
sidebar_position: 4
---

## 3.1 Understanding Services

While topics are perfect for continuous data streams, sometimes you need a different pattern: **request-response communication**. This is where **services** come in.

A **service** is like a function call across the network. One node (the client) sends a request to another node (the server), and waits for a response. Services are:

- **Synchronous**: The client blocks and waits for the response
- **One-to-one**: Each request goes to exactly one server
- **Transient**: No history is kept; if you miss the response, it's gone

Think of a service like calling a help desk. You ask a question, wait on hold, and get an answer. You can't proceed until you receive the response.

## 3.2 When to Use Services

Services are ideal for:

**One-time requests**: "What's the current battery level?" or "Calculate the inverse kinematics for this pose"

**Configuration**: "Set the camera exposure to 50ms" or "Change the robot's maximum speed to 1.5 m/s"

**Computations**: "Compute the shortest path between these two points" or "Solve this optimization problem"

**State queries**: "Is the robot currently moving?" or "What's the current navigation goal?"

Services are **not** ideal for:
- Continuous data streams (use topics instead)
- Long-running tasks that take more than a few seconds (use actions instead)
- Broadcasting information to multiple recipients (use topics instead)

## 3.3 Service Structure

Every service has two parts:

**Request**: The data sent from client to server. This might include parameters, configuration values, or input data for a computation.

**Response**: The data sent back from server to client. This typically includes the result of the computation or a success/failure indicator.

For example, a calculator service might have:
- Request: `a: float, b: float, operation: string`
- Response: `result: float, success: bool`

## 3.4 Service Server and Client Patterns

Here's how to create a service server in Python:

```python
# Service server - provides a calculation service
node.create_service(AddTwoInts, 'add_two_ints', handle_add_request)
# handle_add_request(request) returns response
```

The server registers a callback function that runs whenever a request arrives. The callback receives the request, performs the computation, and returns the response.

Here's a service client that calls this service:

```python
# Service client - requests a calculation
client = node.create_client(AddTwoInts, 'add_two_ints')
response = client.call(AddTwoInts.Request(a=5, b=3))
```

The client creates a request, sends it to the server, and waits for the response. The calling code blocks until the response arrives.

## 3.5 Service Example: Calculator Service

Let's walk through a complete example of a calculator service.

**Service Server Node**: Provides arithmetic operations
- Service name: `/calculator`
- Service type: `Calculator` (custom type)
- Request fields: `a: float`, `b: float`, `operation: string` (e.g., "add", "subtract")
- Response fields: `result: float`, `success: bool`, `message: string`

**Service Client Node**: Requests calculations
- Calls `/calculator` service with: `a=10.0, b=5.0, operation="divide"`
- Receives response: `result=2.0, success=true, message="Success"`

**Why use a service here?** The calculation is a one-time request with an immediate response. The client needs the result before it can continue. A topic wouldn't work because the client needs to wait for the specific answer to its specific question.

## 3.6 Understanding Actions

Services work well for quick operations, but what about tasks that take a long time? Imagine telling a robot to navigate to a location 50 meters away. This might take 30 seconds or more. You don't want to block for 30 seconds waiting for completion—you want to:

- Monitor progress ("I'm 10 meters along the path")
- Receive intermediate feedback ("Obstacle detected, replanning")
- Cancel the task if needed ("Stop, I changed my mind")

This is where **actions** come in.

An **action** is like a service, but designed for long-running tasks with feedback. Actions are:

- **Asynchronous**: The client doesn't block; it can do other work while the action executes
- **Provide feedback**: The server sends periodic updates on progress
- **Cancellable**: The client can cancel the action at any time
- **Have three message types**: Goal (what to do), Feedback (progress updates), Result (final outcome)

Think of an action like ordering food delivery. You place an order (goal), receive updates ("Your food is being prepared," "Driver is on the way"), and eventually get the final result (food delivered or order cancelled).

## 3.7 When to Use Actions

Actions are ideal for:

**Long-running tasks**: Navigation, manipulation, data collection—anything that takes more than a few seconds

**Tasks with progress**: When you want to monitor how far along the task is

**Cancellable operations**: When you might need to abort the task before completion

**Tasks with intermediate feedback**: When the server needs to communicate status updates

Actions are **not** ideal for:
- Quick operations that complete in milliseconds (use services instead)
- Continuous data streams (use topics instead)
- Simple request-response patterns without feedback (use services instead)

## 3.8 Action Structure

Every action has three message types:

**Goal**: What you want the action to accomplish
- Example: "Navigate to position (x=10, y=5)"
- Sent once at the start

**Feedback**: Progress updates during execution
- Example: "Current position: (x=3, y=2), distance remaining: 8.5m"
- Sent periodically while the action runs

**Result**: The final outcome when the action completes
- Example: "Navigation succeeded, final position: (x=10.1, y=5.0)"
- Sent once at the end (or when cancelled)

## 3.9 Action Server and Client Patterns

Here's how to create an action server in Python:

```python
# Action server - executes long-running navigation tasks
action_server = ActionServer(node, NavigateToPosition, 'navigate', execute_callback)
# execute_callback receives goal, sends feedback, returns result
```

The server's execute callback runs in a separate thread, allowing it to send feedback messages periodically while working toward the goal.

Here's an action client that sends a goal:

```python
# Action client - requests navigation to a position
action_client = ActionClient(node, NavigateToPosition, 'navigate')
goal_handle = action_client.send_goal_async(goal, feedback_callback=handle_feedback)
```

The client sends the goal asynchronously and provides a callback to handle feedback messages. The client can continue doing other work while the action executes.

:::info Did You Know?
Actions in ROS 2 are built on top of topics and services. Under the hood, an action uses multiple topics for goal, feedback, and result messages, plus services for cancellation. This composition of primitives makes actions powerful while keeping the core ROS 2 communication layer simple.
:::

## 3.10 Action Example: Navigation Task

Let's walk through a navigation action example.

**Action Server Node**: Executes navigation commands
- Action name: `/navigate_to_pose`
- Action type: `NavigateToPose`
- Goal: `target_pose: Pose` (x, y, z, orientation)
- Feedback: `current_pose: Pose`, `distance_remaining: float`, `estimated_time_remaining: Duration`
- Result: `success: bool`, `final_pose: Pose`, `total_distance: float`

**Action Client Node**: Requests navigation
- Sends goal: "Navigate to (x=10, y=5, theta=0)"
- Receives feedback every second: "Currently at (x=3, y=2), 8.5m remaining, ETA 17 seconds"
- Receives result: "Success! Reached (x=10.1, y=5.0), traveled 10.2m"

**Why use an action here?** Navigation takes a long time (10-30 seconds or more). The client wants to know progress, might need to cancel if plans change, and doesn't want to block waiting for completion. An action provides all these capabilities.

## 3.11 Choosing the Right Communication Pattern

How do you decide whether to use a topic, service, or action? Here's a decision framework:

**Ask yourself these questions:**

1. **Is it continuous data?** → Use a **topic**
   - Sensor streams, robot state, environmental data
   - Example: Camera images, lidar scans, battery level

2. **Is it a quick request-response?** → Use a **service**
   - One-time queries, configuration, fast computations
   - Example: "Get current position," "Set parameter," "Calculate path"

3. **Is it a long-running task?** → Use an **action**
   - Takes more than a few seconds
   - Needs progress feedback or cancellation
   - Example: Navigation, manipulation, data collection

**Additional considerations:**

**Do you need confirmation?**
- Topics: No confirmation (fire-and-forget)
- Services: Guaranteed response
- Actions: Guaranteed result plus feedback

**How many recipients?**
- Topics: One-to-many (broadcast)
- Services: One-to-one (direct request)
- Actions: One-to-one (direct request)

**Can you wait?**
- Topics: No waiting (asynchronous)
- Services: Must wait (synchronous)
- Actions: Don't wait, but get updates (asynchronous with feedback)

## 3.12 Combining Patterns in Real Systems

Real robots use all three patterns together. Here's how they might work in a warehouse robot:

**Topics** (continuous data):
- `/camera/image` - Camera feed (30 Hz)
- `/lidar/scan` - Lidar data (10 Hz)
- `/robot/battery` - Battery level (1 Hz)
- `/robot/pose` - Current position (50 Hz)

**Services** (quick requests):
- `/get_map` - Retrieve the warehouse map
- `/set_max_speed` - Configure maximum velocity
- `/is_path_clear` - Check if a path is obstacle-free

**Actions** (long-running tasks):
- `/navigate_to_shelf` - Navigate to a specific shelf (10-30 seconds)
- `/pick_item` - Pick up an item (5-15 seconds)
- `/return_to_dock` - Return to charging station (30-60 seconds)

Each pattern serves its purpose, and together they create a flexible, responsive system.

:::tip Key Takeaways
- Services provide synchronous request-response communication for one-time queries and quick operations
- Actions handle long-running tasks with progress feedback and cancellation support
- Choose topics for continuous data, services for quick requests, and actions for long-running tasks
- Real robot systems combine all three patterns to handle different communication needs
- Actions are built on topics and services, demonstrating ROS 2's composable design
:::

---

[← Previous: Nodes and Topics](./ros2-architecture.md) | [Next: Organizing ROS 2 Systems →](./organizing-ros2-systems.md)
