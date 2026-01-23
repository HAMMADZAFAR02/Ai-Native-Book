---
sidebar_position: 7
---

# Understanding Sim-to-Real Transfer

You've trained a robot policy in simulation that achieves 85%+ success rate. But will it work on a real robot? This is the **sim-to-real transfer** challenge—one of the most critical aspects of AI-powered robotics. In this section, you'll learn why policies fail when deployed to real robots and techniques to bridge the gap.

## The Reality Gap

**The Reality Gap** is the difference between simulation and the real world that causes trained policies to fail when deployed.

### Why Simulation ≠ Reality

**Perfect Simulation**:
- Exact physics calculations
- No sensor noise
- Instantaneous actuation
- Perfect knowledge of object properties
- Consistent lighting and textures

**Messy Reality**:
- Approximate physics (friction, compliance, backlash)
- Noisy sensor readings
- Actuator delays (10-50ms)
- Unknown object properties (mass, friction)
- Variable lighting and appearance

**Result**: A policy that works perfectly in simulation may fail completely on a real robot.

### Common Sim-to-Real Failures

**Scenario 1: Grasping Task**

**In Simulation**:
- Robot grasps box successfully 95% of the time
- Perfect depth perception
- Exact friction coefficients

**On Real Robot**:
- Success rate drops to 30%
- Depth camera has noise (±5mm)
- Box slips due to different friction
- Lighting affects perception

**Scenario 2: Navigation Task**

**In Simulation**:
- Robot navigates warehouse perfectly
- Lidar provides exact distances
- Wheels have predictable slip

**On Real Robot**:
- Robot gets stuck on floor transitions
- Lidar has reflective surface errors
- Wheel slip varies with floor material
- Battery voltage affects motor performance

---

## Sources of the Reality Gap

Understanding what causes the gap helps us address it.

### 1. Sensor Noise and Errors

**Simulation**: Perfect sensor readings
```python
depth_reading = 1.523  # Exact distance in meters
```

**Reality**: Noisy, biased readings
```python
depth_reading = 1.523 + noise(σ=0.005) + bias(0.02)
# Actual: 1.548 meters (±5mm noise, +2cm bias)
```

**Impact**: Perception-based policies fail due to unexpected sensor behavior.

**Mitigation**: Add realistic sensor noise during training.

### 2. Actuator Delays and Dynamics

**Simulation**: Instantaneous response
```python
command_joint_position(target)
# Joint immediately moves toward target
```

**Reality**: Communication and mechanical delays
```python
command_joint_position(target)
# 20ms: Command sent over network
# 10ms: Motor controller processes command
# 50ms: Mechanical system responds
# Total: 80ms delay
```

**Impact**: Policies trained with instant feedback fail with real delays.

**Mitigation**: Simulate action delays (1-3 timesteps).

### 3. Physics Discrepancies

**Simulation**: Simplified contact model
```python
friction_coefficient = 0.5  # Fixed value
contact_stiffness = 1e6     # Rigid contact
```

**Reality**: Complex, variable physics
```python
friction_coefficient = 0.3 to 0.7  # Varies with surface
contact_stiffness = varies          # Compliance, deformation
backlash = 0.1 degrees              # Gear play
```

**Impact**: Manipulation tasks fail due to unexpected object behavior.

**Mitigation**: Domain randomization of physics parameters.

### 4. Perception Differences

**Simulation**: Perfect segmentation
```python
object_mask = get_semantic_segmentation()
# Every pixel correctly labeled
```

**Reality**: Imperfect perception
```python
object_mask = run_segmentation_model(image)
# 85-95% accuracy
# Errors on edges, occlusions, reflections
```

**Impact**: Vision-based policies make wrong decisions.

**Mitigation**: Train on photorealistic synthetic data with RTX rendering.

### 5. Unmodeled Dynamics

**Simulation**: Only modeled effects
```python
# Modeled: Gravity, joint friction, contact forces
```

**Reality**: Many unmodeled effects
```python
# Unmodeled: Cable drag, air resistance, vibrations,
#            temperature effects, wear and tear
```

**Impact**: Accumulated errors cause drift over time.

**Mitigation**: Robust policies through domain randomization.

---

## Domain Randomization: The Key Technique

**Domain randomization** is the most effective technique for sim-to-real transfer. By training across many varied simulations, policies learn to handle real-world variation.

### How Domain Randomization Helps

**Without Randomization**:
- Train in one perfect environment
- Policy overfits to simulation
- Fails on real robot (different from training)

**With Randomization**:
- Train in thousands of varied environments
- Policy learns robust features
- Succeeds on real robot (just another variation)

### What to Randomize

**Physics Parameters** (High Priority):
- **Gravity**: ±20% (8.0-12.0 m/s²)
- **Object masses**: ±30% (0.7x-1.3x nominal)
- **Friction coefficients**: ±40% (0.6x-1.4x)
- **Joint damping**: ±25%
- **Contact stiffness**: ±50%

**Visual Parameters** (For Vision Tasks):
- **Lighting intensity**: 500-2000 lumens
- **Light color temperature**: 3000-6500 Kelvin
- **Texture colors**: Randomize RGB values
- **Material properties**: Roughness, metallic
- **Background scenes**: Vary environment

**Sensor Parameters**:
- **Camera noise**: Gaussian σ=0.01
- **Depth noise**: Gaussian σ=0.005
- **Lidar dropout**: 0.1% of points
- **IMU bias**: ±0.05 m/s²

**Actuator Parameters**:
- **Action delays**: 1-3 timesteps (20-60ms)
- **Torque limits**: ±15%
- **Position noise**: ±0.01 radians

### Randomization Best Practices

**Start Conservative**:
```python
# Week 1: Small ranges
gravity_range = [9.5, 10.3]  # ±5%

# Week 2: Increase gradually
gravity_range = [9.0, 11.0]  # ±10%

# Week 3: Full range
gravity_range = [8.0, 12.0]  # ±20%
```

**Prioritize Important Parameters**:
1. **High Priority**: Parameters that vary most in reality
   - Object positions and orientations
   - Lighting conditions (for vision)
   - Friction (for manipulation)

2. **Medium Priority**: Parameters with moderate variation
   - Masses and inertias
   - Actuator dynamics
   - Sensor noise

3. **Low Priority**: Parameters that rarely vary
   - Gravity (unless going to space!)
   - Robot link lengths
   - Joint limits

**Validate Randomization**:
- Visually inspect randomized scenes
- Ensure variations are realistic
- Check that task remains solvable
- Monitor training stability

:::note Did You Know?
Policies trained entirely in Isaac Sim with domain randomization have been successfully deployed to real robots **without any real-world training data**, achieving success rates above 90%. The key is comprehensive randomization of physics, visuals, and sensor characteristics during simulation.
:::

---

## Deployment Workflow

Once you have a trained policy, here's the process to deploy it to a physical robot.

### Step 1: System Identification

**Goal**: Measure actual robot parameters to update simulation.

**What to Measure**:
- **Link masses and inertias**: Weigh components, calculate inertias
- **Joint friction**: Measure torque vs. velocity curves
- **Actuator dynamics**: Measure response time, bandwidth
- **Sensor characteristics**: Measure noise, bias, latency

**Tools**:
- Scale for masses
- Torque sensor for friction
- High-speed camera for dynamics
- Calibration targets for sensors

**Update Simulation**:
```python
# Before system ID (nominal values)
link_mass = 1.0 kg
joint_friction = 0.1 Nm

# After system ID (measured values)
link_mass = 1.15 kg  # 15% heavier than nominal
joint_friction = 0.15 Nm  # 50% more friction
```

**Re-train or Fine-tune**: If measurements differ significantly from simulation, consider re-training with updated parameters.

### Step 2: Calibration

**Goal**: Ensure sensors and actuators are properly calibrated.

**Camera Calibration**:
- Intrinsic parameters (focal length, principal point)
- Extrinsic parameters (position, orientation relative to robot)
- Distortion coefficients
- Use checkerboard calibration pattern

**Sensor Calibration**:
- IMU: Gyroscope and accelerometer bias
- Force/torque sensors: Zero offset, scaling
- Encoders: Zero position, direction

**Actuator Calibration**:
- Motor torque constants
- Gear ratios
- Position offsets

### Step 3: Safety Testing

**Goal**: Verify policy is safe before full deployment.

**Reduced Speed Testing**:
```python
# Start with 25% speed
action_scale = 0.25
safe_action = policy_action * action_scale

# Gradually increase
action_scale = 0.5   # 50% speed
action_scale = 0.75  # 75% speed
action_scale = 1.0   # Full speed
```

**Workspace Limits**:
```python
# Restrict to safe region initially
safe_workspace = {
    'x': [0.3, 0.5],  # Smaller than training range
    'y': [-0.2, 0.2],
    'z': [0.2, 0.4]
}
```

**Emergency Stop**:
- Always have E-stop button accessible
- Monitor joint torques for anomalies
- Set conservative torque limits

**Gradual Rollout**:
1. **Day 1**: Test in controlled lab environment
2. **Day 2-3**: Test with simple scenarios
3. **Day 4-5**: Test with complex scenarios
4. **Week 2**: Deploy to production (if successful)

### Step 4: Performance Monitoring

**Goal**: Track real-world performance and identify issues.

**Metrics to Monitor**:
- **Success Rate**: Percentage of tasks completed successfully
- **Execution Time**: How long tasks take
- **Error Patterns**: What types of failures occur
- **Sensor Health**: Detect sensor degradation
- **Actuator Health**: Detect mechanical wear

**Logging**:
```python
log_data = {
    'timestamp': time.now(),
    'task_id': task_id,
    'success': True/False,
    'execution_time': 3.2,  # seconds
    'error_type': None,  # or 'collision', 'timeout', etc.
    'sensor_readings': {...},
    'actions_taken': [...]
}
```

**Continuous Improvement**:
- Collect failure cases
- Analyze patterns
- Update training data
- Re-train periodically

---

## NVIDIA Jetson Deployment

For edge deployment, NVIDIA Jetson provides GPU-accelerated inference on robot hardware.

### Jetson Hardware Options

| Model | GPU | RAM | Use Case |
|-------|-----|-----|----------|
| **Jetson Orin Nano** | 1024 CUDA cores | 8GB | Small robots, drones |
| **Jetson Orin NX** | 1024 CUDA cores | 16GB | Mobile robots |
| **Jetson AGX Orin** | 2048 CUDA cores | 64GB | Humanoids, complex tasks |

### Model Optimization for Jetson

**1. Export Policy to ONNX**:
```python
# Export trained PyTorch policy
import torch.onnx

torch.onnx.export(
    policy_model,
    dummy_input,
    "policy.onnx",
    input_names=['observation'],
    output_names=['action']
)
```

**2. Convert to TensorRT**:
```bash
# Optimize for Jetson with TensorRT
trtexec --onnx=policy.onnx \
        --saveEngine=policy.trt \
        --fp16  # Use FP16 for speed
```

**3. Deploy on Jetson**:
```python
import tensorrt as trt

# Load optimized model
engine = load_tensorrt_engine("policy.trt")

# Run inference
action = engine.infer(observation)
```

**Performance**:
- **PyTorch on Jetson**: 20-50 FPS
- **TensorRT on Jetson**: 100-200 FPS
- **Speedup**: 4-10x faster

### Real-Time Inference Requirements

**Control Loop Frequency**:
- **Manipulation**: 20-50 Hz (20-50ms per action)
- **Locomotion**: 50-100 Hz (10-20ms per action)
- **Perception**: 10-30 Hz (30-100ms per frame)

**Latency Budget**:
```
Sensor reading: 5ms
Inference: 10ms
Actuation: 5ms
Total: 20ms (50 Hz control loop)
```

**Optimization Tips**:
- Use FP16 precision (2x speedup, minimal accuracy loss)
- Batch observations if possible
- Minimize data transfer between CPU and GPU
- Use asynchronous inference

---

## Sim-to-Real Success Stories

### Example 1: Warehouse Robot Navigation

**Challenge**: Train mobile robot to navigate crowded warehouse.

**Approach**:
- Train in Isaac Sim with 500 parallel environments
- Randomize: Obstacle positions, lighting, floor friction
- Add sensor noise: Lidar dropout, wheel slip

**Results**:
- Simulation success rate: 92%
- Real-world success rate: 87%
- Deployed to 50 robots in production

### Example 2: Robotic Grasping

**Challenge**: Grasp diverse objects with varying shapes and materials.

**Approach**:
- Generate 100,000 synthetic images with RTX rendering
- Randomize: Object poses, lighting, textures, camera angles
- Train vision-based grasping policy

**Results**:
- Simulation success rate: 90%
- Real-world success rate: 85%
- Works on objects not seen during training

### Example 3: Quadruped Locomotion

**Challenge**: Train quadruped robot to walk on rough terrain.

**Approach**:
- Train with 1,000 parallel environments
- Randomize: Terrain geometry, friction, robot mass
- Add actuator delays and torque noise

**Results**:
- Simulation success rate: 95%
- Real-world success rate: 91%
- Robust to terrain variations

---

## Key Takeaways

:::tip Key Takeaways

- **Reality Gap**: Difference between simulation and real world causes trained policies to fail when deployed
- **Common Failures**: Sensor noise, actuator delays, physics discrepancies, perception errors, unmodeled dynamics
- **Domain Randomization**: Most effective technique for sim-to-real transfer, train across varied simulations
- **Randomization Ranges**: Physics ±20-40%, sensors ±1-5%, actuators ±15%, lighting 500-2000 lumens
- **Deployment Workflow**: System identification → Calibration → Safety testing → Performance monitoring
- **System Identification**: Measure actual robot parameters (masses, friction, dynamics) to update simulation
- **Safety Testing**: Start with reduced speed (25%), restricted workspace, emergency stop always accessible
- **NVIDIA Jetson**: Edge deployment with GPU acceleration, TensorRT optimization provides 4-10x speedup
- **Real-Time Requirements**: 20-50 Hz for manipulation, 50-100 Hz for locomotion, optimize for &lt;20ms latency
- **Success Stories**: Policies trained entirely in simulation achieve 85-90% real-world success with proper randomization

:::

## What's Next?

You now understand the challenges of sim-to-real transfer and techniques to overcome them. In the final section of this chapter, we'll explore how to integrate Isaac Sim with your existing ROS 2 workflows, enabling seamless development from simulation to deployment.

:::info Ready for ROS 2 Integration?
Continue to the next section to learn how to connect Isaac Sim with ROS 2 topics, services, and packages!
:::
