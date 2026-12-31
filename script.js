const stage = document.getElementById("stage");
const whiteWash = document.getElementById("whiteWash");
const phase2026 = document.getElementById("phase2026");
const year2026 = document.getElementById("year2026");
const angelWrap = document.getElementById("angelWrap");
const greenBtn = document.getElementById("greenBtn");

const phase2027 = document.getElementById("phase2027");
const eyebrow = document.getElementById("eyebrow");
const happyHeading = document.getElementById("happyHeading");
const year2027 = document.getElementById("year2027");
const quotes = [...document.querySelectorAll(".quote")];
const replayBtn = document.getElementById("replayBtn");

const canvas = document.getElementById("fireworks");
const ctx = canvas.getContext("2d");

let timers = [];
let rockets = [];
let sparks = [];
let fireworksRunning = false;
let launchAccumulator = 0;
let lastFrameTime = performance.now();

function schedule(fn, delayMs) {
  const id = setTimeout(fn, delayMs);
  timers.push(id);
  return id;
}

function clearAllTimers() {
  timers.forEach(clearTimeout);
  timers = [];
}

function resizeCanvas() {
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  canvas.width = Math.floor(window.innerWidth * dpr);
  canvas.height = Math.floor(window.innerHeight * dpr);
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
}
window.addEventListener("resize", resizeCanvas);
resizeCanvas();

function spawnRocket(targetX = null, targetY = null) {
  const w = window.innerWidth;
  const h = window.innerHeight;
  const startX = targetX ?? w * (0.2 + Math.random() * 0.6);
  const endY = targetY ?? h * (0.14 + Math.random() * 0.24);
  const palette = ["#fef08a", "#fb7185", "#4ade80", "#60a5fa", "#c084fc", "#fdba74"];
  const color = palette[Math.floor(Math.random() * palette.length)];

  rockets.push({
    x: startX,
    y: h + 12,
    vx: (Math.random() - 0.5) * 1.1,
    vy: -(7.2 + Math.random() * 2.4),
    targetY: endY,
    color,
    trail: []
  });
}

function explodeRocket(r) {
  const count = 64;
  for (let i = 0; i < count; i++) {
    const angle = (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.14;
    const speed = 1.4 + Math.random() * 4.4;
    sparks.push({
      x: r.x,
      y: r.y,
      vx: Math.cos(angle) * speed,
      vy: Math.sin(angle) * speed,
      alpha: 1,
      decay: 0.011 + Math.random() * 0.009,
      gravity: 0.055,
      drag: 0.985,
      size: 1.5 + Math.random() * 1.8,
      color: r.color
    });
  }
}

function renderFireworks(now) {
  const dt = Math.min((now - lastFrameTime) / 1000, 0.05);
  lastFrameTime = now;

  // Soft fade keeps realistic trails without turning the screen milky
  ctx.globalCompositeOperation = "destination-out";
  ctx.fillStyle = "rgba(0, 0, 0, 0.22)";
  ctx.fillRect(0, 0, window.innerWidth, window.innerHeight);

  ctx.globalCompositeOperation = "lighter";

  if (fireworksRunning) {
    launchAccumulator += dt;
    if (launchAccumulator >= 0.95) {
      launchAccumulator = 0;
      spawnRocket();
      if (Math.random() > 0.6) {
        schedule(() => fireworksRunning && spawnRocket(), 360);
      }
    }
  }

  for (let i = rockets.length - 1; i >= 0; i--) {
    const r = rockets[i];
    r.trail.push({ x: r.x, y: r.y });
    if (r.trail.length > 7) r.trail.shift();

    r.x += r.vx;
    r.y += r.vy;
    r.vy += 0.085;

    ctx.strokeStyle = r.color;
    ctx.lineWidth = 2;
    ctx.beginPath();
    r.trail.forEach((pt, idx) => {
      if (idx === 0) ctx.moveTo(pt.x, pt.y);
      else ctx.lineTo(pt.x, pt.y);
    });
    ctx.stroke();

    if (r.vy >= -0.8 || r.y <= r.targetY) {
      explodeRocket(r);
      rockets.splice(i, 1);
    }
  }

  for (let i = sparks.length - 1; i >= 0; i--) {
    const s = sparks[i];
    s.vx *= s.drag;
    s.vy = s.vy * s.drag + s.gravity;
    s.x += s.vx;
    s.y += s.vy;
    s.alpha -= s.decay;

    if (s.alpha <= 0) {
      sparks.splice(i, 1);
      continue;
    }

    ctx.globalAlpha = Math.max(s.alpha, 0);
    ctx.fillStyle = s.color;
    ctx.beginPath();
    ctx.arc(s.x, s.y, s.size, 0, Math.PI * 2);
    ctx.fill();
  }

  ctx.globalAlpha = 1;
  ctx.globalCompositeOperation = "source-over";
  requestAnimationFrame(renderFireworks);
}
requestAnimationFrame(renderFireworks);

function typeHappyNewYear(text = "Happy New Year") {
  happyHeading.innerHTML = "";
  [...text].forEach((ch, idx) => {
    const span = document.createElement("span");
    span.textContent = ch === " " ? "\u00A0" : ch;
    span.style.animationDelay = `${idx * 0.11}s`;
    happyHeading.appendChild(span);
  });
}

function runIntro() {
  clearAllTimers();
  fireworksRunning = false;
  rockets = [];
  sparks = [];

  stage.classList.remove("celebrating");
  phase2027.classList.remove("active");
  eyebrow.classList.remove("show");
  year2027.classList.remove("show");
  quotes.forEach((q) => q.classList.remove("show"));
  replayBtn.classList.remove("show");
  happyHeading.innerHTML = "";

  phase2026.classList.remove("fade-out");
  year2026.classList.remove("show");
  angelWrap.classList.remove("descend");

  // 1. Slow fade of 2026
  schedule(() => year2026.classList.add("show"), 250);

  // 2. Angel-like green dot descends slowly from top
  schedule(() => angelWrap.classList.add("descend"), 2500);
}

greenBtn.addEventListener("click", () => {
  clearAllTimers();
  phase2026.classList.add("fade-out");

  // 3. Full screen turns white
  whiteWash.classList.add("active");

  schedule(() => {
    stage.classList.add("celebrating");
    phase2027.classList.add("active");
    whiteWash.classList.remove("active");

    // 4. Slow "Happy New Year" reveal
    schedule(() => eyebrow.classList.add("show"), 350);
    schedule(() => typeHappyNewYear("Happy New Year"), 950);

    // 5. Fireworks start
    schedule(() => {
      fireworksRunning = true;
      spawnRocket(window.innerWidth * 0.28, window.innerHeight * 0.22);
      spawnRocket(window.innerWidth * 0.72, window.innerHeight * 0.24);
    }, 2400);

    // 6. 2027 slowly appears
    schedule(() => year2027.classList.add("show"), 3300);

    // 7. Motivational lines appear one by one
    quotes.forEach((q, i) => {
      schedule(() => q.classList.add("show"), 5000 + i * 1500);
    });

    schedule(() => replayBtn.classList.add("show"), 9800);
  }, 950);
});

replayBtn.addEventListener("click", runIntro);

runIntro();