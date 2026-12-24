const TARGET_DATE = new Date(2026, 11, 25, 0, 0, 0); // Dec 25, 2026 local time

const daysEl = document.getElementById("days");
const hoursEl = document.getElementById("hours");
const minutesEl = document.getElementById("minutes");
const secondsEl = document.getElementById("seconds");
const headingEl = document.getElementById("heading");
const subtitleEl = document.getElementById("subtitle");
const countdownEl = document.getElementById("countdown");
const celebrationEl = document.getElementById("celebration");
const launchBtn = document.getElementById("launchBtn");
const finaleBtn = document.getElementById("finaleBtn");
const toggleAutoBtn = document.getElementById("toggleAutoBtn");

const canvas = document.getElementById("sky");
const ctx = canvas.getContext("2d");

let width = 0;
let height = 0;
let isChristmas = false;
let autoLaunch = true;
let lastSecond = null;

function resize() {
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  width = window.innerWidth;
  height = window.innerHeight;
  canvas.width = Math.floor(width * dpr);
  canvas.height = Math.floor(height * dpr);
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
}

window.addEventListener("resize", resize);
resize();

// Countdown logic
function pad(n) {
  return String(n).padStart(2, "0");
}

function triggerTick(el) {
  el.classList.remove("tick");
  void el.offsetWidth;
  el.classList.add("tick");
}

function updateCountdown() {
  const now = new Date();
  const diff = TARGET_DATE - now;

  if (diff <= 0) {
    if (!isChristmas) {
      isChristmas = true;
      headingEl.textContent = "Merry Christmas!";
      subtitleEl.textContent = "It's December 25, 2026";
      countdownEl.hidden = true;
      celebrationEl.hidden = false;
      launchFinale(8);
    }
    return;
  }

  const totalSeconds = Math.floor(diff / 1000);
  const days = Math.floor(totalSeconds / 86400);
  const hours = Math.floor((totalSeconds % 86400) / 3600);
  const minutes = Math.floor((totalSeconds % 3600) / 60);
  const seconds = totalSeconds % 60;

  daysEl.textContent = pad(days);
  hoursEl.textContent = pad(hours);
  minutesEl.textContent = pad(minutes);
  secondsEl.textContent = pad(seconds);

  if (lastSecond !== seconds) {
    triggerTick(secondsEl);
    lastSecond = seconds;
  }
}

updateCountdown();
setInterval(updateCountdown, 1000);

// Twinkling stars
const stars = Array.from({ length: 90 }, () => ({
  x: Math.random() * window.innerWidth,
  y: Math.random() * window.innerHeight * 0.78,
  r: 0.6 + Math.random() * 1.4,
  phase: Math.random() * Math.PI * 2,
  speed: 0.015 + Math.random() * 0.025,
}));

// Snowflakes
const snowflakes = Array.from({ length: 70 }, () => ({
  x: Math.random() * window.innerWidth,
  y: Math.random() * window.innerHeight,
  r: 1 + Math.random() * 2.2,
  speed: 0.35 + Math.random() * 0.85,
  drift: (Math.random() - 0.5) * 0.45,
  alpha: 0.25 + Math.random() * 0.5,
}));

// Fireworks
const PALETTES = [
  ["#ffd166", "#fff3c4", "#f4a261"], // gold
  ["#e63946", "#ff8fa3", "#ffd166"], // crimson & gold
  ["#2a9d8f", "#80ed99", "#ffffff"], // emerald
  ["#a8dadc", "#f1faee", "#ffd166"], // ice & gold
  ["#ff6b6b", "#ffe66d", "#ffffff"], // warm festive
];

const rockets = [];
const particles = [];
const flashes = [];

function randomPalette() {
  return PALETTES[Math.floor(Math.random() * PALETTES.length)];
}

function launchFirework(
  targetX = width * (0.14 + Math.random() * 0.72),
  targetY = height * (0.14 + Math.random() * 0.34)
) {
  const startX = targetX + (Math.random() - 0.5) * 110;
  const palette = randomPalette();
  const dx = targetX - startX;
  const dy = targetY - height;
  const dist = Math.hypot(dx, dy) || 1;
  const speed = 10 + Math.random() * 3.5;

  rockets.push({
    x: startX,
    y: height,
    vx: (dx / dist) * speed,
    vy: (dy / dist) * speed,
    targetY,
    color: palette[0],
    palette,
    trail: [],
  });
}

function launchFinale(count = 5) {
  for (let i = 0; i < count; i++) {
    setTimeout(() => {
      launchFirework(
        width * (0.12 + Math.random() * 0.76),
        height * (0.15 + Math.random() * 0.3)
      );
    }, i * 190);
  }
}

function explode(x, y, palette) {
  const styles = ["classic", "chrysanthemum", "willow"];
  const style = styles[Math.floor(Math.random() * styles.length)];

  // Soft burst flash
  flashes.push({ x, y, r: 8, alpha: 0.45, color: palette[0] });

  if (style === "chrysanthemum") {
    const outer = 62;
    for (let i = 0; i < outer; i++) {
      const angle = (Math.PI * 2 * i) / outer;
      const speed = 4.2 + Math.random() * 0.7;
      particles.push({
        x, y, px: x, py: y,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed,
        alpha: 1,
        decay: 0.011 + Math.random() * 0.008,
        gravity: 0.04,
        drag: 0.985,
        color: palette[0],
        size: 2.1,
        sparkle: false,
      });
    }
    const inner = 34;
    for (let i = 0; i < inner; i++) {
      const angle = (Math.PI * 2 * i) / inner + 0.1;
      const speed = 2.0 + Math.random() * 0.8;
      particles.push({
        x, y, px: x, py: y,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed,
        alpha: 1,
        decay: 0.015 + Math.random() * 0.008,
        gravity: 0.04,
        drag: 0.98,
        color: palette[1],
        size: 1.8,
        sparkle: true,
      });
    }
    return;
  }

  if (style === "willow") {
    const count = 68;
    for (let i = 0; i < count; i++) {
      const angle = Math.random() * Math.PI * 2;
      const speed = 1.6 + Math.random() * 4.2;
      particles.push({
        x, y, px: x, py: y,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed,
        alpha: 1,
        decay: 0.007 + Math.random() * 0.006,
        gravity: 0.065,
        drag: 0.972,
        color: i % 3 === 0 ? palette[1] : palette[0],
        size: 1.8,
        sparkle: true,
      });
    }
    return;
  }

  // Classic burst
  const count = 65 + Math.floor(Math.random() * 25);
  for (let i = 0; i < count; i++) {
    const angle = (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.18;
    const speed = 1.4 + Math.random() * 4.8;
    particles.push({
      x, y, px: x, py: y,
      vx: Math.cos(angle) * speed,
      vy: Math.sin(angle) * speed,
      alpha: 1,
      decay: 0.011 + Math.random() * 0.012,
      gravity: 0.045,
      drag: 0.982,
      color: palette[Math.floor(Math.random() * palette.length)],
      size: 1.6 + Math.random() * 1.4,
      sparkle: Math.random() < 0.28,
    });
  }
}

let autoLaunchTimer = 0;

function animate() {
  // Subtle fade for glowing trails
  ctx.globalCompositeOperation = "source-over";
  ctx.fillStyle = "rgba(3, 8, 23, 0.24)";
  ctx.fillRect(0, 0, width, height);

  // Twinkling stars
  for (const s of stars) {
    s.phase += s.speed;
    const alpha = 0.25 + 0.55 * ((Math.sin(s.phase) + 1) / 2);
    ctx.beginPath();
    ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
    ctx.fillStyle = `rgba(255, 250, 235, ${alpha})`;
    ctx.fill();
  }

  // Falling snow
  for (const flake of snowflakes) {
    flake.y += flake.speed;
    flake.x += flake.drift;
    if (flake.y > height) {
      flake.y = -4;
      flake.x = Math.random() * width;
    }
    if (flake.x > width) flake.x = 0;
    if (flake.x < 0) flake.x = width;

    ctx.beginPath();
    ctx.arc(flake.x, flake.y, flake.r, 0, Math.PI * 2);
    ctx.fillStyle = `rgba(255, 255, 255, ${flake.alpha})`;
    ctx.fill();
  }

  // Auto launch
  if (autoLaunch) {
    autoLaunchTimer++;
    const interval = isChristmas ? 34 : 90;
    if (autoLaunchTimer >= interval) {
      autoLaunchTimer = 0;
      launchFirework();
    }
  }

  // Additive blending for vibrant fireworks
  ctx.globalCompositeOperation = "lighter";

  // Burst flashes
  for (let i = flashes.length - 1; i >= 0; i--) {
    const f = flashes[i];
    f.r += 5.5;
    f.alpha -= 0.04;
    if (f.alpha <= 0) {
      flashes.splice(i, 1);
      continue;
    }
    const grad = ctx.createRadialGradient(f.x, f.y, 0, f.x, f.y, f.r);
    grad.addColorStop(0, `rgba(255, 255, 255, ${f.alpha})`);
    grad.addColorStop(1, "rgba(255, 255, 255, 0)");
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.arc(f.x, f.y, f.r, 0, Math.PI * 2);
    ctx.fill();
  }

  // Rockets with comet trails
  for (let i = rockets.length - 1; i >= 0; i--) {
    const r = rockets[i];
    r.trail.push({ x: r.x, y: r.y });
    if (r.trail.length > 8) r.trail.shift();

    r.x += r.vx;
    r.y += r.vy;

    for (let t = 0; t < r.trail.length; t++) {
      const point = r.trail[t];
      ctx.globalAlpha = (t / r.trail.length) * 0.65;
      ctx.beginPath();
      ctx.arc(point.x, point.y, 1.8, 0, Math.PI * 2);
      ctx.fillStyle = r.color;
      ctx.fill();
    }

    ctx.globalAlpha = 1;
    ctx.beginPath();
    ctx.arc(r.x, r.y, 2.6, 0, Math.PI * 2);
    ctx.fillStyle = "#fff";
    ctx.fill();

    if (r.y <= r.targetY) {
      explode(r.x, r.y, r.palette);
      rockets.splice(i, 1);
    }
  }

  // Particles with line trails
  for (let i = particles.length - 1; i >= 0; i--) {
    const p = particles[i];
    p.px = p.x;
    p.py = p.y;
    p.vx *= p.drag;
    p.vy = p.vy * p.drag + p.gravity;
    p.x += p.vx;
    p.y += p.vy;
    p.alpha -= p.decay;

    if (p.alpha <= 0) {
      particles.splice(i, 1);
      continue;
    }

    const flicker = p.sparkle && Math.random() < 0.35 ? 0.35 : 1;
    ctx.globalAlpha = Math.max(0, p.alpha * flicker);
    ctx.strokeStyle = p.color;
    ctx.lineWidth = p.size;
    ctx.lineCap = "round";
    ctx.beginPath();
    ctx.moveTo(p.px, p.py);
    ctx.lineTo(p.x, p.y);
    ctx.stroke();
  }

  ctx.globalAlpha = 1;
  ctx.globalCompositeOperation = "source-over";
  requestAnimationFrame(animate);
}

// Start with a warm welcome burst
launchFirework();
animate();

// Interactions
canvas.addEventListener("pointerdown", (event) => {
  launchFirework(event.clientX, event.clientY);
});

launchBtn.addEventListener("click", () => {
  launchFirework();
});

finaleBtn.addEventListener("click", () => {
  launchFinale(5);
});

toggleAutoBtn.addEventListener("click", () => {
  autoLaunch = !autoLaunch;
  toggleAutoBtn.textContent = autoLaunch ? "Auto: On" : "Auto: Off";
  toggleAutoBtn.setAttribute("aria-pressed", String(!autoLaunch));
});

// Surprise PIN modal
const SURPRISE_PIN = "040926";
const surpriseBtn = document.getElementById("surpriseBtn");
const pinModal = document.getElementById("pinModal");
const closeModalBtn = document.getElementById("closeModalBtn");
const pinForm = document.getElementById("pinForm");
const pinInput = document.getElementById("pinInput");
const pinError = document.getElementById("pinError");
const pinFormView = document.getElementById("pinFormView");
const secretView = document.getElementById("secretView");
const secretHearts = document.getElementById("secretHearts");

let heartInterval = null;

function spawnFloatingHeart() {
  if (!secretHearts) return;
  const el = document.createElement("span");
  el.className = "floating-heart";
  el.textContent = Math.random() < 0.35 ? "✦" : "♥";
  el.style.left = `${10 + Math.random() * 80}%`;
  el.style.fontSize = `${12 + Math.random() * 14}px`;
  el.style.color = Math.random() < 0.45 ? "#ffd166" : "#ff8fa3";
  const duration = 2.6 + Math.random() * 2;
  el.style.animationDuration = `${duration}s`;
  secretHearts.appendChild(el);
  setTimeout(() => el.remove(), duration * 1000);
}

function startSecretHearts() {
  if (heartInterval) return;
  for (let i = 0; i < 6; i++) {
    setTimeout(spawnFloatingHeart, i * 180);
  }
  heartInterval = setInterval(spawnFloatingHeart, 450);
}

function openPinModal() {
  pinModal.hidden = false;
  pinError.hidden = true;
  if (!secretView.hidden) return;
  pinInput.focus();
}

function closePinModal() {
  pinModal.hidden = true;
}

surpriseBtn.addEventListener("click", openPinModal);
closeModalBtn.addEventListener("click", closePinModal);
pinModal.addEventListener("click", (event) => {
  if (event.target === pinModal) closePinModal();
});
document.addEventListener("keydown", (event) => {
  if (event.key === "Escape" && !pinModal.hidden) closePinModal();
});

pinForm.addEventListener("submit", (event) => {
  event.preventDefault();
  const normalizedPin = pinInput.value.replace(/\D/g, "");
  if (normalizedPin === SURPRISE_PIN) {
    pinFormView.hidden = true;
    secretView.hidden = false;
    startSecretHearts();
    launchFinale(7);
  } else {
    pinError.hidden = false;
    pinInput.classList.remove("shake");
    void pinInput.offsetWidth;
    pinInput.classList.add("shake");
    pinInput.select();
  }
});
