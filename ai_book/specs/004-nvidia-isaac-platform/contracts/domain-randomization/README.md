# Domain Randomization Contract Templates

**Purpose**: Structural templates for configuring domain randomization in Isaac Sim

## enable-randomization.py

**Purpose**: Configure domain randomization for RL training
**Prerequisites**: Isaac Sim 5.0.0, scene with robot and objects
**Expected Output**: Randomized scene parameters on each reset

```python
# Pseudocode template for enabling domain randomization

# Import randomization modules
# import isaacsim.replicator.domain_randomization as dr
# import omni.replicator.core as rep

# Register physics views for randomization
# dr.physics_view.register_simulation_context(world)
# dr.physics_view.register_rigid_prim_view(object_view)
# dr.physics_view.register_articulation_view(robot_view)

# Define randomization triggers and operations
# with dr.trigger.on_rl_frame(num_envs=num_envs):
#     # Randomize gravity every 20 frames
#     with dr.gate.on_interval(interval=20):
#         dr.physics_view.randomize_simulation_context(
#             operation="scaling",
#             gravity=rep.distribution.uniform((1, 1, 0.0), (1, 1, 2.0))
#         )
#
#     # Randomize object forces every 50 frames
#     with dr.gate.on_interval(interval=50):
#         dr.physics_view.randomize_rigid_prim_view(
#             view_name=object_view.name,
#             operation="direct",
#             force=rep.distribution.uniform((0, 0, 2.5), (0, 0, 5.0))
#         )
#
#     # Randomize robot state on environment reset
#     with dr.gate.on_env_reset():
#         dr.physics_view.randomize_articulation_view(
#             view_name=robot_view.name,
#             operation="additive",
#             joint_positions=rep.distribution.uniform((-0.5,)*num_dof, (0.5,)*num_dof)
#         )

# Start randomization orchestrator
# rep.orchestrator.run()

print("Domain randomization enabled")
```

**Success Criteria**: Scene parameters vary across resets, visual differences observable

---

## generate-dataset.py

**Purpose**: Generate synthetic sensor data with ground truth labels
**Prerequisites**: Isaac Sim with camera sensors configured
**Expected Output**: RGB, depth, segmentation images with annotations

```python
# Pseudocode template for synthetic data generation

# Import synthetic data modules
# from omni.syntheticdata import visualize
# from omni.kit.viewport.utility import get_active_viewport
# import omni.replicator.core as rep

# Get active camera and create render product
# viewport_api = get_active_viewport()
# active_cam = viewport_api.get_active_camera()
# resolution = viewport_api.get_texture_resolution()
# render_product = rep.create.render_product(active_cam, resolution)

# Attach annotators for different data types
# rgb_annotator = rep.AnnotatorRegistry.get_annotator("rgb")
# rgb_annotator.attach([render_product])
#
# depth_annotator = rep.AnnotatorRegistry.get_annotator("distance_to_image_plane")
# depth_annotator.attach([render_product])
#
# semantic_annotator = rep.AnnotatorRegistry.get_annotator("semantic_segmentation")
# semantic_annotator.attach([render_product])

# Run simulation to generate data
# for frame in range(num_frames):
#     world.step(render=True)
#
#     # Capture data
#     rgb_data = rgb_annotator.get_data()
#     depth_data = depth_annotator.get_data()
#     semantic_data = semantic_annotator.get_data()
#
#     # Save to disk
#     # save_image(rgb_data, f"rgb_{frame:04d}.png")
#     # save_depth(depth_data, f"depth_{frame:04d}.png")
#     # save_segmentation(semantic_data, f"seg_{frame:04d}.png")

print(f"Generated {num_frames} frames of synthetic data")
```

**Success Criteria**: Dataset files created with correct formats, ground truth labels accurate

---

## randomization-config.yaml

**Purpose**: Configuration file for domain randomization parameters
**Prerequisites**: None (configuration template)
**Expected Output**: YAML config for randomization ranges

```yaml
# Pseudocode template for randomization configuration

domain_randomization:
  physics:
    gravity:
      enabled: true
      range: [8.0, 12.0]  # m/s^2 (Earth gravity ±20%)

    object_mass:
      enabled: true
      range: [0.7, 1.3]  # Multiplier (±30%)

    friction:
      enabled: true
      range: [0.6, 1.4]  # Multiplier (±40%)

  visual:
    lighting:
      enabled: true
      intensity_range: [500, 2000]  # Lumens
      color_temp_range: [3000, 6500]  # Kelvin

    textures:
      enabled: true
      randomize_colors: true
      randomize_materials: true

  sensors:
    camera:
      noise_enabled: true
      gaussian_noise_std: 0.01
      dropout_probability: 0.001

    depth:
      noise_enabled: true
      gaussian_noise_std: 0.005

  actuators:
    delay_frames: [1, 3]  # Action delay in timesteps
    torque_variation: 0.15  # ±15%
```

**Success Criteria**: Configuration loads correctly, parameters applied to randomization
