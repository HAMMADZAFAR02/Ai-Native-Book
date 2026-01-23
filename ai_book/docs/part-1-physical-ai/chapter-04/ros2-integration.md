---
sidebar_position: 8
---

# Integrating Isaac with ROS 2 Workflows

You've learned to train robot behaviors in Isaac Sim. Now let's connect Isaac Sim with ROS 2—the robotics middleware you learned in Chapters 1-3. This integration enables you to use existing ROS 2 packages (Nav2, MoveIt2) with Isaac Sim and seamlessly transition between simulation and real robots.

## Why Integrate Isaac Sim with ROS 2?

**Unified Development Workflow**:
- Develop algorithms in ROS 2 (Chapters 1-3)
- Test in Isaac Sim (GPU-accelerated, photorealistic)
- Deploy to real robot (same ROS 2 code)

**Leverage Existing Packages**:
- **Nav2**: Navigation stack works with Isaac Sim
- **MoveIt2**: Motion planning for manipulators
- **rviz2**: Visualize Isaac Sim sensor data
- **Custom packages**: Your own ROS 2 nodes

**Seamless Transition**:
- Algorithms developed for Gazebo work with Isaac Sim
- Minimal code changes required
- Same message types and interfaces

---

## ROS 2 Bridge Architecture

Isaac Sim provides a **ROS 2 bridge** that translates between Isaac Sim's internal representation and ROS 2 topics/services.

### How the Bridge Works

```
┌─────────────────────────────────────────────────┐
│           Isaac Sim (Simulation)                │
│                                                 │
│  ┌──────────┐  ┌──────────┐  ┌──────────┐     │
│  │  Robot   │  │ Sensors  │  │ Physics  │     │
│  └────┬─────┘  └────┬─────┘  └────┬─────┘     │
│       │             │              │           │
│       └─────────────┴──────────────┘           │
│                     │                          │
│         ┌───────────▼───────────┐              │
│         │   ROS 2 Bridge        │              │
│         │  (omni.isaac.ros2)    │              │
│         └───────────┬───────────┘              │
└─────────────────────┼───────────────────────────┘
                      │
          ┌───────────▼───────────┐
          │    ROS 2 DDS Layer    │
          │  (Topic Pub/Sub)      │
          └───────────┬───────────┘
                      │
      ┌───────────────┴───────────────┐
      │                               │
      ▼                               ▼
┌─────────────┐              ┌─────────────┐
│   rviz2     │              │  Nav2 /     │
│ (Visualize) │              │  MoveIt2    │
└─────────────┘              └─────────────┘
```

**Key Components**:
- **Isaac Sim**: Simulates robot and environment
- **ROS 2 Bridge**: Publishes sensor data, subscribes to commands
- **ROS 2 Ecosystem**: Standard ROS 2 nodes and tools

---

## Setting Up the ROS 2 Bridge

Let's configure Isaac Sim to communicate with ROS 2.

### Prerequisites

**Verify ROS 2 Installation**:
```bash
# Check ROS 2 Humble is installed
ros2 --version

# Source ROS 2 environment
source /opt/ros/humble/setup.bash

# Verify topics work
ros2 topic list
```

### Enable ROS 2 Bridge in Isaac Sim

**Method 1: Via Isaac Sim Menu**

1. Launch Isaac Sim
2. **Isaac Sim Menu** → **Isaac Utils** → **ROS2 Bridge**
3. Click "Enable ROS2 Bridge"
4. Bridge status shows "Active"

**Method 2: Via Python Script** (conceptual pseudocode):

```python
from omni.isaac.kit import SimulationApp
simulation_app = SimulationApp({"headless": False})

from omni.isaac.core import World
from omni.isaac.core.utils.extensions import enable_extension

# Enable ROS 2 bridge extension
enable_extension("omni.isaac.ros2_bridge")

# Create world
world = World()

# ROS 2 bridge is now active
print("ROS 2 bridge enabled")
```

### Verify Bridge is Active

**In Isaac Sim Terminal**:
```
[INFO] ROS 2 Bridge: Enabled
[INFO] ROS_DOMAIN_ID: 0
[INFO] ROS_LOCALHOST_ONLY: 0
```

**In Separate Terminal**:
```bash
# Source ROS 2
source /opt/ros/humble/setup.bash

# List topics (should see Isaac Sim topics)
ros2 topic list

# Expected output:
# /clock
# /tf
# /tf_static
# (More topics appear when sensors are added)
```

✅ **Success!** If you see `/clock` and `/tf` topics, the bridge is working.

---

## Publishing Sensor Data to ROS 2

Let's configure Isaac Sim sensors to publish data to ROS 2 topics.

### Adding a Camera Sensor

**Step 1: Add Camera to Scene**

1. **Isaac Sim Menu** → **Create** → **Isaac** → **Sensors** → **Camera**
2. Position camera in scene (e.g., above robot)
3. Set resolution (e.g., 640x480)
4. Set frequency (e.g., 30 Hz)

**Step 2: Configure ROS 2 Publishing**

1. Select camera in Stage Hierarchy
2. **Property Panel** → **ROS2 Camera**
3. Enable "Publish RGB"
4. Set topic name: `/camera/rgb/image_raw`
5. Set frame ID: `camera_link`

**Step 3: Verify Publishing**

```bash
# In separate terminal
source /opt/ros/humble/setup.bash

# List camera topics
ros2 topic list | grep camera
# Output:
# /camera/rgb/image_raw
# /camera/camera_info

# Check message rate
ros2 topic hz /camera/rgb/image_raw
# Output: average rate: 30.0 Hz

# Echo one message
ros2 topic echo /camera/rgb/image_raw --once
```

### Adding a Lidar Sensor

**Step 1: Add Lidar to Scene**

1. **Isaac Sim Menu** → **Create** → **Isaac** → **Sensors** → **RTX Lidar**
2. Position lidar on robot
3. Configure scan pattern (e.g., 360° horizontal)
4. Set frequency (e.g., 10 Hz)

**Step 2: Configure ROS 2 Publishing**

1. Select lidar in Stage Hierarchy
2. **Property Panel** → **ROS2 Lidar**
3. Enable "Publish Point Cloud"
4. Set topic name: `/lidar/points`
5. Set frame ID: `lidar_link`

**Step 3: Verify Publishing**

```bash
# Check lidar topics
ros2 topic list | grep lidar
# Output:
# /lidar/points

# Check message type
ros2 topic info /lidar/points
# Output: Type: sensor_msgs/msg/PointCloud2

# Check rate
ros2 topic hz /lidar/points
# Output: average rate: 10.0 Hz
```

### Common Sensor Topics

| Sensor | Topic | Message Type |
|--------|-------|--------------|
| **RGB Camera** | `/camera/rgb/image_raw` | `sensor_msgs/msg/Image` |
| **Depth Camera** | `/camera/depth/image_raw` | `sensor_msgs/msg/Image` |
| **Camera Info** | `/camera/camera_info` | `sensor_msgs/msg/CameraInfo` |
| **Lidar** | `/lidar/points` | `sensor_msgs/msg/PointCloud2` |
| **Laser Scan** | `/scan` | `sensor_msgs/msg/LaserScan` |
| **IMU** | `/imu/data` | `sensor_msgs/msg/Imu` |
| **Odometry** | `/odom` | `nav_msgs/msg/Odometry` |
| **Joint States** | `/joint_states` | `sensor_msgs/msg/JointState` |

---

## Visualizing in rviz2

Now that sensors are publishing, let's visualize the data in rviz2.

### Launch rviz2

```bash
# In separate terminal
source /opt/ros/humble/setup.bash
rviz2
```

### Add Camera Display

1. **Add** → **By topic** → `/camera/rgb/image_raw` → **Image**
2. Camera feed appears in rviz2
3. Adjust display size as needed

### Add Point Cloud Display

1. **Add** → **By topic** → `/lidar/points` → **PointCloud2**
2. Set **Fixed Frame**: `world` or `base_link`
3. Point cloud appears in 3D view
4. Adjust color scheme (e.g., by intensity or Z-axis)

### Add Robot Model

1. **Add** → **RobotModel**
2. Set **Robot Description Topic**: `/robot_description`
3. Robot model appears in rviz2
4. Matches Isaac Sim robot pose

### Save rviz2 Configuration

1. **File** → **Save Config As**
2. Save to `~/isaac_sim_config.rviz`
3. Reload later: `rviz2 -d ~/isaac_sim_config.rviz`

---

## Controlling Robots via ROS 2

Let's send commands from ROS 2 to control robots in Isaac Sim.

### Mobile Robot Velocity Control

**Step 1: Configure Velocity Subscriber in Isaac Sim**

(Conceptual pseudocode from contract templates):

```python
from omni.isaac.wheeled_robots.robots import WheeledRobot
from omni.isaac.ros2_bridge import ROS2TwistSubscriber

# Create mobile robot
robot = WheeledRobot(
    prim_path="/World/Robot",
    name="mobile_robot"
)

# Subscribe to velocity commands
twist_subscriber = ROS2TwistSubscriber(
    topic_name="/cmd_vel",
    callback=robot.apply_wheel_actions
)
```

**Step 2: Send Velocity Commands**

```bash
# In separate terminal
source /opt/ros/humble/setup.bash

# Publish velocity command (move forward)
ros2 topic pub /cmd_vel geometry_msgs/msg/Twist \
  "{linear: {x: 0.5, y: 0.0, z: 0.0}, angular: {x: 0.0, y: 0.0, z: 0.0}}"

# Robot moves forward in Isaac Sim

# Publish turn command (rotate in place)
ros2 topic pub /cmd_vel geometry_msgs/msg/Twist \
  "{linear: {x: 0.0, y: 0.0, z: 0.0}, angular: {x: 0.0, y: 0.0, z: 0.5}}"

# Robot rotates in Isaac Sim
```

### Manipulator Joint Control

**Step 1: Configure Joint Command Subscriber**

```python
from omni.isaac.core.articulations import Articulation
from omni.isaac.ros2_bridge import ROS2JointStateSubscriber

# Create manipulator
manipulator = Articulation(prim_path="/World/Franka")

# Subscribe to joint commands
joint_subscriber = ROS2JointStateSubscriber(
    topic_name="/joint_commands",
    callback=manipulator.set_joint_positions
)
```

**Step 2: Send Joint Commands**

```bash
# Publish joint positions
ros2 topic pub /joint_commands sensor_msgs/msg/JointState \
  "{name: ['joint1', 'joint2', 'joint3', 'joint4', 'joint5', 'joint6', 'joint7'], \
    position: [0.0, -0.785, 0.0, -2.356, 0.0, 1.571, 0.785]}"

# Robot moves to specified joint configuration
```

---

## Using ROS 2 Services for Simulation Control

Isaac Sim exposes ROS 2 services to control simulation state.

### Available Services

**Simulation Control**:
- `/isaac_sim/pause`: Pause simulation
- `/isaac_sim/resume`: Resume simulation
- `/isaac_sim/reset`: Reset simulation
- `/isaac_sim/step`: Step one physics frame

**Object Manipulation**:
- `/isaac_sim/spawn_object`: Spawn object in scene
- `/isaac_sim/delete_object`: Remove object
- `/isaac_sim/set_object_pose`: Move object

### Example: Pause/Resume Simulation

```bash
# Pause simulation
ros2 service call /isaac_sim/pause std_srvs/srv/Trigger

# Output: success: True, message: "Simulation paused"

# Resume simulation
ros2 service call /isaac_sim/resume std_srvs/srv/Trigger

# Output: success: True, message: "Simulation resumed"
```

### Example: Spawn Object

```bash
# Spawn a cube at position (0.5, 0.0, 0.5)
ros2 service call /isaac_sim/spawn_object isaac_ros2_messages/srv/SpawnObject \
  "{object_type: 'cube', position: {x: 0.5, y: 0.0, z: 0.5}, size: 0.1}"

# Output: success: True, object_id: "cube_001"
```

---

## Integrating with Existing ROS 2 Packages

Isaac Sim works seamlessly with standard ROS 2 packages.

### Using Nav2 with Isaac Sim

**Scenario**: Use Nav2 navigation stack with Isaac Sim mobile robot.

**Step 1: Configure Robot in Isaac Sim**
- Add mobile robot with lidar and odometry
- Enable ROS 2 bridge
- Publish `/scan`, `/odom`, `/tf`

**Step 2: Launch Nav2**
```bash
# In separate terminal
source /opt/ros/humble/setup.bash

# Launch Nav2 with Isaac Sim
ros2 launch nav2_bringup navigation_launch.py \
  use_sim_time:=True
```

**Step 3: Set Navigation Goal**
```bash
# Use rviz2 "2D Nav Goal" tool
# Or publish goal programmatically
ros2 topic pub /goal_pose geometry_msgs/msg/PoseStamped \
  "{header: {frame_id: 'map'}, pose: {position: {x: 2.0, y: 1.0, z: 0.0}}}"
```

**Result**: Nav2 plans path and sends velocity commands to Isaac Sim robot.

### Using MoveIt2 with Isaac Sim

**Scenario**: Use MoveIt2 for manipulator motion planning.

**Step 1: Configure Manipulator in Isaac Sim**
- Add Franka Panda or other manipulator
- Enable ROS 2 bridge
- Publish `/joint_states`, `/tf`

**Step 2: Launch MoveIt2**
```bash
# Launch MoveIt2 with Isaac Sim
ros2 launch franka_moveit_config demo.launch.py \
  use_sim_time:=True
```

**Step 3: Plan and Execute**
- Use MoveIt2 rviz plugin to set target pose
- MoveIt2 plans trajectory
- Sends joint commands to Isaac Sim

**Result**: Manipulator moves in Isaac Sim following MoveIt2 plan.

---

## Compatibility with Gazebo Workflows

Algorithms developed for Gazebo (Chapters 2-3) work with Isaac Sim with minimal changes.

### What Works Out-of-the-Box

✅ **Standard Message Types**: `sensor_msgs`, `geometry_msgs`, `nav_msgs`
✅ **Topic Names**: Use same topic names as Gazebo
✅ **TF Frames**: Same frame conventions
✅ **Launch Files**: Minor modifications needed
✅ **ROS 2 Packages**: Nav2, MoveIt2, etc. work directly

### Minor Adjustments Needed

**1. Simulation Time**:
```xml
<!-- In launch file -->
<param name="use_sim_time" value="true"/>
```

**2. Topic Remapping** (if needed):
```xml
<!-- Remap Isaac Sim topics to match your package -->
<remap from="/isaac_camera/rgb" to="/camera/rgb/image_raw"/>
```

**3. Frame IDs**:
- Ensure Isaac Sim frame IDs match your URDF
- Check with: `ros2 run tf2_tools view_frames`

### Migration Checklist

- [ ] Source ROS 2 environment before launching Isaac Sim
- [ ] Enable ROS 2 bridge in Isaac Sim
- [ ] Configure sensors to publish to expected topics
- [ ] Set `use_sim_time:=True` in launch files
- [ ] Verify TF tree matches expectations
- [ ] Test with rviz2 visualization
- [ ] Run your ROS 2 nodes and verify communication

---

## Troubleshooting ROS 2 Bridge Issues

### Problem: Topics Not Visible

**Symptom**: `ros2 topic list` doesn't show Isaac Sim topics

**Checks**:
```bash
# 1. Verify ROS 2 is sourced
echo $ROS_DISTRO
# Should output: humble

# 2. Check ROS_DOMAIN_ID matches
echo $ROS_DOMAIN_ID
# Should be same in Isaac Sim and terminal (default: 0)

# 3. Verify bridge is enabled in Isaac Sim
# Check Isaac Sim terminal for "ROS 2 Bridge: Enabled"
```

**Fix**:
```bash
# Source ROS 2 before launching Isaac Sim
source /opt/ros/humble/setup.bash
~/.local/share/ov/pkg/isaac-sim-5.0.0/isaac-sim.sh
```

### Problem: Topic Data Not Publishing

**Symptom**: Topics exist but no data received

**Checks**:
```bash
# Check topic rate
ros2 topic hz /camera/rgb/image_raw
# Should show ~30 Hz

# If 0 Hz, check:
# 1. Simulation is playing (not paused)
# 2. Sensor is enabled in Isaac Sim
# 3. Sensor frequency is set correctly
```

**Fix**:
- Click Play (▶) in Isaac Sim viewport
- Verify sensor properties in Property Panel
- Check Isaac Sim logs for errors

### Problem: High Latency

**Symptom**: Delay between Isaac Sim and ROS 2 data

**Causes**:
- Network configuration (if using multiple machines)
- DDS settings
- High CPU/GPU load

**Fixes**:
```bash
# 1. Use localhost only (single machine)
export ROS_LOCALHOST_ONLY=1

# 2. Reduce sensor frequencies
# In Isaac Sim: Lower camera/lidar Hz

# 3. Use Fast DDS (default in Humble)
export RMW_IMPLEMENTATION=rmw_fastrtps_cpp
```

### Problem: Frame Transform Errors

**Symptom**: TF errors in rviz2 or ROS 2 nodes

**Check TF Tree**:
```bash
# Install tf2_tools
sudo apt install ros-humble-tf2-tools

# View TF tree
ros2 run tf2_tools view_frames

# Check for missing transforms
ros2 run tf2_ros tf2_echo world base_link
```

**Fix**:
- Verify frame IDs in Isaac Sim match URDF
- Ensure `/tf` and `/tf_static` are publishing
- Check for frame name typos

---

## Key Takeaways

:::tip Key Takeaways

- **ROS 2 Bridge**: Connects Isaac Sim with ROS 2 ecosystem, enabling use of Nav2, MoveIt2, and custom packages
- **Sensor Publishing**: Configure cameras, lidars, IMUs to publish to standard ROS 2 topics (`sensor_msgs`)
- **Robot Control**: Subscribe to `/cmd_vel` for mobile robots, `/joint_commands` for manipulators
- **rviz2 Visualization**: Display Isaac Sim sensor data in rviz2 for debugging and monitoring
- **Simulation Services**: Control simulation state (pause, resume, reset) via ROS 2 services
- **Nav2 Integration**: Navigation stack works with Isaac Sim mobile robots out-of-the-box
- **MoveIt2 Integration**: Motion planning for manipulators with minimal configuration
- **Gazebo Compatibility**: Algorithms from Chapters 2-3 work with Isaac Sim with minor adjustments
- **Troubleshooting**: Source ROS 2 environment, check ROS_DOMAIN_ID, verify bridge is enabled, ensure simulation is playing
- **Migration**: Set `use_sim_time:=True`, remap topics if needed, verify TF frames match

:::

## What's Next?

Congratulations! You've completed all the core sections of Chapter 4. You now know how to:
- Set up Isaac Sim and navigate the interface
- Use advanced features (RTX, domain randomization, synthetic data)
- Train robot behaviors with reinforcement learning
- Deploy policies to real robots
- Integrate Isaac Sim with ROS 2 workflows

In the final section, we'll wrap up with a chapter summary and point you toward advanced topics for further exploration.

:::info Chapter Complete!
Continue to the conclusion to review what you've learned and discover next steps in your AI-powered robotics journey!
:::
