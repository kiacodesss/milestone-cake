/* ===== Milestone Cake =====
   The cake is an SVG redrawn from the `state` object whenever you change something.
   To add a new topping: add a key to `state`, a checkbox in index.html,
   and a drawing function below (see drawStars as an example). */

const PALETTE = {
  moss: "#5F7A3A",
  tangerine: "#F28C38",
  butter: "#F6D86B",
  cream: "#F7F1E8",
};
const COLORS = Object.values(PALETTE);
const FONT = "'Trebuchet MS','Arial Rounded MT Bold',Arial,sans-serif";

const state = {
  count: 1000,
  frost: PALETTE.butter,
  accent: PALETTE.tangerine,
  candle: PALETTE.moss,
  stars: true,
  swirls: true,
  sprinkles: true,
  border: true,
  caption: "",
  out: false, // candles blown out?
};

// ---------- helpers ----------
// pct > 0 mixes toward white, pct < 0 toward black
function shade(hex, pct) {
  const n = parseInt(hex.slice(1), 16);
  const t = pct < 0 ? 0 : 255;
  const p = Math.abs(pct);
  const ch = (v) => Math.round((t - v) * p + v);
  const r = ch(n >> 16), g = ch((n >> 8) & 255), b = ch(n & 255);
  return `rgb(${r},${g},${b})`;
}

function seeded(seed) { // same sprinkles every time you re-render
  return () => {
    seed |= 0; seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const esc = (s) => s.replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));

// ---------- cake geometry ----------
const CX = 300, TOP_Y = 250, RX = 200, RY = 65, H = 120;

// Toppings on top of the cake are drawn in a flat circle (radius 200),
// then squashed into perspective by this transform.
const TOP_TRANSFORM = `translate(${CX} ${TOP_Y}) scale(1 ${RY / RX})`;

function starPath(cx, cy, R, rot) {
  const pts = [];
  for (let i = 0; i < 10; i++) {
    const r = i % 2 === 0 ? R : R * 0.5;
    const a = ((rot - 90 + i * 36) * Math.PI) / 180;
    pts.push(`${(cx + r * Math.cos(a)).toFixed(1)},${(cy + r * Math.sin(a)).toFixed(1)}`);
  }
  return "M" + pts.join("L") + "Z";
}

function spiralPath(cx, cy, size) {
  let d = "";
  for (let i = 0; i <= 70; i++) {
    const t = i / 70, a = t * 3.3 * Math.PI * 2, r = t * size;
    d += (i ? "L" : "M") + (cx + r * Math.cos(a)).toFixed(1) + "," + (cy + r * Math.sin(a)).toFixed(1);
  }
  return d;
}

// ---------- toppings ----------
function drawSwirls(f) {
  const line = shade(f, -0.14);
  return [[-85, -10, 62], [95, 50, 46], [-20, 95, 40]]
    .map(([x, y, s]) => `<path d="${spiralPath(x, y, s)}" fill="none" stroke="${line}" stroke-width="5" stroke-linecap="round"/>`)
    .join("");
}

function drawStars(f, accent) {
  return [[-115, -70, 70, -18], [105, -15, 78, 18], [-15, 105, 58, -8]]
    .map(([x, y, r, rot]) => `<path d="${starPath(x, y, r, rot)}" fill="${shade(f, -0.05)}" stroke="${accent}" stroke-width="6" stroke-linejoin="round"/>`)
    .join("");
}

function drawSprinkles(f) {
  const rand = seeded(7);
  const colors = COLORS.filter((c) => c.toLowerCase() !== f.toLowerCase());
  let out = "";
  for (let i = 0; i < 34; i++) {
    const a = rand() * Math.PI * 2, r = Math.sqrt(rand()) * 168;
    const x = (r * Math.cos(a)).toFixed(1), y = (r * Math.sin(a)).toFixed(1);
    out += `<rect x="-6" y="-2.5" width="12" height="5" rx="2.5" fill="${colors[i % colors.length]}" transform="translate(${x} ${y}) rotate(${Math.round(rand() * 180)})"/>`;
  }
  return out;
}

function drawBorder(accent) {
  // little rosettes piped along the front bottom edge
  const light = shade(accent, 0.35);
  let out = "";
  const n = 24;
  for (let i = 0; i <= n; i++) {
    const a = (i / n) * Math.PI;
    const x = CX + RX * Math.cos(a), y = TOP_Y + H + RY * Math.sin(a) - 4;
    out += `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="13" fill="${accent}"/>
            <circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="6" fill="none" stroke="${light}" stroke-width="2.5"/>`;
  }
  return out;
}

// ---------- number candles ----------
function drawCandles(s) {
  const digits = String(s.count).split("");
  const size = Math.min(110, 612 / digits.length);
  const w = size * 0.62;
  const startX = CX - (w * digits.length) / 2 + w / 2;
  const base = TOP_Y + 14;
  const stroke = shade(s.candle, -0.35);
  return digits.map((d, i) => {
    const x = startX + i * w;
    const topY = base - size * 0.72;
    return `
      <text x="${x}" y="${base}" text-anchor="middle" font-family="${FONT}" font-weight="900" font-size="${size}"
            fill="${s.candle}" stroke="${stroke}" stroke-width="4" stroke-linejoin="round" paint-order="stroke">${d}</text>
      <line x1="${x}" y1="${topY - 2}" x2="${x}" y2="${topY - 16}" stroke="#5a4636" stroke-width="3" stroke-linecap="round"/>
      <g transform="translate(${x} ${topY - 14})">
        <g class="flame" style="animation-delay:${(i % 3) * 0.15}s">
          <path d="M0 -34 C 14 -14 12 4 0 4 C -12 4 -14 -14 0 -34Z" fill="${PALETTE.tangerine}"/>
          <path d="M0 -20 C 7 -8 6 2 0 2 C -6 2 -7 -8 0 -20Z" fill="${PALETTE.butter}"/>
        </g>
      </g>`;
  }).join("");
}

// ---------- main render ----------
function render() {
  const f = state.frost;
  const caption = state.caption.trim() || `${state.count.toLocaleString("en-US")} followers`;
  const sideBottom = TOP_Y + H;

  const svg = `
    <!-- board -->
    <ellipse cx="${CX}" cy="${sideBottom + 22}" rx="255" ry="82" fill="${shade(PALETTE.cream, -0.12)}"/>
    <ellipse cx="${CX}" cy="${sideBottom + 14}" rx="255" ry="82" fill="#fff"/>
    <!-- cake side -->
    <path d="M${CX - RX} ${TOP_Y} v${H} a${RX} ${RY} 0 0 0 ${RX * 2} 0 v${-H} Z" fill="${shade(f, -0.08)}"/>
    ${state.border ? drawBorder(state.accent) : ""}
    <!-- cake top -->
    <ellipse cx="${CX}" cy="${TOP_Y}" rx="${RX}" ry="${RY}" fill="${f}"/>
    <ellipse cx="${CX}" cy="${TOP_Y}" rx="${RX}" ry="${RY}" fill="none" stroke="${shade(f, -0.1)}" stroke-width="2"/>
    <g transform="${TOP_TRANSFORM}">
      ${state.swirls ? drawSwirls(f) : ""}
      ${state.stars ? drawStars(f, state.accent) : ""}
      ${state.sprinkles ? drawSprinkles(f) : ""}
    </g>
    ${drawCandles(state)}
    <text x="${CX}" y="70" text-anchor="middle" font-family="${FONT}" font-weight="700" font-size="25" fill="${PALETTE.moss}">${esc(caption)}</text>
  `;

  const el = document.getElementById("cake");
  el.innerHTML = svg;
  el.classList.toggle("out", state.out);
}

// ---------- controls ----------
function makeSwatches(id, key) {
  const wrap = document.getElementById(id);
  Object.entries(PALETTE).forEach(([name, hex]) => {
    const b = document.createElement("button");
    b.className = "swatch";
    b.style.background = hex;
    b.title = name;
    b.setAttribute("aria-label", `${key}: ${name}`);
    b.setAttribute("aria-pressed", state[key] === hex);
    b.onclick = () => {
      state[key] = hex;
      wrap.querySelectorAll(".swatch").forEach((s) => s.setAttribute("aria-pressed", s === b));
      render();
    };
    wrap.appendChild(b);
  });
}
makeSwatches("frost", "frost");
makeSwatches("accent", "accent");
makeSwatches("candle", "candle");

["stars", "swirls", "sprinkles", "border"].forEach((k) => {
  document.getElementById(k).onchange = (e) => { state[k] = e.target.checked; render(); };
});

const countInput = document.getElementById("count");
function setCount(n) {
  state.count = Math.max(0, Math.min(9999999, n));
  countInput.value = state.count;
  render();
}
countInput.oninput = () => {
  const digits = countInput.value.replace(/\D/g, "");
  state.count = digits ? parseInt(digits, 10) : 0;
  countInput.value = digits;
  render();
};
document.getElementById("chips").onclick = (e) => {
  if (e.target.dataset.n) setCount(parseInt(e.target.dataset.n, 10));
};

document.getElementById("caption").oninput = (e) => { state.caption = e.target.value; render(); };

// celebration time!: blow out candles + confetti (press again to relight)
function confetti() {
  for (let i = 0; i < 60; i++) {
    const c = document.createElement("span");
    c.className = "confetti";
    c.style.left = Math.random() * 100 + "vw";
    c.style.background = COLORS[i % COLORS.length];
    c.style.animationDuration = 2 + Math.random() * 2 + "s";
    c.style.animationDelay = Math.random() * 0.5 + "s";
    document.body.appendChild(c);
    setTimeout(() => c.remove(), 4800);
  }
}

const panel = document.querySelector(".panel");
const relightWrap = document.getElementById("relightWrap");

function setOut(out) {
  state.out = out;
  document.getElementById("cake").classList.toggle("out", out);
  panel.hidden = out;            // hide settings when candles are out
  relightWrap.hidden = !out;     // show only the relight button
  if (out) confetti();
}

document.getElementById("wish").onclick = () => setOut(true);
document.getElementById("relight").onclick = () => setOut(false);


// save as PNG (great for posting to Instagram)
document.getElementById("save").onclick = () => {
  const svgEl = document.getElementById("cake");
  const xml = new XMLSerializer().serializeToString(svgEl);
  const styled = xml.replace(
    "<svg",
    `<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="1000"`
  );
  // flames are animated with CSS, so hide them in the export only if blown out
  const img = new Image();
  img.onload = () => {
    const canvas = document.createElement("canvas");
    canvas.width = 1200; canvas.height = 1000;
    const ctx = canvas.getContext("2d");
    ctx.fillStyle = PALETTE.cream;
    ctx.fillRect(0, 0, 1200, 1000);
    ctx.drawImage(img, 0, 0, 1200, 1000);
    const a = document.createElement("a");
    a.download = `cake-${state.count}.png`;
    a.href = canvas.toDataURL("image/png");
    a.click();
  };
  img.src = "data:image/svg+xml;charset=utf-8," + encodeURIComponent(styled);
};

render();