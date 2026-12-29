---
name: blender-guides
description: >
  Craft guides for Blender Python (bpy) work: animation and keyframes, scene composition and lighting,
  materials, rigging, level design, retopology, version differences in bpy. Use before writing or fixing
  any Blender script, 3D set, character, camera move or render in this project.
license: GPL-3.0-or-later
---

# Blender guides

Read only the guide that fits the task:

- [animation.md](animation.md): Keyframing from Python across Blender versions, easing, cycles, NLA, cameras, and checking motion with frame strips.
- [bpy.md](bpy.md): Version-proof scripting, API introspection, operator context, and the mistakes that break scripts on other people's machines.
- [level-design.md](level-design.md): Game levels in Blender - player metrics, blockout, modular kits, instancing, collisions, and export to game engines.
- [materials.md](materials.md): Node-based materials that survive version and language changes, applying Poly Haven textures, real-world tiling, and procedural looks.
- [retopology.md](retopology.md): Turning generated or scanned meshes into clean, lighter geometry - cleanup, remeshing, decimation, UVs and baking detail back.
- [rigging.md](rigging.md): Armatures from Python, Rigify for characters, skinning with automatic weights and how to fix it, and verifying deformation.
- [scene.md](scene.md): Building a believable scene - scale, grounding, composition, choosing between generated and library assets, lighting and camera.

The guides come unmodified from MCP for Blender 2.7.0 (Siddharth Ahuja, GPL-3.0-or-later, see LICENSE).
The MCP server itself is not installed: it drives an open Blender window on a computer. Here Blender runs
from Python scripts without a window, so tools named in the guides (`look`, `get_guide`, `generate_3d`,
`search_assets`, `render_cloud`…) do not exist. Render a small still instead of `look`, and read the
file instead of `get_guide`.
