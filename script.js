const canvas = document.getElementById("canvas");
const ctx = canvas.getContext("2d", { alpha: false });
const replayButton = document.getElementById("replayButton");

const W = 800;
const H = 600;

canvas.width = W;
canvas.height = H;

let particles = [];
let animationId = null;
let selectedImage = new Image();

selectedImage.onload = () => {
    createParticles(selectedImage);
    replayButton.disabled = false;
};

selectedImage.onerror = () => {
    ctx.fillStyle = "white";
    ctx.font = "20px Arial";
    ctx.fillText("Photo not found. Check kakul2.jpeg", 180, 300);
};

selectedImage.src = "kakul2.jpeg";

replayButton.addEventListener("click", () => {
    if (selectedImage.complete && selectedImage.naturalWidth > 0) {
        createParticles(selectedImage);
    }
});

function createParticles(img) {
    cancelAnimationFrame(animationId);
    particles = [];

    const off = document.createElement("canvas");
    off.width = W;
    off.height = H;

    const octx = off.getContext("2d");

    const scale = Math.min(W / img.width, H / img.height);
    const w = img.width * scale;
    const h = img.height * scale;

    octx.fillStyle = "#000";
    octx.fillRect(0, 0, W, H);
    octx.drawImage(img, (W - w) / 2, (H - h) / 2, w, h);

    const data = octx.getImageData(0, 0, W, H).data;

    const gap = 4;

    for (let y = 0; y < H; y += gap) {
        for (let x = 0; x < W; x += gap) {
            const i = (y * W + x) * 4;

            const r = data[i];
            const g = data[i + 1];
            const b = data[i + 2];

            const brightness = (r + g + b) / 3;
            if (brightness < 12) continue;

            const angle = Math.random() * Math.PI * 2;
            const distance = 150 + Math.random() * 350;

            particles.push({
                x: x + Math.cos(angle) * distance,
                y: y + Math.sin(angle) * distance,
                tx: x,
                ty: y,
                color: `rgb(${r},${g},${b})`,
                size: 1.3 + Math.random() * 0.4,
                speed: 0.0275 + Math.random() * 0.0125
            });
        }
    }

    animate();
}

function animate() {
    ctx.fillStyle = "#000";
    ctx.fillRect(0, 0, W, H);

    let moving = false;

    for (const p of particles) {
        const dx = p.tx - p.x;
        const dy = p.ty - p.y;

        if (Math.abs(dx) > 0.5 || Math.abs(dy) > 0.5) {
            p.x += dx * p.speed;
            p.y += dy * p.speed;
            moving = true;
        } else {
            p.x = p.tx;
            p.y = p.ty;
        }

        ctx.beginPath();
        ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
        ctx.fillStyle = p.color;
        ctx.fill();
    }

    if (moving) {
        animationId = requestAnimationFrame(animate);
    }
}