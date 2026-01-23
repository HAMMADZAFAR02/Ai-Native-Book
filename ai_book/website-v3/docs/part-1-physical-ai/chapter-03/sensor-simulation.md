---
title: "5. Simulating Sensors"
sidebar_position: 6
---

# Simulating Sensors

A robot without sensors is blind. Sensors provide the data robots need to perceive their environment—cameras see objects, lidar measures distances, IMUs detect motion. Gazebo can simulate common robot sensors, publishing data to ROS 2 topics just like real hardware. This lets you develop and test perception algorithms in simulation before deploying to physical robots.

## Why Simulate Sensors?

Real sensors are expensive, fragile, and sometimes dangerous to test. A lidar unit can cost $1,000-$10,000. A camera might work perfectly indoors but fail in bright sunlight. An IMU needs careful calibration. Simulation lets you:

- **Prototype algorithms** before purchasing hardware
- **Test edge cases** (sensor failures, extreme lighting, occlusions) safely
- **Generate training data** for machine learning without manual labeling
- **Debug perception issues** in controlled, reproducible environments

Simulated sensors aren't perfect—they don't capture all the quirks of real hardware—but they're close enough for most development work.

:::info Did You Know?
The **simulation-to-reality gap** (sim-to-real gap) refers to differences between simulated and real sensor data. Simulated cameras have perfect focus and no lens distortion. Simulated lidar has no beam divergence or multi-path reflections. Researchers use techniques like **domain randomization** (varying lighting, textures, and noise in simulation) to train algorithms that work despite these differences. Self-driving car companies generate millions of miles of simulated sensor data to supplement real-world testing.
:::

## Camera Sensors

Cameras are the most common robot sensor. Gazebo supports RGB cameras (color images), depth cameras (distance to each pixel), and RGBD cameras (both color and depth).

To add a camera to your robot, you need two things: a camera link (which you already have) and a Gazebo plugin that simulates the camera and publishes images.

Here's how to add a camera plugin to your robot's URDF. Add this inside the `<robot>` tag, after all your links and joints:

```xml
<gazebo reference="camera">
  <sensor name="camera_sensor" type="camera">
    <update_rate>30.0</update_rate>  <!-- 30 frames per second -->
    <camera name="front_camera">
      <horizontal_fov>1.047</horizontal_fov>  <!-- 60 degrees in radians -->
      <image>
        <width>640</width>
        <height>480</height>
        <format>R8G8B8</format>  <!-- RGB, 8 bits per channel -->
      </image>
      <clip>
        <near>0.1</near>  <!-- Minimum distance: 10cm -->
        <far>100.0</far>  <!-- Maximum distance: 100m -->
      </clip>
      <noise>
        <type>gaussian</type>
        <mean>0.0</mean>
        <stddev>0.007</stddev>  <!-- Small noise to simulate real camera -->
      </noise>
    </camera>
    <plugin name="camera_controller" filename="libgazebo_ros_camera.so">
      <ros>
        <namespace>/my_robot</namespace>
        <remapping>image_raw:=camera/image_raw</remapping>
        <remapping>camera_info:=camera/camera_info</remapping>
      </ros>
      <camera_name>front_camera</camera_name>
      <frame_name>camera</frame_name>
    </plugin>
  </sensor>
</gazebo>
```

This plugin creates a camera that:
- Publishes 640×480 RGB images at 30 Hz
- Has a 60° horizontal field of view
- Publishes to `/my_robot/camera/image_raw` (images) and `/my_robot/camera/camera_info` (calibration data)
- Includes small Gaussian noise (standard deviation 0.007) to simulate real camera imperfections

**Sensor Noise**: Real cameras have noise from electronic interference, heat, and low light. The `<noise>` element adds realistic imperfection. A standard deviation of 0.007 means pixel values vary slightly (±1-2 out of 255) from frame to frame. Without noise, simulated images look unnaturally perfect, which can cause algorithms trained in simulation to fail on real hardware.

**Troubleshooting: No Camera Images Published**
If you don't see images on the camera topic, check: (1) The `<gazebo reference="camera">` tag matches your camera link name exactly; (2) The plugin filename is correct (`libgazebo_ros_camera.so`); (3) Gazebo console shows no errors (run `gazebo` from terminal to see messages); (4) The camera link has collision geometry (Gazebo ignores links without collision for sensor mounting).

## Lidar Sensors

**Lidar** (Light Detection and Ranging) measures distances by firing laser beams and timing how long they take to bounce back. Lidar provides 2D or 3D point clouds showing the distance to obstacles in all directions.

Here's a 2D lidar plugin (like a Hokuyo or SICK scanner):

```xml
<gazebo reference="chassis">
  <sensor name="lidar_sensor" type="ray">
    <pose>0.2 0 0.15 0 0 0</pose>  <!-- Mounted on front of chassis -->
    <update_rate>10.0</update_rate>  <!-- 10 scans per second -->
    <ray>
      <scan>
        <horizontal>
          <samples>360</samples>  <!-- 360 beams (1° resolution) -->
          <resolution>1</resolution>
          <min_angle>-3.14159</min_angle>  <!-- -180° -->
          <max_angle>3.14159</max_angle>   <!-- +180° -->
        </horizontal>
      </scan>
      <range>
        <min>0.1</min>   <!-- Minimum range: 10cm -->
        <max>10.0</max>  <!-- Maximum range: 10m -->
        <resolution>0.01</resolution>  <!-- 1cm resolution -->
      </range>
      <noise>
        <type>gaussian</type>
        <mean>0.0</mean>
        <stddev>0.01</stddev>  <!-- 1cm noise -->
      </noise>
    </ray>
    <plugin name="lidar_controller" filename="libgazebo_ros_ray_sensor.so">
      <ros>
        <namespace>/my_robot</namespace>
        <remapping>~/out:=scan</remapping>
      </ros>
      <output_type>sensor_msgs/LaserScan</output_type>
      <frame_name>chassis</frame_name>
    </plugin>
  </sensor>
</gazebo>
```

This lidar:
- Scans 360° horizontally with 1° resolution (360 beams)
- Measures distances from 10cm to 10m with 1cm resolution
- Publishes to `/my_robot/scan` at 10 Hz
- Includes 1cm Gaussian noise to simulate real lidar uncertainty

**Troubleshooting: Lidar Shows No Obstacles**
If your lidar publishes data but shows no obstacles (all ranges are maximum), check: (1) The lidar is mounted above the ground plane (not inside the chassis or below ground); (2) There are actually objects within the lidar's range and field of view; (3) The `<pose>` positions the sensor correctly relative to the parent link; (4) The parent link (`reference="chassis"`) exists and is spelled correctly.

## IMU Sensors

An **IMU** (Inertial Measurement Unit) measures acceleration and angular velocity. It tells the robot how fast it's moving and rotating, which is essential for odometry and balance control.

Here's an IMU plugin:

```xml
<gazebo reference="chassis">
  <sensor name="imu_sensor" type="imu">
    <update_rate>100.0</update_rate>  <!-- 100 Hz -->
    <plugin name="imu_controller" filename="libgazebo_ros_imu_sensor.so">
      <ros>
        <namespace>/my_robot</namespace>
        <remapping>~/out:=imu</remapping>
      </ros>
      <frame_name>chassis</frame_name>
    </plugin>
  </sensor>
</gazebo>
```

This IMU publishes to `/my_robot/imu` at 100 Hz with linear acceleration (m/s²) and angular velocity (rad/s) data. IMUs in Gazebo are quite accurate by default—real IMUs drift over time and need calibration, but simulated IMUs don't have these issues unless you explicitly add noise.

## Visualizing Sensor Data in rviz2

Once your sensors are publishing data, you can visualize it using **rviz2**, ROS 2's 3D visualization tool.

```bash
# Launch rviz2
rviz2

# In rviz2:
# 1. Set "Fixed Frame" to "chassis" (or your robot's base link)
# 2. Click "Add" → "By topic"
# 3. Select /my_robot/camera/image_raw → Image
# 4. Select /my_robot/scan → LaserScan
# 5. Select /my_robot/imu → Imu (shows orientation as axes)
```

You should see your camera feed in an image panel, lidar scans as red points in 3D space, and IMU orientation as colored axes. This visualization helps debug sensor placement and verify data is publishing correctly.

**Troubleshooting: rviz2 Shows "No tf data"**
If rviz2 can't display sensor data, you might be missing TF (transform) data that tells rviz2 where sensors are located relative to the robot. This requires running `robot_state_publisher` (covered in later chapters). For now, set the "Fixed Frame" in rviz2 to match your sensor's frame name (e.g., "camera" or "chassis").

## Processing Sensor Data

Sensor data flows through ROS 2 topics just like any other message. You can write nodes that subscribe to sensor topics and process the data:

```bash
# View camera images
ros2 run image_tools showimage --ros-args -r image:=/my_robot/camera/image_raw

# Echo lidar scans
ros2 topic echo /my_robot/scan

# Monitor IMU data
ros2 topic echo /my_robot/imu
```

In later chapters, you'll write perception nodes that process this data—detecting objects in camera images, building maps from lidar scans, and estimating robot pose from IMU data.

:::tip Key Takeaways
- **Gazebo sensor plugins** simulate cameras, lidar, IMUs, and more, publishing to ROS 2 topics
- **Camera sensors** need resolution, field of view, and update rate configuration
- **Lidar sensors** scan horizontally (2D) or in 3D, measuring distances with configurable range and resolution
- **IMU sensors** measure linear acceleration and angular velocity for motion tracking
- **Sensor noise** (Gaussian noise in range/image data) makes simulation more realistic and helps algorithms generalize to real hardware
- **rviz2** visualizes sensor data in 3D for debugging and verification
- **Simulated sensors** are close to real hardware but miss some real-world effects (lens distortion, multi-path reflections, drift)
:::

---

[← Previous: Physics Simulation](./physics-simulation.md) | [Next: Unity Visualization →](./unity-visualization.md)
