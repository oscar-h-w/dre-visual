let WIDTH = windowWidth;
let HEIGHT = windowHeight;



function setup() {
    createCanvas(WIDTH, HEIGHT, WEBGL);
}

function draw() {
    background(30);
}

class lineGraph{
    constructor(data){
        this.data = data;
    }
    draw(){
        beginShape()
        for (let i = 0; i < this.data.length; i++){
            vertex(i/this.data.length * WIDTH - WIDTH / 2, this.data[i])
        }
        endShape()
    }
}