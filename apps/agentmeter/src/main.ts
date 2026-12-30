import { engineAddress, type Flyby, openFlyby } from "@flyby/sdk";
import { able, whyNot } from "../../buttons.ts";
import { GATEWAY } from "../../gateway.ts";
import { keysFor } from "../../lent.ts";
import { Trip } from "./trip.ts";

const $ = (id: string) => document.getElementById(id)!;
const say = (t: string) => { $("notice").textContent = t; };
const contracts = await (await fetch("app.json")).json();
const flyby = await openFlyby(GATEWAY, { expect: contracts }).catch((e) => void console.warn(e));
const { owner, player } = await Promise.resolve(contracts.home).then(keysFor).catch((e) => { say(whyNot(e)); throw e; });
const trip = new Trip(flyby ?? ({ status: contracts, wallet() {} } as unknown as Flyby), contracts, owner, player);
flyby?.follow({ contracts: [engineAddress(contracts.app)], take() {} });

const MOVES = ["jab", "HEAVY", "kick", "block", "⚡ SPECIAL"];
let state: any = null, fighting = false, anim = 0, entered = false;
const cv = $("arena") as HTMLCanvasElement, ctx = cv.getContext("2d")!;
const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;

// ---- Stage backgrounds (switchable anytime, never touches the fight) ----
let stage = Math.min(2, Math.max(0, Number(localStorage.getItem("arena-stage") ?? 0) || 0));
function paintStageButtons() {
  for (const b of document.querySelectorAll("[data-stage]"))
    b.classList.toggle("on", Number(b.getAttribute("data-stage")) === stage);
}
for (const b of document.querySelectorAll("[data-stage]")) b.addEventListener("click", () => {
  stage = Number(b.getAttribute("data-stage"));
  try { localStorage.setItem("arena-stage", String(stage)); } catch {}
  paintStageButtons();
});
paintStageButtons();

function crowd(y: number, c: string, t: number) {
  ctx.fillStyle = c;
  for (let i = 0; i < 110; i++) {
    const hop = reduced ? 0 : Math.abs(Math.sin(t / 260 + i * 1.7)) * 5;
    ctx.fillRect((i * 89) % 960, y + (i * 29) % 30 - hop, 6, 11);
  }
}
function ringFloor(top: string, bottom: string, ring: string, inner: string) {
  const fg = ctx.createLinearGradient(0, 322, 0, 420);
  fg.addColorStop(0, top); fg.addColorStop(1, bottom);
  ctx.fillStyle = fg; ctx.fillRect(-12, 322, 984, 110);
  ctx.strokeStyle = ring; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.ellipse(480, 358, 350, 36, 0, 0, 7); ctx.stroke();
  ctx.strokeStyle = inner;
  ctx.beginPath(); ctx.ellipse(480, 358, 250, 24, 0, 0, 7); ctx.stroke();
}
function drawStage(t: number) {
  if (stage === 1) {
    // Dojo Sunset: big sun, torii silhouette, lanterns, wooden floor
    const g = ctx.createLinearGradient(0, 0, 0, 420);
    g.addColorStop(0, "#451a03"); g.addColorStop(.45, "#9a3412"); g.addColorStop(.75, "#f59e0b"); g.addColorStop(1, "#451a03");
    ctx.fillStyle = g; ctx.fillRect(-12, -12, 984, 444);
    ctx.fillStyle = "#fef3c7"; ctx.beginPath(); ctx.arc(480, 215, 105, 0, 7); ctx.fill();
    ctx.fillStyle = "#f59e0b55"; ctx.beginPath(); ctx.arc(480, 215, 150, 0, 7); ctx.fill();
    ctx.fillStyle = "#7c2d12"; // distant pagoda roofs
    for (const [x, w] of [[60, 170], [730, 180]] as const)
      for (let i = 0; i < 3; i++) { const ww = w - i * 34; ctx.beginPath(); ctx.moveTo(x + (w - ww) / 2 - 14, 300 - i * 52); ctx.lineTo(x + w / 2, 262 - i * 52); ctx.lineTo(x + (w + ww) / 2 + 14, 300 - i * 52); ctx.fill(); }
    ctx.fillStyle = "#431407"; // torii gate
    ctx.fillRect(330, 120, 300, 20); ctx.fillRect(352, 168, 256, 14);
    ctx.fillRect(372, 120, 22, 210); ctx.fillRect(566, 120, 22, 210); ctx.fillRect(469, 140, 22, 42);
    for (const x of [120, 840]) { // lanterns, gentle sway
      const sway = reduced ? 0 : Math.sin(t / 700 + x) * 4;
      ctx.strokeStyle = "#431407"; ctx.lineWidth = 3;
      ctx.beginPath(); ctx.moveTo(x, 60); ctx.lineTo(x + sway, 108); ctx.stroke();
      const lg = ctx.createRadialGradient(x + sway, 132, 4, x + sway, 132, 44);
      lg.addColorStop(0, "#fff7ed"); lg.addColorStop(.45, "#fdba74"); lg.addColorStop(1, "transparent");
      ctx.fillStyle = lg; ctx.beginPath(); ctx.arc(x + sway, 132, 44, 0, 7); ctx.fill();
      ctx.fillStyle = "#ea580c"; ctx.beginPath(); ctx.ellipse(x + sway, 132, 19, 25, 0, 0, 7); ctx.fill();
      ctx.strokeStyle = "#9a3412"; ctx.lineWidth = 2; ctx.stroke();
    }
    crowd(292, "#431407aa", t);
    ringFloor("#92400e", "#451a03", "#fde68a", "#fdba7488");
    ctx.strokeStyle = "#451a0388"; ctx.lineWidth = 2; // floor planks
    for (let i = 0; i < 9; i++) { ctx.beginPath(); ctx.moveTo(-12, 336 + i * 11); ctx.lineTo(972, 336 + i * 11); ctx.stroke(); }
  } else if (stage === 2) {
    // Orbital Station: stars, Earth curve, window frame, blinking beacons
    const g = ctx.createLinearGradient(0, 0, 0, 420);
    g.addColorStop(0, "#020617"); g.addColorStop(.7, "#0c1a3a"); g.addColorStop(1, "#111827");
    ctx.fillStyle = g; ctx.fillRect(-12, -12, 984, 444);
    for (let i = 0; i < 160; i++) {
      const tw = reduced ? .8 : .45 + .55 * Math.abs(Math.sin(t / 900 + i * 2.3));
      ctx.globalAlpha = tw; ctx.fillStyle = "#e0f2fe";
      ctx.fillRect((i * 173) % 960, (i * 97) % 280, i % 7 === 0 ? 3 : 2, i % 7 === 0 ? 3 : 2);
    }
    ctx.globalAlpha = 1;
    const eg = ctx.createRadialGradient(480, 760, 300, 480, 760, 560); // Earth limb
    eg.addColorStop(0, "#1d4ed8"); eg.addColorStop(.72, "#2563eb"); eg.addColorStop(.92, "#7dd3fc"); eg.addColorStop(1, "transparent");
    ctx.fillStyle = eg; ctx.beginPath(); ctx.arc(480, 760, 560, 0, 7); ctx.fill();
    ctx.fillStyle = "#ffffff2e";
    for (const [x, y, w] of [[300, 300, 150], [560, 282, 190], [430, 316, 120]] as const) {
      ctx.beginPath(); ctx.ellipse(x, y, w, 13, 0, 0, 7); ctx.fill();
    }
    ctx.strokeStyle = "#334155"; ctx.lineWidth = 26; ctx.strokeRect(-4, -4, 968, 428); // window frame
    ctx.strokeStyle = "#64748b"; ctx.lineWidth = 3; ctx.strokeRect(12, 12, 936, 396);
    for (const [x, y] of [[40, 40], [920, 40], [40, 300], [920, 300]] as const) {
      const on = reduced || Math.sin(t / 420 + x) > 0;
      ctx.fillStyle = on ? "#f87171" : "#7f1d1d";
      ctx.beginPath(); ctx.arc(x, y, 6, 0, 7); ctx.fill();
      if (on) { ctx.fillStyle = "#f8717144"; ctx.beginPath(); ctx.arc(x, y, 15, 0, 7); ctx.fill(); }
    }
    crowd(292, "#02061799", t);
    ringFloor("#1e293b", "#020617", "#7dd3fc", "#38bdf888");
    ctx.fillStyle = "#fbbf24"; // hazard ticks on the deck edge
    for (let i = 0; i < 24; i++) if (i % 2 === 0) ctx.fillRect(i * 40 + 4, 410, 22, 6);
  } else {
    // Neon Rooftop: moon, skyline, spotlights
    const g = ctx.createLinearGradient(0, 0, 0, 420);
    g.addColorStop(0, "#0b0620"); g.addColorStop(.55, "#3b0764"); g.addColorStop(.78, "#9a3412"); g.addColorStop(1, "#0f172a");
    ctx.fillStyle = g; ctx.fillRect(-12, -12, 984, 444);
    ctx.fillStyle = "#fde68a"; ctx.beginPath(); ctx.arc(480, 104, 58, 0, 7); ctx.fill();
    ctx.fillStyle = "#f59e0b33"; ctx.beginPath(); ctx.arc(480, 104, 92, 0, 7); ctx.fill();
    ctx.fillStyle = "#17122e";
    for (let i = 0; i < 14; i++) { const h = 70 + (i * 53) % 110; ctx.fillRect(i * 72, 300 - h, 54, h); }
    for (let i = 0; i < 70; i++) {
      ctx.fillStyle = i % 5 === 0 ? "#22d3ee88" : "#fbbf2466";
      ctx.fillRect((i * 137) % 960, 190 + (i * 41) % 90, 3, 4);
    }
    for (const [x, c] of [[180, "#22d3ee22"], [780, "#fb718522"]] as const) {
      const sweep = reduced ? 0 : Math.sin(t / 1600 + x) * 60;
      ctx.fillStyle = c; ctx.beginPath();
      ctx.moveTo(x, 0); ctx.lineTo(x - 170 + sweep, 350); ctx.lineTo(x + 170 + sweep, 350); ctx.fill();
    }
    crowd(286, "#02061799", t);
    ringFloor("#334155", "#020617", "#fbbf24", "#22d3ee88");
  }
}

// ---- Fighters: windup -> strike -> follow-through, footwork, recoil ----
const sparks: { x: number; y: number; vx: number; vy: number; life: number; c: string; s: number }[] = [];
function burst(x: number, y: number, c: string, n = 26, power = 7) {
  if (reduced) return;
  for (let i = 0; i < n; i++) {
    const a = Math.random() * 7, v = 2 + Math.random() * power;
    sparks.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 2, life: 1, c, s: 3 + Math.random() * 4 });
  }
}
function dust(x: number, y: number) {
  if (reduced) return;
  for (let i = 0; i < 10; i++)
    sparks.push({ x: x + (Math.random() - .5) * 70, y, vx: (Math.random() - .5) * 3, vy: -Math.random() * 1.6, life: .8, c: "#94a3b855", s: 6 + Math.random() * 7 });
}
// anim runs 1 -> 0. Phase: windup (pull back) then strike (fast out, slow back).
function strikeCurve() {
  if (anim <= 0) return { ext: 0, wind: 0 };
  const p = 1 - anim; // 0..1 progress
  if (p < 0.22) return { ext: 0, wind: Math.sin((p / 0.22) * Math.PI * .5) };
  const q = (p - 0.22) / 0.78;
  return { ext: Math.sin(Math.min(1, q * 1.15) * Math.PI * .62) * (1 - q * .25), wind: 0 };
}
function fighter(x: number, y: number, dir: number, color: string, dark: string, move: number, hit: boolean, t: number, bulky: boolean, ko: boolean) {
  const { ext, wind } = strikeCurve();
  const idle = reduced || ko ? 0 : Math.sin(t / 150 + x);
  const bob = idle * 4.5, sway = reduced || ko ? 0 : Math.sin(t / 310 + x) * 7; // footwork
  const reach = move === 3 ? 0 : move === 2 ? 40 : move === 4 ? 30 : 54;
  const lunge = (ext * reach - wind * 16) * dir;
  const recoil = hit ? -ext * 26 * dir : 0;
  const lean = (ext * (move === 1 ? .34 : .2) - wind * .14) * dir + (hit ? -ext * .3 * dir : 0);
  ctx.save(); ctx.translate(x + sway + lunge + recoil, y + bob); ctx.scale(dir, 1);
  ctx.fillStyle = "#0009"; ctx.beginPath(); ctx.ellipse(0, 134 - bob, 66, 13, 0, 0, 7); ctx.fill();
  if (ko) { ctx.translate(0, 88); ctx.rotate(-1.35); }
  else ctx.rotate(lean);
  const body = hit && ext > .4 ? "#ffffff" : color, W = bulky ? 1.35 : 0.92;
  const step = reduced || ko ? 0 : Math.sin(t / 150 + x + 1.2) * 7; // alternating feet
  ctx.fillStyle = dark; // back leg / arm (depth)
  ctx.save(); ctx.translate(-16 * W, 56); ctx.rotate((step - ext * 14) / 90); ctx.fillRect(-10, 0, 20, 72); ctx.restore();
  ctx.save(); ctx.translate(-30 * W, -22); ctx.rotate(idle * .12 + wind * .5); ctx.fillRect(-28, -7, 34, 15); ctx.restore();
  ctx.fillStyle = body; // front leg, extends into the kick
  if (move === 2 && (ext > 0 || wind > 0)) {
    ctx.save(); ctx.translate(14, 58); ctx.rotate(wind * .5 - ext * 1.12);
    ctx.fillRect(0, -9, 92, 18); ctx.fillStyle = "#f8fafc"; ctx.fillRect(82, -11, 20, 22); ctx.restore();
  } else {
    ctx.save(); ctx.translate(16, 56); ctx.rotate((-step + ext * 10) / 90); ctx.fillRect(-10, 0, 20, 72); ctx.restore();
  }
  const grad = ctx.createLinearGradient(-40, -40, 50, 70);
  grad.addColorStop(0, "#ffffffcc"); grad.addColorStop(.25, body); grad.addColorStop(1, dark);
  ctx.fillStyle = grad; ctx.beginPath(); ctx.roundRect(-36 * W, -38, 72 * W, 100, bulky ? 10 : 20); ctx.fill();
  const corePulse = reduced ? 0 : Math.sin(t / 200 + x) * 2;
  ctx.fillStyle = "#fbbf24"; ctx.beginPath(); ctx.arc(8, 4, (bulky ? 13 : 9) + corePulse, 0, 7); ctx.fill();
  ctx.fillStyle = body; ctx.beginPath(); ctx.arc(2 + ext * 8, -66, bulky ? 30 : 25, 0, 7); ctx.fill();
  if (bulky) {
    ctx.fillStyle = "#f8fafc";
    ctx.beginPath(); ctx.moveTo(-22, -82); ctx.lineTo(-44, -118); ctx.lineTo(-6, -92); ctx.fill();
    ctx.beginPath(); ctx.moveTo(26, -82); ctx.lineTo(48, -118); ctx.lineTo(10, -92); ctx.fill();
  } else {
    const ant = reduced ? 0 : Math.sin(t / 180 + x) * 5;
    ctx.strokeStyle = body; ctx.lineWidth = 5;
    ctx.beginPath(); ctx.moveTo(2, -90); ctx.quadraticCurveTo(10 + ant, -108, 20 + ant, -124); ctx.stroke();
    ctx.fillStyle = "#fbbf24"; ctx.beginPath(); ctx.arc(20 + ant, -127, 7, 0, 7); ctx.fill();
  }
  ctx.fillStyle = "#020617"; ctx.fillRect(4 + ext * 8, -74, 24, 9);
  ctx.fillStyle = hit && ext > .4 ? "#f87171" : "#fff"; ctx.fillRect(18 + ext * 8, -72, 7, 5);
  ctx.fillStyle = body; // striking arm, guard bob when idle
  const guard = reduced ? 0 : Math.sin(t / 150 + x + .6) * 5;
  if (move === 3 && anim > 0) {
    const sh = .55 + ext * .45;
    ctx.fillStyle = "#e2e8f0aa"; ctx.beginPath(); ctx.roundRect(36, -64 * sh, 18, 134 * sh, 9); ctx.fill();
    ctx.strokeStyle = color; ctx.lineWidth = 3; ctx.stroke();
    ctx.fillRect(24, -34, 20, 16);
  } else if (move === 4 && anim > 0) {
    ctx.fillRect(30, -22, 30 + 58 * ext, 20);
    const r = 12 + 34 * ext + wind * 18; // charges during windup, bursts on strike
    const rg = ctx.createRadialGradient(92 + 62 * ext, -12, 2, 92 + 62 * ext, -12, r);
    rg.addColorStop(0, "#fff"); rg.addColorStop(.4, "#fbbf24"); rg.addColorStop(1, "transparent");
    ctx.fillStyle = rg; ctx.beginPath(); ctx.arc(92 + 62 * ext, -12, r, 0, 7); ctx.fill();
  } else if (move === 1 && anim > 0) {
    ctx.save(); ctx.translate(30, -40); ctx.rotate(-.9 * wind + .55 - ext * 1.35);
    ctx.fillRect(0, -14, 96, 28); ctx.fillStyle = "#f8fafc"; ctx.fillRect(84, -15, 20, 30); ctx.restore();
  } else if (move === 0 && anim > 0) {
    ctx.fillRect(30, -28, 30 + 68 * ext - 18 * wind, 15);
    ctx.fillStyle = "#f8fafc"; ctx.fillRect(52 + 68 * ext - 18 * wind, -30, 16, 19);
  } else {
    ctx.save(); ctx.translate(28, -30 + guard); ctx.rotate(-.25 + idle * .08); ctx.fillRect(0, -8, 40, 16); ctx.restore();
  }
  ctx.restore();
}
function draw(t = 0) {
  const shake = !reduced && anim > 0.55 && anim < 0.85 ? (Math.random() - .5) * 9 : 0;
  ctx.save(); ctx.translate(shake, shake / 2);
  drawStage(t);
  const aMove = Number(state?.last_move ?? 3), bMove = Number(state?.last_bot ?? 3), fin = Number(state?.finished ?? 0);
  const { ext } = strikeCurve();
  if (ext > .55 && !reduced) { // speed lines behind the strike
    ctx.strokeStyle = "#ffffff33"; ctx.lineWidth = 3;
    for (let i = 0; i < 6; i++) {
      const y = 140 + i * 26;
      ctx.beginPath(); ctx.moveTo(360, y); ctx.lineTo(360 + ext * 130, y); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(600, y); ctx.lineTo(600 - ext * 130, y); ctx.stroke();
    }
  }
  fighter(300, 206, 1, "#22d3ee", "#155e75", aMove, Number(state?.last_taken ?? 0) > 4, t, false, fin === 1 && Number(state?.hp ?? 100) === 0);
  fighter(660, 206, -1, "#fb7185", "#881337", bMove, Number(state?.last_damage ?? 0) > 4, t, true, fin === 1 && Number(state?.bot_hp ?? 100) === 0);
  for (const p of sparks) {
    p.x += p.vx; p.y += p.vy; p.vy += .25; p.life -= .03;
    ctx.globalAlpha = Math.max(0, p.life); ctx.fillStyle = p.c; ctx.fillRect(p.x, p.y, p.s, p.s);
  }
  ctx.globalAlpha = 1;
  for (let i = sparks.length - 1; i >= 0; i--) if (sparks[i]!.life <= 0) sparks.splice(i, 1);
  if (anim > 0) {
    ctx.font = "900 46px system-ui"; ctx.textAlign = "center"; ctx.lineWidth = 7; ctx.strokeStyle = "#020617";
    const d = String(state?.last_damage ?? 0), k = String(state?.last_taken ?? 0);
    const rise = (1 - anim) * 34;
    if (d !== "0") { ctx.strokeText("-" + d, 660, 112 - rise); ctx.fillStyle = "#fde68a"; ctx.fillText("-" + d, 660, 112 - rise); }
    if (k !== "0") { ctx.strokeText("-" + k, 300, 112 - rise); ctx.fillStyle = "#fda4af"; ctx.fillText("-" + k, 300, 112 - rise); }
  }
  if (fin) {
    ctx.font = "900 92px system-ui"; ctx.textAlign = "center"; ctx.lineWidth = 12; ctx.strokeStyle = "#020617";
    ctx.strokeText("K.O.", 480, 210); ctx.fillStyle = "#fbbf24"; ctx.fillText("K.O.", 480, 210);
  }
  ctx.restore(); requestAnimationFrame(draw);
}
requestAnimationFrame(draw);
setInterval(() => { if (anim > 0) anim = Math.max(0, anim - 0.045); }, 30);

// ---- Fight flow: AI vs AI only ----
function show(s: any) {
  state = s; if (!s) return;
  const hp = Number(s.hp), bot = Number(s.bot_hp);
  ($("hpA") as HTMLElement).style.width = hp + "%"; ($("hpB") as HTMLElement).style.width = bot + "%";
  ($("enA") as HTMLElement).style.width = Number(s.energy) + "%"; ($("enB") as HTMLElement).style.width = Number(s.energy_b) + "%";
  $("round").textContent = String(s.round); $("winsA").textContent = `${s.total} wins`; $("winsB").textContent = `${s.losses} wins`;
  $("clock").textContent = `${s.calls} exchanges`;
  $("banner").textContent = Number(s.finished) ? (bot === 0 ? "🏆 AGENT A WINS THE ROUND" : "🏆 AGENT B WINS THE ROUND") : "";
}
function enable(ids: string[]) {
  for (const b of document.querySelectorAll("button"))
    able(b, b.hasAttribute("data-stage") || ids.includes(b.id));
}
function refreshButtons() {
  enable(entered ? ["fight", "step", "cheer", "commit", "home"] : ["over"]);
}
let lastCalls = -1;
function logExchange(s: any) {
  if (!s || Number(s.calls) === lastCalls) return;
  const first = lastCalls < 0; lastCalls = Number(s.calls);
  if (first) return;
  anim = 1;
  const big = Math.max(Number(s.last_damage ?? 0), Number(s.last_taken ?? 0)) >= 14;
  burst(610, 190, "#fbbf24", big ? 42 : 26, big ? 10 : 7);
  burst(350, 190, "#fb7185", big ? 30 : 18, big ? 9 : 7);
  dust(300, 344); dust(660, 344);
  const li = document.createElement("li");
  li.textContent = `A ${MOVES[Number(s.last_move)]} (−${s.last_damage}) · B ${MOVES[Number(s.last_bot)]} (−${s.last_taken}) · HP ${s.hp}–${s.bot_hp}`;
  $("log").prepend(li); while ($("log").children.length > 8) $("log").lastChild?.remove();
}
async function refresh() { show(await trip.record()); }
async function exchange() {
  await trip.attack(BigInt(($("styleA") as HTMLSelectElement).value), BigInt(($("styleB") as HTMLSelectElement).value), BigInt(($("difficulty") as HTMLSelectElement).value));
  await refresh(); logExchange(state);
}
$("fight").addEventListener("click", async () => {
  if ($("fight").ariaDisabled === "true") return;
  fighting = !fighting; $("fight").textContent = fighting ? "⏸ Pause" : "▶ Start fight";
  while (fighting) {
    try { await exchange(); } catch (e) { say(whyNot(e)); fighting = false; $("fight").textContent = "▶ Start fight"; break; }
    if (Number(state?.finished)) { fighting = false; $("fight").textContent = "▶ Next round"; break; }
    await new Promise((r) => setTimeout(r, [720, 520, 380][Number(($("difficulty") as HTMLSelectElement).value)]));
  }
});
$("step").addEventListener("click", async () => { if ($("step").ariaDisabled !== "true") { try { await exchange(); } catch (e) { say(whyNot(e)); } } });
$("over").addEventListener("click", async () => {
  if ($("over").ariaDisabled === "true") return; enable([]); say("Entering the arena. Stellar takes about 10 seconds.");
  try {
    if (!(await trip.resume().catch(console.warn))) { await trip.prepare(); await trip.handOver(); }
    entered = true; await refresh(); lastCalls = Number(state?.calls ?? 0);
    say("Agents are in. Pick a side and styles, then start the fight.");
    refreshButtons();
  } catch (e) { say(whyNot(e)); enable(["over", "home"]); }
});
$("cheer").addEventListener("click", async () => {
  if ($("cheer").ariaDisabled === "true") return;
  try {
    await trip.cheer(BigInt(($("side") as HTMLSelectElement).value)); await refresh();
    burst(Number(($("side") as HTMLSelectElement).value) === 0 ? 300 : 660, 150, "#fbbf24", 34, 8);
    say("Crowd roars — your agent gains energy (once per round, enforced by the contract).");
  } catch (e) { say(whyNot(e)); }
});
$("commit").addEventListener("click", async () => {
  if ($("commit").ariaDisabled === "true") return;
  try { say("Committing wins to Stellar…"); $("there").textContent = String(await trip.commit()); say("Wins settled on Stellar testnet."); }
  catch (e) { say(whyNot(e)); }
});
$("home").addEventListener("click", async () => {
  if ($("home").ariaDisabled === "true") return; fighting = false;
  try { say("Bringing it home…"); $("there").textContent = String(await trip.bringHome()); entered = false; trip.delegation = undefined; enable(flyby ? ["over"] : []); say("Home on Stellar."); }
  catch (e) { say(whyNot(e)); }
});

say("Looking for the arena…");
try {
  const { away: isLent, asked } = await trip.loan();
  await trip.there().then((w) => { $("there").textContent = String(w); }, console.warn);
  if (flyby && isLent && !asked && await trip.resume().catch(console.warn)) {
    entered = true; await refresh(); lastCalls = Number(state?.calls ?? 0);
    say("Agents are in. Pick a side and styles, then start the fight."); refreshButtons();
  }
  else if (isLent) { say("The session doesn't have your agents ready. Bring it home first."); enable(["home"]); }
  else if (flyby) { say("Pick a side and styles, then enter the arena."); enable(["over"]); }
  else say("Can't reach the session. Start it, then reload.");
} catch (e) { say(whyNot(e)); enable(["home"]); }
