# Nathan-MART120
## Overview
My final project for this semester is a 3D platformer game written in about 650 lines of p5.js code. I've programmed a full painter's algorithm 3D engine from the ground up, with some rendering code taken from my fellow users back on Scratch. This engine is built exclusively to render Axis Aligned Bounding Box objects (AABBs for short), and as such the platformer is fully built from colored and scaled boxes, with simple AABB collisions for player physics.
### Controls
- Move: WASD keys
- Jump: Spacebar
- Turn: Arrow keys

## Technical Details
Custom Engine: 3D Painter's Algorithm AABB renderer

Render Pipeline: 
1. Precompute rotation trigonometry
2. Depth sort boxes using squared distance from camera. Uses a frame-persistent Insertion Sort algorithm for speed and simplicity
3. Render AABB objects:
    - get box corner coordinates
    - tri-fill between faces:
        - calculate screen-space orthographic coordinates (credit to [@iaobardar](https://scratch.mit.edu/users/iaobardar/), [@tsf70](https://scratch.mit.edu/users/tsf70/), and me ([@finnagin5](https://scratch.mit.edu/users/finnagin5/)) on Scratch for the rotation matrix code)
        - apply near-plane clipping (credit to [@Howtomakeausername](https://scratch.mit.edu/users/howtomakeausername/) on Scratch for this algorithm)
        - apply perspective projection
        - render triangle(s) unless vertex order is counterclockwise (backface culling)

## Game Details
Game: 3D platformer involving a lot of jumping, running, and bouncing

Gameplay Pipeline:
1. Level initiation - generate level, reset player variables
2. Player controller:
    - Apply movement speed, gravity, drag, camera direction, and jump height based on player input
    - Find potential AABB collisions for this frame - create a collision buffer
    - Using the collision buffer for efficiency, on X, Y, and Z axes separately, apply velocity transforms and collide with level objects
        - If colliding with an object, retrieve its list index and object type
    - If the collided box was a goal, checkpoint, hazard, trampoline, or super trampoline, act accordingly (goal -> new level, checkpoint -> establish respawn point, hazard -> respawn, trampolines -> bounce player)
3. When the goal object is reached, generate a new level with 5 more platforms

## Credits
- Code: all by me except the previously mentioned Scratch users. Used Microsoft Copilot for some debugging.
- SFX: made by me in FL Studio.
- Music: "Pixel Party" by Vexento - [Available on YouTube](https://www.youtube.com/watch?v=xSaLtRksFlM)
- Time spent: LIKE 15 HOURS. I think this meets the requirements, right? (lol)