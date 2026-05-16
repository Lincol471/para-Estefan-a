const canvas = document.getElementById('heartCanvas');
const ctx = canvas.getContext('2d');
const envelope = document.getElementById('envelope');
const message = document.getElementById('messageContainer');
const musica = document.getElementById('musica');

canvas.width = window.innerWidth;
canvas.height = window.innerHeight;

let hearts = [];
let forming = false;
let dispersed = false;
let targetPoints = [];
let startTime = 0;

// Capturamos puntos de la "E" y "Te amo"
function createPoints() {
    targetPoints = [];
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    
    // Dibujar E
    ctx.font = "bold 220px Arial";
    ctx.fillText("E", canvas.width * 0.15, canvas.height * 0.35);
    
    // Dibujar Te amo en cursiva
    ctx.font = "bold 140px 'Dancing Script'";
    ctx.fillText("Te amo", canvas.width * 0.35, canvas.height * 0.85);

    const data = ctx.getImageData(0, 0, canvas.width, canvas.height).data;
    for (let y = 0; y < canvas.height; y += 7) {
        for (let x = 0; x < canvas.width; x += 7) {
            if (data[(y * canvas.width + x) * 4 + 3] > 128) {
                targetPoints.push({ x: x, y: y, delay: x * 1.5 });
            }
        }
    }
    ctx.clearRect(0, 0, canvas.width, canvas.height);
}

class Heart {
    constructor(index) {
        this.x = Math.random() * canvas.width;
        this.y = Math.random() * canvas.height;
        this.size = Math.random() * 3 + 2;
        this.speedX = (Math.random() - 0.5) * 3;
        this.speedY = (Math.random() - 0.5) * 3;
        this.index = index;
    }

    draw() {
        let isLetter = forming && !dispersed && this.index < targetPoints.length;
        let p = this.size + Math.sin(Date.now() * 0.01) * 1.5;
        
        ctx.fillStyle = isLetter ? '#FFD700' : '#FF1E1E';
        ctx.beginPath();
        ctx.moveTo(this.x, this.y);
        ctx.bezierCurveTo(this.x, this.y-p, this.x-p*1.5, this.y-p, this.x-p*1.5, this.y);
        ctx.bezierCurveTo(this.x-p*1.5, this.y+p, this.x, this.y+p*2.2, this.x, this.y+p*2.8);
        ctx.bezierCurveTo(this.x, this.y+p*2.2, this.x+p*1.5, this.y+p, this.x+p*1.5, this.y);
        ctx.bezierCurveTo(this.x+p*1.5, this.y-p, this.x, this.y-p, this.x, this.y);
        ctx.fill();
    }

    update() {
        if (forming && !dispersed && this.index < targetPoints.length) {
            let t = targetPoints[this.index];
            if (Date.now() - startTime > t.delay) {
                this.x += (t.x - this.x) * 0.1;
                this.y += (t.y - this.y) * 0.1;
            }
        } else {
            this.x += this.speedX; this.y += this.speedY;
            if (this.x > canvas.width || this.x < 0) this.speedX *= -1;
            if (this.y > canvas.height || this.y < 0) this.speedY *= -1;
        }
    }
}

function startCycle() {
    forming = true; dispersed = false; startTime = Date.now();
    setTimeout(() => {
        dispersed = true;
        setTimeout(startCycle, 8000); // 8 segundos dispersos
    }, 4000); // 4 segundos formados
}

function init() {
    createPoints();
    for (let i = 0; i < 1800; i++) hearts.push(new Heart(i));
    animate();
}

function animate() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    hearts.forEach(h => { h.update(); h.draw(); });
    requestAnimationFrame(animate);
}

// Evento al abrir
envelope.addEventListener('click', () => {
    envelope.classList.add('fade-out'); // Desaparece sobre
    setTimeout(() => {
        message.classList.add('fade-in'); // Aparece mensaje
        musica.play();
        startCycle(); // Inicia formación de letras
    }, 800);
});

window.addEventListener('resize', () => {
    canvas.width = window.innerWidth; canvas.height = window.innerHeight;
    createPoints();
});

init();