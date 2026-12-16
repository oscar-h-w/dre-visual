let words = [
    "AI",
    "Artificial intelligence",
    "game-changing",
    "ChatGPT",
    "innovation",
    "applications",
    "negative",
    "dystopian",
    "more",
    "existing",
    "reality",
    "surveil",
    "Internet ",
    "surveillance state",
    "algorithms",
    "censor",
    "inequality",
    "higher incomes",
    "encourage ",
    "children",
    "boost",
    "trick",
    "hurt",
    "elections",
    "scams",
    "CVEs",
    "third quarter of 2026",
    "exploited",
    "fear",
    "doubt",
    "division",
    "kill",
    "lunacy",
    "polarization",
    "challenging",
    "r/AmITheAsshole",
    "society",
    "oppress",
    "divorced from reality",
    "amplify",
    "multiply",
    "China",
    "United States",
    "p(doom)",
];
let scrollingTexts = [];
// Only the front faces of planes take light
// ignore the pollution
let backgroundColor = Array(3).fill(70);
let wallColor = [155, 155, 155];
let wallSpecular = [10, 10, 10];
let mirrorFilterColor1 = [255, 255, 255, 75];
let mirrorFilterColor2 = [100, 100, 100, 240];
let serverSpecular = [50, 50, 50];
let serverColor = [30, 30, 30, 255];
let translucentPersonColor = [30, 30, 30, 150];
let pointIntensity = 0.3;
let ambientLightIntensity = 0.9;
let directionalLightIntensity = 0.9;
let directionalLightDirection = [0.5, -1, 0];
let roomWidth = 300;
let roomDepth = 400;
let roomHeight = 150;
let gapX = 200;
let gapY = 125;
let serverDepth = 70;
let serverCornerRadius = 10;
let serverBoxWidth = 50;
let serverBoxHeight = 20;
let personDepth = 100;
let antiClippingOffset = 0.1;
let fovY = 70;
let zNear = 5;
let zFar = 5000;
let serverModel;
let assets = {
    noiseTexture: null,
    chair: { model: null, box: null },
    font: null,
};
let transitionStart = 800;
let transitionEnd = 815;
let glitchT = 0;
// cspell:ignore lerp

async function setup() {
    assets.noiseTexture = await loadImage("/assets/image.png");
    assets.font = await loadFont("/assets/Roboto-Black.ttf");
    assets.chair.model = await loadModel("/assets/office-chair.obj");
    createCanvas(windowWidth, windowHeight, WEBGL);
    serverModel = buildGeometry(drawServer);
    assets.chair.box = assets.chair.model.calculateBoundingBox();
    perspective(radians(fovY), width / height, zNear, zFar);
}

function draw() {
    background(backgroundColor);
    translate(0, 0, -roomDepth / 2);
    // debugMode();
    orbitControl();
    drawRoom();
    let glitchNoise =
        millis() > transitionEnd &&
        noise(millis() * 0.003) < 0.2 + random() * 0.1;
    if (glitchNoise) glitchT = 1;
    if (glitchT > 0) {
        scale(1, 1, -1);
    }
    glitchT -= 1;
    // draw a rack of servers
    for (let i = 1; i >= -1; i -= 2) {
        push();
        scale(1, 1, i);
        drawMirroredRoomContents();
        // one chair tipped with rows of people
        if (millis() >= transitionStart) {
            if (i > 0) {
                drawUprightChair();
                push();
                translate(0, 0, personDepth);
                drawPerson();
                pop();
            } else {
                drawTippedChair();
                push();
                translate(0, 0, personDepth);
                push();
                for (let i = 0; i < 12; i++) {
                    for (let j = -2; j <= 2; j++) {
                        if (i === 0 && j === 0) continue;
                        push();
                        translate(
                            j * 50,
                            /*-10*cos(millis()*0.001+0.5*i)*/ 0,
                            0,
                        );
                        drawPerson(0, translucentPersonColor);
                        pop();
                    }
                    translate(0, 0, 30);
                }
                pop();
                drawPerson(0, [255, 0, 0, 200]);
            }
        }
        pop();
    }
    // draw clear pane last so that objects will be visible through it
    drawMirrorPane();
    if (glitchT > 0) filter(BLUR, 1);
}

function drawMirroredRoomContents() {
    // servers
    push();
    translate(
        0,
        (roomHeight -
            serverBoxHeight -
            2 * serverCornerRadius -
            antiClippingOffset) /
            2,
        roomDepth - serverDepth / 2 - antiClippingOffset,
    );
    for (let i = -1.5; i <= 0; i += 1) {
        for (let j = 0; j < 3; j++) {
            push();
            translate(
                i * (serverBoxWidth + 2 * serverCornerRadius),
                -(serverBoxHeight + 2 * serverCornerRadius) * j,
                0,
            );
            model(serverModel);
            let pattern = [0, 0, 0];
            for (let k = 0; k < 3; k++) {
                let noiseValue = noise(
                    100 * i * j,
                    10 * k,
                    round(millis() * 0.003) * 0.05,
                );
                let finalValue =
                    noiseValue < 0.4 ? 0 : noiseValue > 0.7 ? 2 : 1;
                pattern[k] = finalValue;
            }
            drawServerLights(pattern);
            pop();
        }
    }
    pop();
    let armWave = 0;
    // the wave is 5000 ms of hardcoded quartic
    if (millis() < 5000) {
        // mess.
        let milAdjusted = millis() / 1000;
        armWave +=
            2 *
            (0.0101852 * milAdjusted ** 3 -
                0.0996032 * milAdjusted ** 2 +
                0.24418 * milAdjusted -
                0.005);
    }
    if (millis() < transitionStart) {
        drawUprightChair();
        push();
        translate(0, 0, personDepth);
        drawPerson(armWave);
        pop();
    } else {
        if (scrollingTexts.length < 7 && random() / frameRate() > 0.003) {
            let scrollingText = new ScrollingText();
        }
        let toRemove = [];
        for (let i = 0; i < scrollingTexts.length; i++) {
            let item = scrollingTexts[i];
            if (Math.abs(item.x) > roomWidth / 2 + item.width / 2)
                toRemove.push(item);
            push();
            item.advance();
            translate(item.x, item.y, item.z);
            item.drawModel();
            pop();
        }
        scrollingTexts = scrollingTexts.filter(
            (element) => !toRemove.includes(element),
        );
    }
}

function drawUprightChair() {
    push();
    fill(serverColor);
    specularMaterial(serverSpecular);
    translate(roomWidth / 3, roomHeight / 2, roomDepth - 30);
    rotateZ(PI);
    rotateY(-1);
    scale(100);
    model(assets.chair.model);
    pop();
}
function drawTippedChair() {
    push();
    fill(serverColor);
    specularMaterial(serverSpecular);
    translate(roomWidth / 2 - 80, roomHeight / 2 - 26, roomDepth - 100);
    rotateY(-2.2);
    rotateX(HALF_PI);
    scale(100);
    model(assets.chair.model);
    pop();
}

function drawPerson(armAngle = 0, fillColor = serverColor) {
    push();
    fill(fillColor);
    translate(0, roomHeight / 2 - 55, 0);
    specularMaterial(serverSpecular);
    // body
    box(5, 30, 5);
    // head
    push();
    translate(0, -20, 0);
    rotateX(HALF_PI);
    sphere(10);
    pop();
    // legs
    for (let i = -1; i <= 1; i += 2) {
        push();
        scale(i, 1, 1);
        let angle = 0.3;
        let length = 40;
        translate(
            (-length * Math.sin(angle)) / 2,
            15 + (length * Math.cos(angle)) / 2 - 1,
            i * antiClippingOffset,
        );
        rotateZ(angle);
        box(5, length, 5);
        pop();
    }
    // arms
    for (let i = -1; i <= 1; i += 2) {
        push();
        scale(i, 1, 1);
        let angle = armAngle + 0.8;
        let length = 30;
        translate(
            (-length * Math.sin(angle)) / 2,
            (length * Math.cos(angle)) / 2 - 4,
            antiClippingOffset,
        );
        rotateZ(angle);
        box(5, length, 5);
        pop();
    }
    pop();
}

function drawServer() {
    push();
    fill(serverColor);
    specularMaterial(serverSpecular);
    // center box
    box(serverBoxWidth, serverBoxHeight, serverDepth);
    for (let i = -1; i < 2; i += 2) {
        for (let j = -1; j < 2; j += 2) {
            // cylinder for corner
            push();
            translate((i * serverBoxWidth) / 2, (j * serverBoxHeight) / 2, 0);
            rotateX(HALF_PI);
            cylinder(serverCornerRadius, serverDepth);
            pop();
            // box faces
            push();
            if (i > 0) {
                translate(0, j * serverCornerRadius, 0);
                box(serverBoxWidth, serverBoxHeight, serverDepth);
            } else {
                translate(j * serverCornerRadius, 0, 0);
                box(serverBoxWidth, serverBoxHeight, serverDepth);
            }
            pop();
        }
    }
    // knob
    push();
    fill(backgroundColor);
    translate(serverBoxWidth / 2, 0, -serverDepth / 2 - 1);
    rotateX(HALF_PI);
    cylinder(5, 5);
    pop();
    pop();
}

function drawServerLights(pattern = [1, 1, 1]) {
    // each server has 4 lights
    push();
    specularMaterial(0, 0, 0);
    fill("black");
    translate(0, 0, -serverDepth / 2);
    for (let i = 0; i < 3; i++) {
        push();
        if (pattern[i] == 2) {
            emissiveMaterial(0, 0, 255);
        } else if (pattern[i] == 1) {
            emissiveMaterial(0, 255, 0);
        } else {
            emissiveMaterial(255, 0, 0);
        }
        offset = (i - 1.5) / 1.5;
        translate((offset * serverBoxWidth) / 2, 0, 0);
        sphere(2);
        pop();
    }
    pop();
}

function drawRoom() {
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
    directionalLight(
        [
            255 * directionalLightIntensity,
            255 * directionalLightIntensity,
            255 * directionalLightIntensity,
        ],
        ...directionalLightDirection,
    );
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
    // Top mask
    push();
    translate(0, -roomHeight / 2, -roomDepth / 2);
    rotateX(HALF_PI);
    fill(backgroundColor);
    noLights();
    plane(roomWidth, roomDepth);
    pop();
    // side masks
    push();
    fill(backgroundColor);
    noLights();
    for (let i = -1; i < 2; i += 2) {
        push();
        translate(i * (roomWidth / 2 + antiClippingOffset), 0, -roomDepth / 2);
        rotateY(HALF_PI + PI * Math.max(0, i));
        plane(roomDepth, roomHeight);
        pop();
    }
    pop();
}

function drawMirrorPane() {
    // Mirror filter pane
    push();
    // let adjustedMillis = millis() / 1000 - 3;
    // let currentColor = lerpArrays(
    //     mirrorFilterColor1,
    //     mirrorFilterColor2,
    //     Math.min(Math.max(adjustedMillis, 0), 1),
    // );
    currentColor =
        millis() > transitionStart && millis() < transitionEnd
            ? mirrorFilterColor2
            : mirrorFilterColor1;
    tint(currentColor);
    if (millis() > transitionStart && millis() < transitionEnd) filter(GRAY);
    texture(assets.noiseTexture);
    plane(roomWidth, roomHeight);
    pop();
}

// a and b must have same length
function lerpArrays(a, b, amt) {
    let returnArray = [];
    for (let i = 0; i < Math.min(a.length, b.length); i++) {
        returnArray[i] = lerp(a[i], b[i], amt);
    }
    return returnArray;
}

function windowResized() {
    resizeCanvas(windowWidth, windowHeight);
    perspective(radians(fovY), width / height, zNear, zFar);
}

class ScrollingText {
    constructor() {
        this.word = random(words);
        this.model = assets.font.textToModel(this.word, 0, 0, {
            sampleFactor: 2,
        });
        this.width = this.model.calculateBoundingBox().size.x;
        this.dir = random([-1, 1]);
        this.y = 0.9 * (random() - 0.5) * roomHeight;
        this.z = random() * roomDepth;
        // TODO
        this.x = (this.dir * (roomWidth + this.width)) / 2;
        this.vx = -30 * this.dir;
        scrollingTexts.push(this);
    }
    drawModel() {
        push();
        translate(-this.width / 2, 0, 0);
        fill(translucentPersonColor);
        // specularMaterial(serverSpecular)
        model(this.model);
        pop();
    }
    advance() {
        this.x += (deltaTime / 1000) * this.vx;
    }
}
