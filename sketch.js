// Only the front faces of planes take light
// Economist red
let backgroundColor = [150, 150, 150];
let wallColor = [155, 155, 155];
let wallSpecular = [10, 10, 10];
let mirrorFilterColor = [255, 255, 255, 100]
let pointIntensity = 0.3;
let ambientLightIntensity = 0.9;
let directionalLightIntensity = 0;
let roomWidth = 300;
let roomDepth = 500;
let roomHeight = 150;
let gapX = 125;
let gapY = 125
let noiseTexture;
async function setup() {
    noiseTexture = await loadImage("assets/image.png")
    createCanvas(windowWidth, windowHeight, WEBGL);
}

function draw() {
    background(backgroundColor);
    debugMode()
    orbitControl(0.5, 0.5, 0.5);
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
    directionalLight(255 * directionalLightIntensity, 255 * directionalLightIntensity, 255 * directionalLightIntensity, 0, -1, 0.1)
    // mirror mask
    // horizontal dividers
    for (let i = -1; i < 2; i += 2) {
        push();
        translate((i * (roomWidth + gapX)) / 4, 0, 0);
        box((roomWidth - gapX) / 2, roomHeight, 1);
        pop();
    }
    // vertical dividers
    for (let i = -1; i < 2; i += 2) {
        push();
        translate(0, (i * (roomHeight + gapY)) / 4, 0);
        box(roomWidth, (roomHeight - gapY) / 2, 1);
        pop();
    }
    // floor
    push();
    translate(0, roomHeight / 2, 0);
    rotateX(HALF_PI);
    plane(roomWidth, 2 * roomDepth);
    pop();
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
    // Mirror filter pane
    push()
    tint(mirrorFilterColor)
    texture(noiseTexture);
    plane(roomWidth, roomHeight)
    pop()
    // Top mask
    push();
    translate(0, -roomHeight / 2, -roomDepth / 2);
    rotateX(HALF_PI);
    fill(backgroundColor)
    noLights();
    plane(roomWidth, roomDepth);
    pop();
    // side masks
    push();
    fill(backgroundColor)
    noLights();
    for (let i = -1; i < 2; i += 2) {
        push()
        translate(i * (roomWidth / 2 + 0.1), 0, -roomDepth / 2);
        rotateY(HALF_PI + PI * Math.max(0, i))
        plane(roomDepth, roomHeight)
        pop()
    }
    pop()
    // filter(BLUR, 0)
    drawServer()
}

function drawServer() {
    let depth = 100;
    let cornerRadius = 10;
    let boxWidth = 60;
    // let boxHeight = 20
    fill('black')
    specularMaterial(40, 40, 40)
    // center box
    box(boxWidth, boxWidth, depth)
    for (let i = -1; i < 2; i += 2) {
        for (let j = -1; j < 2; j += 2) {
            // cylinder for corner
            push()
            translate(i * boxWidth / 2, j * boxWidth / 2, 0)
            rotateX(HALF_PI)
            cylinder(cornerRadius, depth)
            pop()
            // box face
            push()
            if (i > 0) {
                translate(0, j * boxWidth / 2, 0)
            } else {
                translate(j * (boxWidth/2 - cornerRadius), 0, 0)
            }
            box(boxWidth, boxWidth, depth)
            pop()
        }
    }
}

function windowResized() {
    resizeCanvas(windowWidth, windowHeight);
}
