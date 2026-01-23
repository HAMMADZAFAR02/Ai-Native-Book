---
sidebar_position: 6
---

# Training a Simple Robot Task

Now for the exciting part: training a robot arm to reach target positions using reinforcement learning! In this hands-on section, you'll configure the Franka Panda reaching task, understand reward function design, run training, and test your trained policy.

## The Reaching Task

**Goal**: Train a Franka Emika Panda robot arm (7 degrees of freedom) to move its end-effector to randomly placed target positions in 3D space.

**Why This Task?**
- Simple enough to train quickly (&lt;30 minutes)
- Complex enough to demonstrate RL capabilities
- Fundamental skill for manipulation tasks
- Directly applicable to real robots

**Task Specifications**:
- **Robot**: Franka Emika Panda (7-DOF manipulator)
- **Observation Space**: Joint positions, velocities, end-effector position, target position
- **Action Space**: Joint position targets (7 values)
- **Success Criterion**: End-effector within 2cm of target
- **Episode Length**: 50 timesteps (2.5 seconds at 20 Hz)
- **Parallel Environments**: 128-512 (depending on GPU)

---

## Understanding the Environment

Before training, let's understand what the robot observes and controls.

### Observations (What the Robot Senses)

The policy receives these observations at each timestep:

**Joint State** (14 values):
- 7 joint positions (radians)
- 7 joint velocities (rad/s)

**End-Effector Position** (3 values):
- X, Y, Z coordinates in world frame (meters)

**Target Position** (3 values):
- X, Y, Z coordinates of goal (meters)

**Total Observation Dimension**: 20 values

**Example Observation**:
```python
observation = {
    'joint_pos': [0.0, -0.785, 0.0, -2.356, 0.0, 1.571, 0.785],  # 7 joints
    'joint_vel': [0.1, -0.2, 0.05, 0.0, -0.1, 0.3, 0.0],         # 7 velocities
    'ee_pos': [0.45, 0.0, 0.35],                                  # End-effector
    'target_pos': [0.50, 0.10, 0.40]                              # Target
}
```

### Actions (What the Robot Controls)

The policy outputs joint position targets:

**Action Space** (7 values):
- Target position for each joint (radians)
- Range: Typically [-π, π] or joint-specific limits

**Action Execution**:
1. Policy outputs 7 target positions
2. Joint controllers move toward targets
3. Physics simulation updates robot state
4. New observation generated

**Action Frequency**: 20 Hz (50ms per action)

### Reward Function

The reward function guides learning by providing feedback on performance.

**Components**:

**1. Distance Reward** (primary signal):
```python
distance = ||end_effector_pos - target_pos||
distance_reward = -distance  # Negative distance
```
- Closer to target = higher reward
- Encourages moving toward goal

**2. Success Bonus** (sparse reward):
```python
if distance < 0.02:  # Within 2cm
    success_reward = 10.0
else:
    success_reward = 0.0
```
- Large bonus for reaching target
- Provides clear success signal

**3. Action Smoothness Penalty** (regularization):
```python
action_diff = ||current_action - previous_action||
smoothness_penalty = -0.01 * action_diff
```
- Penalizes jerky movements
- Encourages smooth trajectories

**4. Joint Limit Penalty**:
```python
if joint_pos outside limits:
    limit_penalty = -1.0
else:
    limit_penalty = 0.0
```
- Prevents joint limit violations
- Keeps robot in safe range

**Total Reward**:
```python
total_reward = distance_reward + success_reward + smoothness_penalty + limit_penalty
```

**Typical Reward Values**:
- Failed episode: -50 to -100
- Partial success: -10 to 0
- Full success: +5 to +15

---

## Configuring the Training Environment

Let's set up the Franka Panda reaching task for training.

### Environment Configuration

Isaac Lab uses configuration files to define environment parameters.

**Key Parameters**:

**Number of Environments**:
```python
num_envs = 128  # Start with 128, increase if GPU allows
```
- More environments = faster training
- Limited by GPU memory
- RTX 4080: 128-256, RTX 5080: 256-512

**Environment Spacing**:
```python
env_spacing = 2.0  # Meters between environments
```
- Prevents collisions between parallel robots
- Larger spacing = more GPU memory

**Episode Length**:
```python
max_episode_length = 50  # Timesteps
```
- 50 steps × 50ms = 2.5 seconds per episode
- Shorter episodes = more resets = faster learning

**Target Randomization**:
```python
target_position_range = {
    'x': [0.3, 0.6],   # Meters
    'y': [-0.3, 0.3],
    'z': [0.2, 0.6]
}
```
- Randomize target position each episode
- Ensures policy generalizes to different targets

### Viewing the Environment

Before training, let's visualize the setup:

```bash
cd ~/isaaclab

# Launch environment without training (visualization only)
./isaaclab.sh -p scripts/reinforcement_learning/rl_games/train.py \
  --task Isaac-Reach-Franka-v0 \
  --num_envs 16 \
  --play \
  --checkpoint none
```

**What You See**:
- 16 Franka Panda robots in a grid
- Green spheres indicating target positions
- Robots moving randomly (untrained policy)
- Most robots failing to reach targets

**Press ESC to exit**

---

## Training the Reaching Policy

Now let's train the policy from scratch.

### Launch Training

**Basic Training Command**:
```bash
cd ~/isaaclab

# Train with visualization (slower but educational)
./isaaclab.sh -p scripts/reinforcement_learning/rl_games/train.py \
  --task Isaac-Reach-Franka-v0 \
  --num_envs 128
```

**Headless Training** (recommended for speed):
```bash
# Train without visualization (faster)
./isaaclab.sh -p scripts/reinforcement_learning/rl_games/train.py \
  --task Isaac-Reach-Franka-v0 \
  --num_envs 512 \
  --headless
```

**Training Parameters**:
- `--task`: Environment to train
- `--num_envs`: Number of parallel environments
- `--headless`: Run without GUI (faster)
- `--max_iterations`: Maximum training epochs (default: 500)

### Monitoring Training Progress

**Terminal Output**:
```
[INFO] Isaac Lab RL Training
[INFO] Task: Isaac-Reach-Franka-v0
[INFO] Num Envs: 512
[INFO] Algorithm: PPO (rl_games)

Epoch: 0/500
  Mean Reward: -85.3
  Success Rate: 0.02
  Episode Length: 50.0
  FPS: 12500
  Time: 00:00:45

Epoch: 50/500
  Mean Reward: -35.2 (+50.1)
  Success Rate: 0.35 (+0.33)
  Episode Length: 48.2
  FPS: 13200
  Time: 00:15:30

Epoch: 100/500
  Mean Reward: -8.5 (+26.7)
  Success Rate: 0.72 (+0.37)
  Episode Length: 45.8
  FPS: 13500
  Time: 00:30:15

Epoch: 150/500
  Mean Reward: 5.2 (+13.7)
  Success Rate: 0.88 (+0.16)
  Episode Length: 42.1
  FPS: 13800
  Time: 00:45:00
```

**Key Metrics**:

**Mean Reward**: Average reward per episode
- Epoch 0: -85.3 (mostly failing)
- Epoch 50: -35.2 (improving)
- Epoch 100: -8.5 (near success)
- Epoch 150: +5.2 (consistently succeeding)

**Success Rate**: Percentage of episodes reaching target
- Target: >0.80 (80% success)
- Typically achieved by epoch 100-150

**Episode Length**: Average steps per episode
- Decreases as policy improves (reaches target faster)
- Optimal: 30-40 steps for this task

**FPS**: Simulation frames per second
- Higher is better
- 10,000-15,000 typical for 512 environments

### Training Time Expectations

**On RTX 4080** (256 environments):
- Epoch 0-50: 20 minutes
- Epoch 50-100: 20 minutes
- Epoch 100-150: 20 minutes
- **Total**: ~60 minutes to 80% success rate

**On RTX 5080** (512 environments):
- Epoch 0-50: 12 minutes
- Epoch 50-100: 12 minutes
- Epoch 100-150: 12 minutes
- **Total**: ~35 minutes to 80% success rate

**Convergence**: Training typically converges (plateaus) around epoch 200-300.

### Checkpoints

Training automatically saves checkpoints:

**Location**: `logs/rl_games/isaac_reach_franka/`

**Files**:
- `checkpoint_0.pth`: Initial checkpoint
- `checkpoint_50.pth`: After 50 epochs
- `checkpoint_100.pth`: After 100 epochs
- `checkpoint_latest.pth`: Most recent
- `checkpoint_best.pth`: Best performing

**Checkpoint Contents**:
- Policy network weights
- Value network weights
- Optimizer state
- Training statistics

---

## Understanding Reward Function Design

The reward function is critical for successful RL training. Let's explore design principles.

### Good Reward Functions

✅ **Dense Rewards**: Provide feedback at every step
```python
# Good: Continuous distance feedback
reward = -distance_to_target
```

❌ **Sparse Rewards**: Only feedback at success
```python
# Bad: No guidance during episode
reward = 1.0 if success else 0.0
```

✅ **Shaped Rewards**: Guide toward solution
```python
# Good: Reward progress toward goal
reward = -distance + success_bonus
```

❌ **Misleading Rewards**: Encourage wrong behavior
```python
# Bad: Rewards movement, not reaching
reward = joint_velocity_magnitude
```

### Reward Function Tuning

**Distance Weight**: How much to emphasize getting closer
```python
distance_reward = -1.0 * distance  # Standard
distance_reward = -2.0 * distance  # More emphasis
distance_reward = -0.5 * distance  # Less emphasis
```

**Success Bonus**: How much to reward reaching target
```python
success_bonus = 10.0  # Standard
success_bonus = 20.0  # Stronger signal
success_bonus = 5.0   # Weaker signal
```

**Penalty Weights**: How much to discourage bad behavior
```python
smoothness_penalty = -0.01 * action_diff  # Light penalty
smoothness_penalty = -0.1 * action_diff   # Heavy penalty
```

### Common Reward Design Mistakes

**Mistake 1: Reward Hacking**
```python
# Bad: Robot learns to stay still (zero action = zero penalty)
reward = -action_magnitude
```

**Fix**: Add progress requirement
```python
# Good: Must make progress toward goal
reward = -distance - 0.01 * action_magnitude
```

**Mistake 2: Conflicting Objectives**
```python
# Bad: Contradictory signals
reward = -distance + energy_saved
# (Saving energy conflicts with moving to target)
```

**Fix**: Prioritize primary objective
```python
# Good: Primary objective first, efficiency second
reward = -distance - 0.001 * energy_used
```

**Mistake 3: Scale Mismatch**
```python
# Bad: Success bonus too small
reward = -distance + 0.1  # Distance dominates
```

**Fix**: Balance reward components
```python
# Good: Success bonus significant
reward = -distance + 10.0  # Success clearly rewarded
```

---

## Testing the Trained Policy

After training, let's test the policy's performance.

### Load and Test Policy

```bash
cd ~/isaaclab

# Test trained policy with visualization
./isaaclab.sh -p scripts/reinforcement_learning/rl_games/play.py \
  --task Isaac-Reach-Franka-v0 \
  --num_envs 32 \
  --checkpoint logs/rl_games/isaac_reach_franka/checkpoint_best.pth
```

**What You See**:
- 32 robots executing trained policy
- Smooth, efficient movements to targets
- High success rate (80-90%+)
- Targets reached in 30-40 steps

### Evaluating Performance

**Success Rate**:
```bash
# Run 100 episodes and measure success
./isaaclab.sh -p scripts/reinforcement_learning/rl_games/play.py \
  --task Isaac-Reach-Franka-v0 \
  --num_envs 100 \
  --checkpoint logs/rl_games/isaac_reach_franka/checkpoint_best.pth \
  --num_episodes 100
```

**Expected Results**:
- Success Rate: 85-95%
- Mean Episode Length: 35-45 steps
- Mean Reward: +5 to +10

### Generalization Testing

Test if policy works on unseen target positions:

**Wider Target Range**:
```python
# Original training range
target_range = {'x': [0.3, 0.6], 'y': [-0.3, 0.3], 'z': [0.2, 0.6]}

# Test with wider range
target_range = {'x': [0.2, 0.7], 'y': [-0.4, 0.4], 'z': [0.1, 0.7]}
```

**Expected**: Success rate drops slightly (75-85%) but policy still works.

**Different Initial Positions**:
- Randomize robot's starting joint configuration
- Policy should adapt to different starting poses

---

## Troubleshooting Training Issues

### Problem: Training Not Converging

**Symptoms**:
- Reward not improving after 100+ epochs
- Success rate stuck at &lt;20%

**Possible Causes & Fixes**:

**1. Reward Function Issues**
```bash
# Check reward values in logs
cat logs/rl_games/isaac_reach_franka/progress.csv | grep reward
```
- If rewards are all similar: Reward too sparse
- If rewards are huge: Reward scale too large

**2. Learning Rate Too High**
```python
# Reduce learning rate in config
learning_rate = 1e-4  # Instead of 3e-4
```

**3. Too Few Environments**
```bash
# Increase parallel environments
--num_envs 512  # Instead of 128
```

### Problem: Policy Learns Bad Behavior

**Symptoms**:
- High reward but not solving task
- Robot moving erratically
- Exploiting reward function

**Fix**: Redesign reward function
```python
# Add penalties for unwanted behavior
reward = -distance + success_bonus - 0.1 * joint_velocity_magnitude
```

### Problem: GPU Out of Memory

**Symptoms**:
- Training crashes with CUDA error
- "Out of memory" message

**Fix**: Reduce environment count
```bash
# Reduce num_envs
--num_envs 128  # Instead of 512
```

### Problem: Training Too Slow

**Symptoms**:
- FPS < 5000
- Training takes hours

**Fixes**:
1. **Enable headless mode**: `--headless`
2. **Reduce rendering quality**: Use Fast rendering
3. **Increase num_envs**: More parallelization
4. **Close other applications**: Free GPU memory

---

## Key Takeaways

:::tip Key Takeaways

- **Reaching Task**: Train Franka Panda arm to reach 3D target positions, fundamental manipulation skill
- **Observations**: 20-dimensional (joint positions/velocities, end-effector position, target position)
- **Actions**: 7-dimensional (joint position targets)
- **Reward Function**: Distance to target (dense) + success bonus (sparse) + smoothness penalty
- **Training Time**: 30-60 minutes to 80%+ success rate on RTX 4080/5080
- **Parallel Environments**: 128-512 depending on GPU, more environments = faster training
- **Success Criteria**: End-effector within 2cm of target, 80%+ success rate
- **Checkpoints**: Saved every 50 epochs, use `checkpoint_best.pth` for testing
- **Reward Design**: Dense rewards guide learning, sparse bonuses signal success, balance component weights
- **Generalization**: Trained policies work on unseen target positions with slight performance drop
- **Troubleshooting**: Check reward scale, adjust learning rate, increase environments, reduce GPU memory usage

:::

## What's Next?

You've successfully trained a robot policy using reinforcement learning! But how do we deploy this to a real robot? In the next section, we'll explore **sim-to-real transfer**—the challenges of moving from simulation to reality and techniques to bridge the gap.

:::info Ready for Sim-to-Real?
Continue to the next section to learn about deploying trained policies to physical robots!
:::
