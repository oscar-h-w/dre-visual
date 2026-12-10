// Only the front faces of planes take light
// Economist red
let backgroundColor = [20, 50, 120];
let wallColor = [155, 155, 155];
let wallSpecular = [100, 100, 100];
let pointIntensity = 0.3;
let ambientLightIntensity = 0.4;
let roomWidth = 300;
let roomDepth = 300;
let roomHeight = 100;

function setup() {
    createCanvas(windowWidth, windowHeight, WEBGL);
}

function draw() {
    background(backgroundColor);
    orbitControl();
    fill(wallColor);
    specularMaterial(wallSpecular);
    noStroke();
    // room light
    pointLight(
        255 * pointIntensity,
        255 * pointIntensity,
        255 * pointIntensity,
        0,
        -roomHeight / 2,
        -roomDepth / 2,
    );
    // mirror image of room light
    pointLight(
        255 * pointIntensity,
        255 * pointIntensity,
        255 * pointIntensity,
        0,
        -roomHeight / 2,
        roomDepth / 2,
    );
    ambientLight(255 * ambientLightIntensity);
    // mirror mask
    // x-axis divider thirds
    for (let i = -1; i < 2; i += 2) {
        push();
        translate((i * (roomWidth - 0.1)) / 3, 0, 0);
        box(roomWidth / 3, roomHeight, 1);
        pop();
    }
    // floor
    push();
    translate(0, roomHeight / 2, 0);
    rotateX(HALF_PI);
    plane(roomWidth, 2 * roomDepth);
    pop();
    push();
    // side walls
    for (let i = -1; i < 2; i += 2) {
        push();
        translate((i * roomWidth) / 2, 0, 0);
        // Rotate the plane so its front face faces the light
        rotateY(HALF_PI + PI * Math.max(i, 0));
        plane(roomDepth * 2, roomHeight);
        pop();
    }
    // front/back walls
    for (let i = -1; i < 2; i += 2) {
        push();
        translate(0, 0, i * roomDepth);
        // Rotate the plane so its front face faces the light
        rotateY(PI * Math.max(0, i));
        plane(roomWidth, roomHeight);
        pop();
    }
    pop();
    push();
    // Top mask

    translate(0, -roomHeight / 2, -roomDepth / 2);
    rotateX(HALF_PI);
    emissiveMaterial(backgroundColor);
    specularMaterial(0, 0, 0);
    ambientMaterial(0, 0, 0);
    noStroke();
    plane(roomWidth, roomDepth);
    pop();
}

function windowResized() {
    resizeCanvas(windowWidth, windowHeight);
}
