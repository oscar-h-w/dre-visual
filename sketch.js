let backgroundColor = 40
let roomWidth = 300;
let roomDepth = 300;
let roomHeight = 100

function setup() {
    createCanvas(windowWidth, windowHeight, WEBGL);
}

function draw() {
    background(backgroundColor);
    orbitControl();
    fill(100)
    noStroke();
    let pointIntensity = 1
    let ambientLightIntensity = 0.1
    pointLight(255*pointIntensity, 255*pointIntensity, 255*pointIntensity, 0, 0, 0)
    ambientLight(255*ambientLightIntensity)
    // mirror mask
    // x-axis divider thirds
    for (let i = -1; i < 2; i += 2) {
        push()
        translate(i * roomWidth / 3, 0, 0)
        box(roomWidth / 3, roomHeight, 1)
        pop()
    }
    // floor
    push()
    translate(0, 50, 0)
    rotateX(HALF_PI)
    plane(300, 300)
    pop()
    push()
    for (let i = -1; i < 2; i+=2){
        push()
        translate(i * roomWidth / 2, 0, 0)
        plane(roomWidth, roomHeight)
        pop()
    }
    pop()
    push()
    // Top mask
    emissiveMaterial(backgroundColor)
    specularMaterial(0, 0, 0)
    ambientMaterial(0,0,0)
    noStroke()
    translate(0, -roomHeight / 2, -roomDepth / 2)
    rotateX(HALF_PI)
    plane(roomWidth, roomDepth)
    pop()

}

function windowResized(){
    resizeCanvas(windowWidth, windowHeight)
}