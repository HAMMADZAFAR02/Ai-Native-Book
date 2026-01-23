# Isaac Lab Training Contract Templates

**Purpose**: Structural templates for RL training with Isaac Lab

## setup-environment.py

**Purpose**: Configure Franka Panda reaching environment
**Prerequisites**: Isaac Lab installed, Isaac Sim 5.0.0
**Expected Output**: Training environment ready for RL

```python
# Pseudocode template for setting up reaching environment

# Import Isaac Lab modules
# from omni.isaac.lab.app import AppLauncher
# app_launcher = AppLauncher(headless=False)
# simulation_app = app_launcher.app

# Import environment and configuration
# from omni.isaac.lab_tasks.manager_based.manipulation.reach import ReachEnvCfg
# from omni.isaac.lab.envs import ManagerBasedRLEnv

# Create environment configuration
# env_cfg = ReachEnvCfg()
# env_cfg.scene.num_envs = 128  # Parallel environments
# env_cfg.scene.env_spacing = 2.0  # Meters between environments

# Customize robot configuration
# env_cfg.scene.robot.init_state.pos = (0.0, 0.0, 0.0)
# env_cfg.scene.robot.init_state.joint_pos = {
#     "panda_joint1": 0.0,
#     "panda_joint2": -0.785,
#     "panda_joint3": 0.0,
#     "panda_joint4": -2.356,
#     "panda_joint5": 0.0,
#     "panda_joint6": 1.571,
#     "panda_joint7": 0.785,
# }

# Customize target configuration
# env_cfg.scene.target.init_state.pos = (0.5, 0.0, 0.5)  # Initial target position

# Create environment
# env = ManagerBasedRLEnv(cfg=env_cfg)

# Reset environment
# obs, _ = env.reset()

print(f"Environment configured with {env_cfg.scene.num_envs} parallel instances")
```

**Success Criteria**: Environment initializes, robot and target spawn correctly

---

## train-reaching.py

**Purpose**: Train Franka Panda reaching task with rl_games
**Prerequisites**: Environment configured, rl_games installed
**Expected Output**: Trained policy checkpoint

```python
# Pseudocode template for RL training script

# Import training modules
# from omni.isaac.lab_tasks.utils import parse_env_cfg
# from rl_games.torch_runner import Runner

# Parse environment configuration
# env_cfg = parse_env_cfg("Isaac-Reach-Franka-v0")

# Configure rl_games training parameters
# training_config = {
#     "params": {
#         "seed": 42,
#         "algo": {
#             "name": "a2c_continuous"  # PPO algorithm
#         },
#         "model": {
#             "name": "continuous_a2c_logstd"
#         },
#         "network": {
#             "name": "actor_critic",
#             "separate": False,
#             "space": {
#                 "continuous": {
#                     "mu_activation": "None",
#                     "sigma_activation": "None",
#                     "mu_init": {"name": "default"},
#                     "sigma_init": {"name": "const_initializer", "val": 0.0},
#                     "fixed_sigma": True
#                 }
#             },
#             "mlp": {
#                 "units": [256, 128, 64],
#                 "activation": "elu",
#                 "d2rl": False,
#                 "initializer": {"name": "default"}
#             }
#         },
#         "config": {
#             "name": "Isaac-Reach-Franka",
#             "env_name": "rlgpu",
#             "num_actors": 128,
#             "minibatch_size": 1024,
#             "mini_epochs": 8,
#             "max_epochs": 500,
#             "learning_rate": 3e-4,
#             "gamma": 0.99,
#             "tau": 0.95,
#             "entropy_coef": 0.0,
#             "clip_value": True,
#             "e_clip": 0.2,
#             "horizon_length": 16,
#             "normalize_advantage": True,
#             "normalize_input": True,
#             "normalize_value": True,
#             "save_best_after": 50,
#             "save_frequency": 50,
#             "print_stats": True
#         }
#     }
# }

# Create runner and start training
# runner = Runner()
# runner.load(training_config)
# runner.run({
#     "train": True,
#     "play": False,
#     "checkpoint": None,
#     "sigma": None
# })

print("Training complete, checkpoint saved")
```

**Success Criteria**: Training converges, success rate >80%, checkpoint created

---

## test-policy.py

**Purpose**: Load and test trained reaching policy
**Prerequisites**: Trained checkpoint available
**Expected Output**: Robot reaches targets successfully

```python
# Pseudocode template for policy testing

# Import modules
# from omni.isaac.lab.app import AppLauncher
# app_launcher = AppLauncher(headless=False)
# simulation_app = app_launcher.app

# from omni.isaac.lab_tasks.manager_based.manipulation.reach import ReachEnvCfg
# from omni.isaac.lab.envs import ManagerBasedRLEnv
# import torch

# Create environment
# env_cfg = ReachEnvCfg()
# env_cfg.scene.num_envs = 32  # Fewer environments for visualization
# env = ManagerBasedRLEnv(cfg=env_cfg)

# Load trained policy
# checkpoint_path = "logs/rl_games/isaac_reach_franka/checkpoint_latest.pth"
# checkpoint = torch.load(checkpoint_path)
# policy = checkpoint['model']
# policy.eval()

# Test policy
# obs, _ = env.reset()
# success_count = 0
# total_episodes = 100

# for episode in range(total_episodes):
#     done = False
#     while not done:
#         # Get action from policy
#         with torch.no_grad():
#             action = policy(obs)
#
#         # Step environment
#         obs, reward, terminated, truncated, info = env.step(action)
#         done = terminated or truncated
#
#         # Check success
#         if info.get("success", False):
#             success_count += 1

# success_rate = success_count / total_episodes
# print(f"Success rate: {success_rate:.2%}")

print("Policy testing complete")
```

**Success Criteria**: Success rate >80%, smooth reaching behavior

---

## reward-function.py

**Purpose**: Define and customize reward function for reaching task
**Prerequisites**: Understanding of RL reward design
**Expected Output**: Reward function configuration

```python
# Pseudocode template for reward function definition

# Reward function components for reaching task

# 1. Distance to target (primary reward)
# def distance_reward(end_effector_pos, target_pos):
#     distance = torch.norm(end_effector_pos - target_pos, dim=-1)
#     reward = -distance  # Negative distance (closer = higher reward)
#     return reward

# 2. Success bonus (sparse reward)
# def success_reward(distance, threshold=0.02):
#     success = distance < threshold
#     reward = torch.where(success, torch.ones_like(distance) * 10.0, torch.zeros_like(distance))
#     return reward

# 3. Action smoothness penalty (regularization)
# def action_penalty(actions, prev_actions):
#     action_diff = torch.norm(actions - prev_actions, dim=-1)
#     penalty = -0.01 * action_diff  # Small penalty for large action changes
#     return penalty

# 4. Joint limit penalty
# def joint_limit_penalty(joint_positions, joint_limits):
#     lower_limit, upper_limit = joint_limits
#     violation = torch.maximum(lower_limit - joint_positions, joint_positions - upper_limit)
#     penalty = -torch.sum(torch.maximum(violation, torch.zeros_like(violation)), dim=-1)
#     return penalty

# Combined reward function
# def compute_reward(obs, actions, prev_actions):
#     end_effector_pos = obs["end_effector_pos"]
#     target_pos = obs["target_pos"]
#     joint_pos = obs["joint_pos"]
#
#     # Compute components
#     dist_reward = distance_reward(end_effector_pos, target_pos)
#     success_reward = success_reward(torch.norm(end_effector_pos - target_pos, dim=-1))
#     action_pen = action_penalty(actions, prev_actions)
#     joint_pen = joint_limit_penalty(joint_pos, joint_limits)
#
#     # Weighted combination
#     total_reward = (
#         1.0 * dist_reward +
#         1.0 * success_reward +
#         0.1 * action_pen +
#         0.1 * joint_pen
#     )
#
#     return total_reward

print("Reward function defined")
```

**Success Criteria**: Reward provides meaningful learning signal, training converges
