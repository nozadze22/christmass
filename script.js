const snowCanvas = document.getElementById("snow");
const sparkleLayer = document.getElementById("sparkles");
const curtains = document.getElementById("curtains");
const invite = document.getElementById("invite");
const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

let opened = false;
let flakes = [];
let animationId = 0;

function resizeCanvas() {
    const ratio = Math.min(window.devicePixelRatio || 1, 2);
    snowCanvas.width = Math.floor(window.innerWidth * ratio);
    snowCanvas.height = Math.floor(window.innerHeight * ratio);
    snowCanvas.style.width = `${window.innerWidth}px`;
    snowCanvas.style.height = `${window.innerHeight}px`;
    const ctx = snowCanvas.getContext("2d");
    ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
}

function makeFlakes() {
    const count = window.innerWidth < 700 ? 70 : 130;
    flakes = Array.from({ length: count }, () => ({
        x: Math.random() * window.innerWidth,
        y: Math.random() * window.innerHeight,
        r: Math.random() * 2.4 + 0.6,
        speed: Math.random() * 0.9 + 0.35,
        drift: Math.random() * 0.6 - 0.3,
        sway: Math.random() * Math.PI * 2,
        alpha: Math.random() * 0.55 + 0.3,
    }));
}

function drawSnow() {
    const ctx = snowCanvas.getContext("2d");
    ctx.clearRect(0, 0, window.innerWidth, window.innerHeight);

    for (const flake of flakes) {
        flake.sway += 0.01;
        flake.y += flake.speed;
        flake.x += flake.drift + Math.sin(flake.sway) * 0.35;

        if (flake.y > window.innerHeight + 8) {
            flake.y = -8;
            flake.x = Math.random() * window.innerWidth;
        }
        if (flake.x > window.innerWidth + 8) flake.x = -8;
        if (flake.x < -8) flake.x = window.innerWidth + 8;

        ctx.beginPath();
        ctx.fillStyle = `rgba(255, 255, 255, ${flake.alpha})`;
        ctx.arc(flake.x, flake.y, flake.r, 0, Math.PI * 2);
        ctx.fill();
    }

    animationId = requestAnimationFrame(drawSnow);
}

function seedSparkles() {
    const total = window.innerWidth < 700 ? 16 : 28;
    sparkleLayer.innerHTML = "";

    for (let i = 0; i < total; i += 1) {
        const sparkle = document.createElement("span");
        sparkle.className = "sparkle";
        sparkle.style.left = `${Math.random() * 100}%`;
        sparkle.style.top = `${Math.random() * 100}%`;
        sparkle.style.setProperty("--dur", `${2 + Math.random() * 2.4}s`);
        sparkle.style.setProperty("--delay", `${Math.random() * 3}s`);
        sparkleLayer.appendChild(sparkle);
    }
}

function revealInvite() {
    if (opened) return;
    opened = true;

    document.body.classList.add("is-opening");
    curtains.setAttribute("aria-hidden", "true");

    const waitOpen = prefersReducedMotion ? 80 : 1250;
    window.setTimeout(() => {
        document.body.classList.add("is-revealed");
        invite.setAttribute("aria-hidden", "false");
    }, waitOpen);
}

function startSnow() {
    resizeCanvas();
    makeFlakes();
    seedSparkles();
    if (!prefersReducedMotion) {
        cancelAnimationFrame(animationId);
        drawSnow();
    }
}

curtains.addEventListener("click", revealInvite);
window.addEventListener("keydown", (event) => {
    if (opened) return;
    if (event.key === "Enter" || event.key === " ") {
        event.preventDefault();
        revealInvite();
    }
});

window.addEventListener("resize", () => {
    resizeCanvas();
    makeFlakes();
});

startSnow();

window.setTimeout(revealInvite, prefersReducedMotion ? 200 : 2100);
