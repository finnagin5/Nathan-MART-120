# Nathan-MART120
## Overview
My final project for this semester is a 3D platformer game written in about 650 lines of p5.js code. I've programmed a full painter's algorithm 3D engine from the ground up, with some rendering code taken from my fellow users back on Scratch. This engine is built exclusively to render Axis Aligned Bounding Box objects (AABBs for short), and as such the platformer is fully built from colored and scaled boxes, with simple AABB collisions for player physics.

## Technical Details
Custom Engine: 3D Painter's Algorithm AABB renderer

Render Pipeline: 
1. Precompute rotation trigonometry
2. Depth sort boxes using squared distance. Uses a frame-persistent Insertion Sort algorithm
3. Render AABB objects:
    - get box corner coordinates
    - tri-fill between faces:
        - calculate screen-space orthographic coordinates(credit to [@iaobardar](https://scratch.mit.edu/users/iaobardar/), [@tsf70](https://scratch.mit.edu/users/tsf70/), and me ([@finnagin5](https://scratch.mit.edu/users/finnagin5/)) on Scratch)
        - apply near-plane clipping (credit to [@Howtomakeausername](https://scratch.mit.edu/users/howtomakeausername/) on Scratch)
        - apply perspective projection
        - render triangle(s) unless vertex order is counterclockwise (backface culling)

Game: 3D platformer involving a lot of jumping, running, and bouncing

Gameplay Pipeline:
1. Level initiation - generate level, reset player variables
2. Player controller:
    - Apply movement speed, gravity, drag, camera direction, and jump height based on player input
    - Find potential AABB collisions for this frame - create a collision buffer
    - Using collision buffer for very few checks, collide on X, Y, and Z axes separately
        - If colliding with an object, retrieve its object-list index and box type
    - If the collided box was a goal, checkpoint, hazard, trampoline, or super trampoline, react accordingly
3. When the goal object is reached, generate a new level with 5 more platforms