let backgroundColor = 40

function setup() {
    createCanvas(windowWidth, windowHeight, WEBGL);
}

function draw() {
    background(backgroundColor);
    orbitControl();
    fill(100)
    noStroke();
    pointLight(100, 100, 100, 0, 0, 0)
    ambientLight(10)
    // mirror mask
    // x-axis divider
    for (let i = -1; i < 2; i += 2) {
        push()
        translate(i * 100, 0, 0)
        box(100, 100, 1)
        pop()
    }
    // floor
    push()
    translate(0, 50, 0)
    rotateX(HALF_PI)
    plane(300, 300)
    pop()
    push()
    for (let i = 0; i < 4; i++){
        push()
        translate(0, 0, 150)
        plane(300, 100)
        pop()
        rotateY(HALF_PI)
    }
    pop()
    push()
    // fill(backgroundColor)
    emissiveMaterial(backgroundColor)
    specularMaterial(0, 0, 0)
    ambientMaterial(0,0,0)
    noStroke()
    translate(0, -50, -75)
    rotateX(HALF_PI)
    plane(300, 150)
    pop()

}

function windowResized(){
    resizeCanvas(windowWidth, windowHeight)
}