const intro = document.getElementById("intro");
const titleScene = document.getElementById("titleScene");
const finale = document.getElementById("finale");
const heartButton = document.getElementById("heartButton");
const balloonGroup = document.getElementById("balloonGroup");
const petals = document.getElementById("petals");
const replay = document.getElementById("replay");

let holdTimer = null;
let sequenceTimers = [];

function later(fn, ms) {
  const id = setTimeout(fn, ms);
  sequenceTimers.push(id);
  return id;
}

function clearSequenceTimers() {
  sequenceTimers.forEach(clearTimeout);
  sequenceTimers = [];
}

function showScene(scene) {
  [intro, titleScene, finale].forEach(s => s.classList.remove("active"));
  scene.classList.add("active");
}

function heartShapePoint(t) {
  const x = 16 * Math.pow(Math.sin(t), 3);
  const y =
    13 * Math.cos(t) -
    5 * Math.cos(2 * t) -
    2 * Math.cos(3 * t) -
    Math.cos(4 * t);
  return { x, y };
}

function createBalloons() {
  balloonGroup.innerHTML = "";

  const colors = [
    "#e74283", "#d62f71", "#f16097", "#c92465",
    "#f28b9e", "#ea5d69", "#f1a35b", "#f6bd67",
    "#f27a90", "#de3f5f", "#f7cd7d", "#cf1f5b"
  ];

  const ns = "http://www.w3.org/2000/svg";
  const points = [];

  // Heart outline
  for (let i = 0; i < 84; i++) {
    const t = (Math.PI * 2 * i) / 84;
    const p = heartShapePoint(t);
    points.push({
      x: 270 + p.x * 10.2,
      y: 305 - p.y * 10.1 + 6
    });
  }

  // Fill the heart
  for (let row = 0; row < 12; row++) {
    for (let col = 0; col < 15; col++) {
      const x = 145 + col * 18 + (row % 2 ? 7 : 0);
      const y = 160 + row * 20;
      const nx = (x - 270) / 150;
      const ny = (285 - y) / 145;
      const heartEq = Math.pow(nx * nx + ny * ny - 1, 3) - nx * nx * ny * ny * ny;
      if (heartEq <= 0.02) {
        points.push({ x, y });
      }
    }
  }

  points.forEach((p, i) => {
    const g = document.createElementNS(ns, "g");
    g.setAttribute("class", "balloon");
    g.style.animationDelay = `${1.05 + i * 0.009}s`;

    const ellipse = document.createElementNS(ns, "ellipse");
    const r = 7 + (i % 5) * .8;
    ellipse.setAttribute("cx", p.x);
    ellipse.setAttribute("cy", p.y);
    ellipse.setAttribute("rx", r);
    ellipse.setAttribute("ry", r * 1.18);
    ellipse.setAttribute("fill", colors[i % colors.length]);
    ellipse.setAttribute("opacity", .94);

    const shine = document.createElementNS(ns, "ellipse");
    shine.setAttribute("cx", p.x - r * .32);
    shine.setAttribute("cy", p.y - r * .38);
    shine.setAttribute("rx", r * .18);
    shine.setAttribute("ry", r * .26);
    shine.setAttribute("fill", "rgba(255,255,255,.48)");

    const knot = document.createElementNS(ns, "path");
    knot.setAttribute("d", `M ${p.x - 2} ${p.y + r * 1.08} L ${p.x + 2} ${p.y + r * 1.08} L ${p.x} ${p.y + r * 1.55} Z`);
    knot.setAttribute("fill", colors[i % colors.length]);

    g.appendChild(ellipse);
    g.appendChild(shine);
    g.appendChild(knot);
    balloonGroup.appendChild(g);
  });
}

function createPetals() {
  petals.innerHTML = "";
  for (let i = 0; i < 28; i++) {
    const petal = document.createElement("span");
    petal.className = "petal";
    petal.style.left = `${Math.random() * 100}%`;
    petal.style.animationDuration = `${7 + Math.random() * 8}s`;
    petal.style.animationDelay = `${-Math.random() * 11}s`;
    petal.style.opacity = `${.25 + Math.random() * .55}`;
    petal.style.setProperty("--drift", `${-120 + Math.random() * 240}px`);
    petal.style.transform = `scale(${.6 + Math.random() * .9})`;
    petals.appendChild(petal);
  }
}

function startSequence() {
  clearSequenceTimers();
  heartButton.classList.remove("holding");

  showScene(titleScene);

  later(() => {
    showScene(finale);
  }, 2600);
}

function startHold() {
  heartButton.classList.add("holding");
  clearTimeout(holdTimer);
  holdTimer = setTimeout(startSequence, 700);
}

function cancelHold() {
  clearTimeout(holdTimer);
  heartButton.classList.remove("holding");
}

heartButton.addEventListener("mousedown", startHold);
heartButton.addEventListener("touchstart", (e) => {
  e.preventDefault();
  startHold();
}, { passive: false });

["mouseup", "mouseleave", "touchend", "touchcancel"].forEach(evt => {
  heartButton.addEventListener(evt, cancelHold);
});

heartButton.addEventListener("click", () => {
  // Desktop/mobile fallback: a normal click also starts the sequence.
  if (!titleScene.classList.contains("active") && !finale.classList.contains("active")) {
    startSequence();
  }
});

replay.addEventListener("click", () => {
  clearSequenceTimers();
  showScene(intro);
});

createBalloons();
createPetals();
