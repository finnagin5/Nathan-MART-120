// game data
var lv = 1;

// box data
var boxes = [];
var datLen = 6;
var collBuffer = [];
var c = [];
var indices = [];

// rotation matrix values
var sinx = 0;
var cosx = 0;
var siny = 0;
var cosy = 0;
var fov = 200;
var n = 1; // near-plane clipping distance, in world-space coordinates

// camera pos and rotation
var camX = 0;
var camY = 0;
var camZ = 0;
var camRX = 0;
var camRY = 0;

// player speed
var xv = 0;
var yv = 0;
var zv = 0;

// player size and platform data
var psx = 20;
var psy = 100;
var psz = 20;
var air = 0; // player airtime
var hit = 0; // ground collision mask
var hitY = 0; // height of most recently collided platform
var hiti = 0; // index of most recently collided platform
var cpi = 0; // checkpoint index
var cpr = 0; // checkpoint rotation

// rotation output coords
var rot = [];

// sounds
var music;
var win;
var die;
var check;
var jump;

function preload() {
    music = new Audio("Vexento - Pixel Party.mp3");
    win = new Audio("win.mp3");
    die = new Audio("die.mp3");
    check = new Audio("checkpoint.mp3");
    jump = new Audio("jump.mp3");
}

// reset player only
function resetPlayer() {
    camX = boxes[cpi];
    camY = boxes[cpi + 1] + 150;
    camZ = boxes[cpi + 2];
    camRY = cpr;

    xv = 0;
    yv = 0;
    zv = 0;

    hit = 0;
    hitY = 0;
    hiti = 0;
}

// game setup
function resetGame() {
    // reset arrays
    boxes = [];
    indices = [];
    collBuffer = [];
    c = [];
    rot = [];
    cpi = 0;
    cpr = 0;
    camRX = 0;

    // generate level
    addBox(0, -200, 0, 750, 200, 0);
    level(lv * 4);

    // init player
    resetPlayer();
}

// screen and level setup
function setup() {
    createCanvas(800, 600);
    angleMode(DEGREES);
    strokeWeight(0);

    resetGame();
}

function keyPressed() {
    music.play();
    music.loop = true;
}

// level generation
function level(len) {
    var dir = 0;
    var x = 0;
    var y = 0;
    var z = 0;
    var dc = 0;
    var rng = 0;
    var lx = 0;
    var ly = 0;
    var lz = 0;

    for (var i = 0; i < len; i++) {
        // every few platforms, change general travel direction
        dc++;
        if (dc == 6) {
            dir += floor(random() * 2) * 2 + 1;
            if (dir > 3) {
                dir -= 4;
            }
            dc = 0;
        }

        // set last coordinates
        lx = x;
        ly = y;
        lz = z;

        // move in direction dir, with jitter
        if (dir == 0) {
            z += 1300;
            x += floor(random() * 2601) - 1300;
            y += (floor(random() * 5) * 120) - 240;
        }
        else if (dir == 1) {
            x += 1300;
            z += floor(random() * 2601) - 1300;
            y += (floor(random() * 5) * 120) - 240;
        }
        else if (dir == 2) {
            z -= 1300;
            x += floor(random() * 2601) - 1300;
            y += (floor(random() * 5) * 120) - 240;
        }
        else if (dir == 3) {
            x -= 1300;
            z += floor(random() * 2601) - 1300;
            y += (floor(random() * 5) * 120) - 240;
        }

        if (i + 1 == len) {
            addBox(x, y, z, floor(random() * 500) + 500, 200, 3); // place goal
        }
        else {
            rng = floor(random() * 100);
            if (rng < 70 || (i % 10 == 0 && lv > 3 && i > 5)) {
                if (i % 10 == 0 && lv > 3 && i > 5) {
                    addBox(x, y, z, floor(random() * 500) + 500, 200, 4);
                }
                else {
                    addBox(x, y, z, floor(random() * 500) + 500, 200, 0);
                }
            }
            else if (rng < 80) {
                addBox(x, y, z, floor(random() * 500) + 500, 200, 1);
                y += 1200;
            }
            else if (rng < 95 || lv < 5) {
                y = ly;
                addBox((x + lx) / 2, y + 300, (z + lz) / 2, floor(random() * 250) + 100, 600, 2);
                addBox(x, y, z, floor(random() * 500) + 500, 200, 0);
            }
            else {
                addBox(x, y, z, floor(random() * 500) + 500, 200, 6);
                x += (floor(random() * 2) - .5) * (floor(random() * 3000) + 2000);
                y += 2400;
                z += (floor(random() * 2) - .5) * (floor(random() * 3000) + 2000);
            }
        }
    }

    // city buildings
    for (var i = 0; i < 40; i++) {
        addBox(floor(random() * 80000) - 40000, -1000000, floor(random() * 80000) - 40000, 3000, floor(random() * 10000) + 1980000, 5);
    }
    for (var i = 0; i < 10; i++) {
        y = floor(random() * 10000) - 1500000
        x = floor(random() * 2);
        if (x == 0) {
            addBox(floor(random() * 2) * 80000 - 40000, y, floor(random() * 80000) - 40000, 6000, 3000000, 5);
        }
        else {
            addBox(floor(random() * 80000) - 40000, y, floor(random() * 2) * 80000 - 40000, 6000, 3000000, 5);
        }
    }
}

// game loop
function draw() {
    // draw skybox
    background(4, 63, 119);

    // initialize camera rotation trig
    getSines();

    // player + camera controls
    // move speed, ground friction, gravity friction, look speed, gravity, jump power
    player(4, .8, .99, 2, 1, 35);

    // full level rendering loop
    drawBoxes();

    // screen info
    fill(255, 255, 255, 64);
    textSize(20);
    textAlign(LEFT, TOP);

    text("Level " + lv, 10, 10);
    text(lv * 5 + " platforms, " + floor((lv - 2) / 2) * (lv > 3) + " checkpoints", 10, 40);
}

// add box object
function addBox(x, y, z, sw, sy, type) {
    indices.push(boxes.length);
    boxes.push(x);
    boxes.push(y);
    boxes.push(z);
    boxes.push(sw / 2);
    boxes.push(sy / 2);
    boxes.push(type);
}

// player physics and controls
function player(sm, sdxz, sdy, sl, g, jv) {
    // motion affectors
    xv *= sdxz;
    yv *= sdy;
    zv *= sdxz;
    yv -= g;
    air++; // time spent in air (reset to 0 after any ground collision)

    // movement
    if (keyIsDown(68)) {
        xv += sm * cosy;
        zv -= sm * siny;
    }
    else if (keyIsDown(65)) {
        xv -= sm * cosy;
        zv += sm * siny;
    }
    if (keyIsDown(87)) {
        xv += sm * siny;
        zv += sm * cosy;
    }
    else if (keyIsDown(83)) {
        xv -= sm * siny;
        zv -= sm * cosy;
    }

    // camera looking
    if (keyIsDown(39)) {
        camRY += sl;
    }
    else if (keyIsDown(37)) {
        camRY -= sl;
    }
    if (keyIsDown(40)) {
        camRX += sl;
    }
    else if (keyIsDown(38)) {
        camRX -= sl;
    }
    if (camRX > 90) {
        camRX = 90;
    }
    if (camRX < -90) {
        camRX = -90;
    }

    // jumping
    if ((keyIsDown(32) && air < 8) || hit == 1 || hit == 6) {
        yv = jv * (1 + (hit == 1) + (3 * (hit == 6)));
        air = 10;
        if (hit == 1 || hit == 6) {
            jump.currentTime = 0;
            jump.play();
        }
    }

    // move and collide
    hit = 0;
    collBuffer = [];
    getCollisions(camX + xv, camY + yv, camZ + zv, psx / 2, psy / 2, psz / 2); // establish buffer so the collisions are only searched once per frame vs thrice
    move(xv, 0, 0); // collide on x axis
    move(0, yv, 0); // collide on y axis
    move(0, 0, zv); // collide on z axis

    if (hit == 2 || camY < hitY - 2000) {
        resetPlayer();
        die.currentTime = 0;
        die.play();
    }
    else if (hit == 3) {
        lv++;
        win.play();
        resetGame();
    }
    else if (hit == 4) {
        if (cpi != hiti) {
            check.play();
        }
        cpi = hiti;
        cpr = camRY;
    }
}

// find collision buffer
function getCollisions(x, y, z, sx, sy, sz) {
    // loop over every boxes
    for (var i = 0; i < boxes.length; i += datLen) {
        // use AABB intersections for collision buffer detection.
        // collision buffer will be used right afterwards for better-optimized per-axis collisions
        if (coll(x, y, z, sx, sy, sz, boxes[i], boxes[i + 1], boxes[i + 2], boxes[i + 3], boxes[i + 4], boxes[i + 3])) {
            collBuffer.push(i);
        }
    }
}

// move and collide on custom axes (one at a time works best)
function move(cxv, cyv, czv) {
    camX += cxv;
    camY += cyv;
    camZ += czv;
    for (var i = 0; i < collBuffer.length; i++) {
        var c = collBuffer[i];
        // check if this axis is still colliding
        if (coll(camX, camY, camZ, psx / 2, psy / 2, psz / 2, boxes[c], boxes[c + 1], boxes[c + 2], boxes[c + 3], boxes[c + 4], boxes[c + 3])) {
            // set collision mask to box type
            // 0 = generic, 1 = trampoline, 2 = hazard, 3 = goal
            hit = boxes[c + 5];
            hitY = camY;
            hiti = c;

            // x collision
            if (cxv > 0) {
                camX = boxes[c] - (boxes[c + 3] + (psx / 2));
                xv = 0;
            }
            else if (cxv < 0) {
                camX = boxes[c] + (boxes[c + 3] + (psx / 2));
                xv = 0;
            }

            // y collision
            if (cyv > 0) {
                camY = boxes[c + 1] - (boxes[c + 4] + (psy / 2));
                yv = 0;
            }
            else if (cyv < 0) {
                camY = boxes[c + 1] + (boxes[c + 4] + (psy / 2));
                yv = 0;
                air = 0;
            }

            // z collision
            if (czv > 0) {
                camZ = boxes[c + 2] - (boxes[c + 3] + (psz / 2));
                zv = 0;
            }
            else if (czv < 0) {
                camZ = boxes[c + 2] + (boxes[c + 3] + (psz / 2));
                zv = 0;
            }
        }
    }
}

// check for overlap between 2 AABBs
function coll(x1, y1, z1, sx1, sy1, sz1, x2, y2, z2, sx2, sy2, sz2) {
    return ((x1 - sx1 < x2 + sx2 && x1 + sx1 > x2 - sx2) && (y1 - sy1 < y2 + sy2 && y1 + sy1 > y2 - sy2) && (z1 - sz1 < z2 + sz2 && z1 + sz1 > z2 - sz2))
}

// precompute trig values for 3D rotation matrix
function getSines() {
    sinx = sin(camRX);
    cosx = cos(camRX);
    siny = sin(camRY);
    cosy = cos(camRY);
}

// 3D rotation matrix (credit to @iaobardar, @tsf70, and @finnagin5 (me) on Scratch for this code)
function rot3D(px, py, pz) {
    var zh = (siny * (px - camX)) + (cosy * (pz - camZ));
    var z = ((sinx * (py + (camY + 20))) + (cosx * zh));
    var x = ((cosy * (px - camX)) - (siny * (pz - camZ)));
    var y = ((cosx * (py + (camY + 20))) - (sinx * zh));

    rot.push(x);
    rot.push(y);
    rot.push(z);
}

// test function for 3D movement and allat crap
function drawTest() {
    strokeWeight(10);
    stroke(0);
    fill(0);

    line3D(100, -100, 100, 100, 100, 100);
    line3D(100, -100, -100, 100, 100, -100);
    line3D(-100, -100, -100, -100, 100, -100);
    line3D(-100, -100, 100, -100, 100, 100);
}

// render boxes
var fog = 0;
function drawBoxes() {
    // distance sorting
    for (var i = 1; i < indices.length; i++) {
        var z = indices[i];
        var depth = getDepth(z);
        var t = i - 1;

        while (t >= 0 && getDepth(indices[t]) < depth) {
            indices[t + 1] = indices[t];
            t--;
        }

        indices[t + 1] = z;
    }

    // render all boxes in sorted order
    for (var i = 0; i < indices.length; i++) {
        corners(indices[i]);

        var t = boxes[indices[i] + 5];
        fog = getDepth(indices[i]) - (boxes[indices[i] + 1] - (camY + 20)) * (boxes[indices[i] + 1] - (camY + 20));
        fog /= 200000000;

        cval(t, 1);
        triBetweenVerts(0, 1, 5);
        triBetweenVerts(0, 5, 4);
        cval(t, .5);
        triBetweenVerts(3, 2, 6);
        triBetweenVerts(3, 6, 7);
        cval(t, .875);
        triBetweenVerts(0, 2, 1);
        triBetweenVerts(2, 3, 1);
        cval(t, .875);
        triBetweenVerts(6, 4, 5);
        triBetweenVerts(7, 6, 5);
        cval(t, .75);
        triBetweenVerts(0, 4, 2);
        triBetweenVerts(4, 6, 2);
        cval(t, .75);
        triBetweenVerts(1, 3, 5);
        triBetweenVerts(7, 5, 3);
    }
}

// get distance of a box from the camera
function getDepth(i) {
    return sqDist(boxes[i] - camX, boxes[i + 1] - (camY + 20), boxes[i + 2] - camZ);
}

// simple squared dist calculator
function sqDist(x, y, z) {
    return (x * x) + (y * y) + (z * z);
}

// fill with color and brightness based on type
function cval(t, v) {
    if (t == 0) {
        fill(255 * v);
    }
    else if (t == 1) {
        fill(255 * v, 128 * v, 0);
    }
    else if (t == 2) {
        fill(255 * v, 0, 0);
    }
    else if (t == 3) {
        fill(0, 255 * v, 0);
    }
    else if (t == 4) {
        fill(255 * v, 255 * v, 0);
    }
    else if (t == 5) {
        v *= 1.05;
        v = (v + fog) / (1 + fog);
        fill(4 * v, 63 * v, 119 * v);
    }
    else if (t == 6) {
        fill(128 * v, 64 * v, 255 * v);
    }
}

// draw a line in 3D space
function line3D(x1, y1, z1, x2, y2, z2) {
    rot = [];
    rot3D(x1, y1, z1);
    rot3D(x2, y2, z2);
    line(rot[0] * rot[2] + 400, rot[1] * rot[2] + 300, rot[3] * rot[5] + 400, rot[4] * rot[5] + 300);
}

// another freaking triangle rendering abstraction layer
function triBetweenVerts(x, y, z) {
    tri3D(c[x][0], c[x][1], c[x][2], c[y][0], c[y][1], c[y][2], c[z][0], c[z][1], c[z][2]);
}

// draw a tri in 3D space
function tri3D(x1, y1, z1, x2, y2, z2, x3, y3, z3) {
    rot = [];
    rot3D(x1, y1, z1);
    rot3D(x2, y2, z2);
    rot3D(x3, y3, z3);

    zClip(rot[0], rot[1], rot[2], rot[3], rot[4], rot[5], rot[6], rot[7], rot[8]);
}

// near-plane clipping (credit to @HowToMakeAUsername on Scratch for this code, lightly edited for p5.js)
function zClip(x1, y1, z1, x2, y2, z2, x3, y3, z3) {
    var t1 = 0;
    var t2 = 0;

    var za = z1 > n;
    var zb = z2 > n;
    var zc = z3 > n;

    var nc = fov / n;
    var z1c = fov / z1;
    var z2c = fov / z2;
    var z3c = fov / z3;

    if ((za + zb + zc) > 1) {
        if (za == zb) {
            if (zc) {
                triCullBackface(
                    x1 * z1c,
                    y1 * z1c,
                    x2 * z2c,
                    y2 * z2c,
                    x3 * z3c,
                    y3 * z3c
                );
            }
            else {
                t1 = (n - z2) / (z3 - z2);
                t2 = (n - z1) / (z3 - z1);
                triCullBackface(
                    (x2 + (t1 * (x3 - x2))) * nc,
                    (y2 + (t1 * (y3 - y2))) * nc,
                    (x1 + (t2 * (x3 - x1))) * nc,
                    (y1 + (t2 * (y3 - y1))) * nc,
                    x1 * z1c,
                    y1 * z1c
                );
                triCullBackface(
                    (x2 + (t1 * (x3 - x2))) * nc,
                    (y2 + (t1 * (y3 - y2))) * nc,
                    x1 * z1c,
                    y1 * z1c,
                    x2 * z2c,
                    y2 * z2c
                );
            }
        }
        else {
            t1 = (n - z1) / (z2 - z1);
            if (za) {
                t2 = (n - z3) / (z2 - z3);
                triCullBackface(
                    (x1 + (t1 * (x2 - x1))) * nc,
                    (y1 + (t1 * (y2 - y1))) * nc,
                    (x3 + (t2 * (x2 - x3))) * nc,
                    (y3 + (t2 * (y2 - y3))) * nc,
                    x3 * z3c,
                    y3 * z3c
                );
                triCullBackface(
                    (x1 + (t1 * (x2 - x1))) * nc,
                    (y1 + (t1 * (y2 - y1))) * nc,
                    x3 * z3c,
                    y3 * z3c,
                    x1 * z1c,
                    y1 * z1c
                );
            }
            else {
                t2 = (n - z3) / (z1 - z3);
                triCullBackface(
                    (x3 + (t2 * (x1 - x3))) * nc,
                    (y3 + (t2 * (y1 - y3))) * nc,
                    (x1 + (t1 * (x2 - x1))) * nc,
                    (y1 + (t1 * (y2 - y1))) * nc,
                    x2 * z2c,
                    y2 * z2c
                );
                triCullBackface(
                    (x3 + (t2 * (x1 - x3))) * nc,
                    (y3 + (t2 * (y1 - y3))) * nc,
                    x2 * z2c,
                    y2 * z2c,
                    x3 * z3c,
                    y3 * z3c
                );
            }
        }
    }
    else if (za == zb) {
        if (zc) {
            t1 = (n - z2) / (z3 - z2);
            t2 = (n - z1) / (z3 - z1);
            triCullBackface(
                (x1 + (t2 * (x3 - x1))) * nc,
                (y1 + (t2 * (y3 - y1))) * nc,
                (x2 + (t1 * (x3 - x2))) * nc,
                (y2 + (t1 * (y3 - y2))) * nc,
                x3 * z3c,
                y3 * z3c
            );
        }
    }
    else {
        t1 = (n - z1) / (z2 - z1);
        if (za) {
            t2 = (n - z1) / (z3 - z1);
            triCullBackface(
                (x1 + (t1 * (x2 - x1))) * nc,
                (y1 + (t1 * (y2 - y1))) * nc,
                (x1 + (t2 * (x3 - x1))) * nc,
                (y1 + (t2 * (y3 - y1))) * nc,
                x1 * z1c,
                y1 * z1c
            );
        }
        else {
            t2 = (n - z2) / (z3 - z2);
            triCullBackface(
                (x2 + (t2 * (x3 - x2))) * nc,
                (y2 + (t2 * (y3 - y2))) * nc,
                (x1 + (t1 * (x2 - x1))) * nc,
                (y1 + (t1 * (y2 - y1))) * nc,
                x2 * z2c,
                y2 * z2c
            );
        }
    }
}

// render triangle unless it's a backface (in other words, backface culling)
function triCullBackface(x1, y1, x2, y2, x3, y3) {
    if (((x2 - x1) * (y3 - y1)) - ((x3 - x1) * (y2 - y1)) > 0) {
        triangle(x1 + 400, y1 + 300, x2 + 400, y2 + 300, x3 + 400, y3 + 300);
    }
}

// get corner verts of box at i
function corners(i) {
    c = [];
    for (var x = 0; x < 2; x++) {
        for (var y = 0; y < 2; y++) {
            for (var z = 0; z < 2; z++) {
                c.push([boxes[i] + (((boxes[i + 3] * (x - .5))) * 2), -boxes[i + 1] + (((boxes[i + 4] * (y - .5))) * 2), boxes[i + 2] + (((boxes[i + 3] * (z - .5))) * 2)])
            }
        }
    }
}

// debug: log keys pressed
// function keyPressed() {
//     console.log(keyPressed, '', keyCode, siny, cosy);
// }