let backgroundColor = 40


function setup() {
    createCanvas(windowWidth, windowHeight, WEBGL);
}

function draw() {
    background(backgroundColor);
    orbitControl();
    fill(100)
    // mirror mask
    // x-axis divider
    for (let i = -1; i < 2; i += 2) {
        push()
        translate(i * 100, 0, 0)
        box(100, 100, 1)
        pop()
    }
}