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
// ---- Characters: ZIP the data courier vs BASTION the vault warden ----
const trails: { x: number; y: number; life: number }[] = [];
function limb(x:number,y:number,len:number,w:number,rot:number,c:string,tip?:string){
  ctx.save();ctx.translate(x,y);ctx.rotate(rot);ctx.fillStyle=c;
  ctx.beginPath();ctx.roundRect(0,-w/2,len,w,w/2);ctx.fill();
  if(tip){ctx.fillStyle=tip;ctx.beginPath();ctx.roundRect(len-6,-w/2-3,18,w+6,5);ctx.fill();}
  ctx.restore();
}
function pose(move:number,hit:boolean,ko:boolean,t:number,x:number,heavy:boolean){
  const {ext,wind}=strikeCurve();
  const idle=reduced||ko?0:Math.sin(t/(heavy?260:130)+x);
  return {ext,wind,idle,
    bob:idle*(heavy?2:6),
    sway:reduced||ko?0:Math.sin(t/(heavy?520:240)+x)*(heavy?3:9),
    step:reduced||ko?0:Math.sin(t/(heavy?260:130)+x+1.2)*(heavy?3:9),
    reach:move===3?0:move===2?(heavy?34:48):move===4?30:(heavy?44:62),
    lean:0};
}
function drawZip(x:number,y:number,move:number,hit:boolean,t:number,ko:boolean){
  const P=pose(move,hit,ko,t,x,false),{ext,wind,idle}=P;
  const lunge=(ext*P.reach-wind*20)+(hit?-ext*30:0);
  const flash=hit&&ext>.4;
  // light trail behind the courier
  if(!reduced&&!ko&&(ext>.15||Math.abs(P.sway)>6)) trails.push({x:x+P.sway+lunge-30,y:y-10+Math.random()*70,life:1});
  ctx.save();ctx.translate(x+P.sway+lunge,y+P.bob);
  ctx.fillStyle="#0009";ctx.beginPath();ctx.ellipse(0,134-P.bob,54,11,0,0,7);ctx.fill();
  if(ko){ctx.translate(0,86);ctx.rotate(-1.4);}else ctx.rotate(ext*.22-wind*.16+(hit?-ext*.32:0)+idle*.03);
  const suit=flash?"#ffffff":"#22d3ee",dark="#0e4a5e",accent="#fbbf24";
  // data scarf streaming behind
  ctx.strokeStyle=accent;ctx.lineWidth=7;ctx.lineCap="round";ctx.beginPath();
  const wave=reduced?0:Math.sin(t/90)*8;
  ctx.moveTo(-14,-58);ctx.quadraticCurveTo(-58,-66+wave,-92,-44+wave*1.6-ext*26);ctx.stroke();
  ctx.strokeStyle="#f59e0b88";ctx.lineWidth=4;ctx.beginPath();
  ctx.moveTo(-14,-48);ctx.quadraticCurveTo(-52,-40-wave,-84,-22-wave);ctx.stroke();
  // parcel backpack with glowing seal
  ctx.fillStyle=dark;ctx.beginPath();ctx.roundRect(-44,-52,30,44,6);ctx.fill();
  ctx.strokeStyle=accent;ctx.lineWidth=3;ctx.strokeRect(-44,-34,30,4);
  ctx.fillStyle=accent;ctx.beginPath();ctx.arc(-29,-30,5+(reduced?0:Math.sin(t/160)*1.5),0,7);ctx.fill();
  // legs: sprinter stance, kick extends long
  limb(-8,52,74,15,1.35+P.step/60,dark,"#e0f2fe");
  if(move===2&&(ext>0||wind>0)) limb(10,52,104,16,-.25*wind-ext*.5,suit,"#f8fafc");
  else limb(12,52,74,15,1.75-P.step/60,suit,"#f8fafc");
  // sleek tapered torso with glowing core ring
  const g=ctx.createLinearGradient(-30,-60,40,60);
  g.addColorStop(0,"#ecfeff");g.addColorStop(.3,suit);g.addColorStop(1,dark);
  ctx.fillStyle=g;ctx.beginPath();
  ctx.moveTo(-24,-56);ctx.lineTo(26,-48);ctx.lineTo(16,44);ctx.lineTo(-6,58);ctx.lineTo(-26,30);ctx.closePath();ctx.fill();
  ctx.strokeStyle=accent;ctx.lineWidth=4;
  ctx.beginPath();ctx.arc(4,-6,12+(reduced?0:Math.sin(t/150)*2),0,7);ctx.stroke();
  ctx.fillStyle="#fff7ed";ctx.beginPath();ctx.arc(4,-6,5,0,7);ctx.fill();
  ctx.fillStyle=dark;ctx.fillRect(-20,34,40,9); // belt
  ctx.fillStyle=accent;ctx.fillRect(2,34,10,9);
  // head: swept visor helmet + antenna fin
  ctx.fillStyle=suit;ctx.beginPath();ctx.arc(8,-78,23,0,7);ctx.fill();
  ctx.beginPath();ctx.moveTo(-12,-92);ctx.quadraticCurveTo(-34,-108,-44,-96);ctx.quadraticCurveTo(-26,-84,-12,-82);ctx.fill(); // fin
  const ant=reduced?0:Math.sin(t/120)*6;
  ctx.strokeStyle=suit;ctx.lineWidth=4;ctx.beginPath();ctx.moveTo(2,-98);ctx.quadraticCurveTo(8+ant,-116,20+ant,-128);ctx.stroke();
  ctx.fillStyle=accent;ctx.beginPath();ctx.arc(20+ant,-131,6,0,7);ctx.fill();
  ctx.fillStyle="#082f3a";ctx.beginPath();ctx.roundRect(2,-88,28,13,6);ctx.fill(); // visor
  ctx.fillStyle=flash?"#f87171":"#a5f3fc";ctx.fillRect(18,-84,9,5);
  // arms: rapid jab / overhead heavy / block shield / special orb
  limb(-18,-38,44,13,.7+idle*.15+wind*.6,dark,"#e0f2fe");
  if(move===3&&anim>0){
    const sh=.55+ext*.45;ctx.fillStyle="#a5f3fc99";ctx.beginPath();ctx.roundRect(38,-70*sh,15,146*sh,8);ctx.fill();
    ctx.strokeStyle=suit;ctx.lineWidth=3;ctx.stroke();limb(18,-30,30,14,.1,suit);
  }else if(move===4&&anim>0){
    limb(18,-34,44+40*ext,15,-.15,suit);
    const r=12+36*ext+wind*20,rg=ctx.createRadialGradient(76+52*ext,-40,2,76+52*ext,-40,r);
    rg.addColorStop(0,"#fff");rg.addColorStop(.4,accent);rg.addColorStop(1,"transparent");
    ctx.fillStyle=rg;ctx.beginPath();ctx.arc(76+52*ext,-40,r,0,7);ctx.fill();
  }else if(move===1&&anim>0){
    limb(18,-44,102,17,-1.15*wind+.5-ext*1.25,suit,"#f8fafc");
  }else if(move===0&&anim>0){
    limb(18,-36,44+72*ext-20*wind,14,-.05,suit,"#f8fafc");
    if(ext>.5&&!reduced)for(let i=0;i<3;i++){ctx.strokeStyle="#a5f3fc88";ctx.lineWidth=3;ctx.beginPath();ctx.moveTo(30,-52+i*14);ctx.lineTo(30+ext*86,-52+i*14);ctx.stroke();}
  }else{
    const guard=reduced?0:Math.sin(t/130+.6)*6;
    limb(18,-34+guard,42,14,-.35+idle*.1,suit,"#f8fafc");
  }
  ctx.restore();
}
function drawBastion(x:number,y:number,move:number,hit:boolean,t:number,ko:boolean){
  const P=pose(move,hit,ko,t,x,true),{ext,wind,idle}=P;
  const lunge=-(ext*P.reach-wind*12)+(hit?ext*16:0); // faces left, barely budges
  const flash=hit&&ext>.4;
  ctx.save();ctx.translate(x+P.sway+lunge,y+P.bob);ctx.scale(-1,1);
  ctx.fillStyle="#000a";ctx.beginPath();ctx.ellipse(0,136-P.bob,78,14,0,0,7);ctx.fill();
  if(ko){ctx.translate(0,92);ctx.rotate(-1.3);}else ctx.rotate(ext*.14-wind*.08+(hit?-ext*.12:0));
  const armor=flash?"#ffffff":"#fb7185",dark="#5b1024",steel="#3f3f46",gold="#fbbf24";
  // cape of chainmail behind
  ctx.fillStyle="#27272a";ctx.beginPath();
  ctx.moveTo(-38,-70);ctx.lineTo(-66,96);ctx.lineTo(-30,110);ctx.lineTo(-16,20);ctx.closePath();ctx.fill();
  ctx.strokeStyle="#52525b";ctx.lineWidth=2;
  for(let i=0;i<5;i++){ctx.beginPath();ctx.moveTo(-60+i*4,-10+i*22);ctx.lineTo(-24,-4+i*22);ctx.stroke();}
  // pillar legs with greaves
  limb(-20,58,76,24,1.5+P.step/80,steel,"#18181b");
  if(move===2&&(ext>0||wind>0)) limb(16,58,92,26,-.2*wind-ext*.42,armor,"#18181b");
  else limb(20,58,76,24,1.62-P.step/80,armor,"#18181b");
  // layered torso plates
  const g=ctx.createLinearGradient(-50,-60,60,70);
  g.addColorStop(0,"#ffe4e6");g.addColorStop(.25,armor);g.addColorStop(1,dark);
  ctx.fillStyle=g;ctx.beginPath();ctx.roundRect(-48,-52,96,112,14);ctx.fill();
  ctx.strokeStyle=dark;ctx.lineWidth=4;
  for(const yy of[-18,14,44]){ctx.beginPath();ctx.moveTo(-48,yy);ctx.lineTo(48,yy);ctx.stroke();}
  // vault-door chest: ring + dial spokes
  ctx.strokeStyle=gold;ctx.lineWidth=6;ctx.beginPath();ctx.arc(6,-2,27,0,7);ctx.stroke();
  ctx.strokeStyle="#92400e";ctx.lineWidth=4;
  const dial=reduced?0:t/1400;
  for(let i=0;i<4;i++){const a=dial+i*Math.PI/2;ctx.beginPath();ctx.moveTo(6,-2);ctx.lineTo(6+Math.cos(a)*24,-2+Math.sin(a)*24);ctx.stroke();}
  ctx.fillStyle=gold;ctx.beginPath();ctx.arc(6,-2,7,0,7);ctx.fill();
  // massive pauldron (back shoulder)
  ctx.fillStyle=steel;ctx.beginPath();ctx.arc(-42,-44,30,Math.PI*.7,Math.PI*1.95);ctx.fill();
  ctx.strokeStyle=gold;ctx.lineWidth=4;ctx.stroke();
  limb(-42,-30,52,22,.85+idle*.06+wind*.4,steel,"#18181b");
  // horned helm with slit visor + plume
  ctx.fillStyle=armor;ctx.beginPath();ctx.arc(4,-82,31,0,7);ctx.fill();
  ctx.fillStyle="#e7e5e4";
  ctx.beginPath();ctx.moveTo(-20,-100);ctx.quadraticCurveTo(-52,-128,-58,-96);ctx.quadraticCurveTo(-38,-92,-16,-86);ctx.fill();
  ctx.beginPath();ctx.moveTo(28,-100);ctx.quadraticCurveTo(58,-130,62,-94);ctx.quadraticCurveTo(44,-90,24,-86);ctx.fill();
  ctx.fillStyle=gold;ctx.beginPath();ctx.roundRect(-6,-122,20,16,5);ctx.fill(); // crest block
  ctx.fillStyle="#1c0a10";ctx.beginPath();ctx.roundRect(-2,-92,34,12,5);ctx.fill();
  ctx.fillStyle=flash?"#fff":"#fda4af";ctx.fillRect(20,-88,9,5);
  ctx.fillStyle=steel;ctx.fillRect(-8,-72,38,10); // jaw guard
  // striking arm: huge gauntlet
  if(move===3&&anim>0){
    const sh=.55+ext*.45;ctx.fillStyle="#e2e8f0bb";ctx.beginPath();ctx.roundRect(46,-76*sh,22,158*sh,10);ctx.fill();
    ctx.strokeStyle=gold;ctx.lineWidth=4;ctx.stroke();limb(30,-36,38,24,.05,armor,"#18181b");
  }else if(move===4&&anim>0){
    limb(30,-38,52+34*ext,26,-.1,armor,"#18181b");
    const r=14+40*ext+wind*22,rg=ctx.createRadialGradient(96+44*ext,-44,2,96+44*ext,-44,r);
    rg.addColorStop(0,"#fff");rg.addColorStop(.4,"#fb7185");rg.addColorStop(1,"transparent");
    ctx.fillStyle=rg;ctx.beginPath();ctx.arc(96+44*ext,-44,r,0,7);ctx.fill();
  }else if(move===1&&anim>0){
    limb(30,-52,108,30,-1.05*wind+.45-ext*1.2,armor,"#18181b");
    if(ext>.7&&!reduced)dust(x-120,344);
  }else if(move===0&&anim>0){
    limb(30,-40,52+58*ext-16*wind,24,-.02,armor,"#18181b");
  }else{
    const guard=reduced?0:Math.sin(t/260+.6)*3;
    limb(30,-38+guard,48,24,-.3+idle*.05,armor,"#18181b");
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
  drawZip(300, 206, aMove, Number(state?.last_taken ?? 0) > 4, t, fin === 1 && Number(state?.hp ?? 100) === 0);
  drawBastion(660, 206, bMove, Number(state?.last_damage ?? 0) > 4, t, fin === 1 && Number(state?.bot_hp ?? 100) === 0);
  for (const tr of trails) { tr.x -= 3.2; tr.life -= .045; ctx.globalAlpha = Math.max(0, tr.life) * .55; ctx.fillStyle = "#22d3ee"; ctx.fillRect(tr.x, tr.y, 26, 4); }
  ctx.globalAlpha = 1;
  for (let i = trails.length - 1; i >= 0; i--) if (trails[i]!.life <= 0) trails.splice(i, 1);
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
  $("banner").textContent = Number(s.finished) ? (bot === 0 ? "🏆 ZIP WINS THE ROUND" : "🏆 BASTION WINS THE ROUND") : "";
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
  li.textContent = `ZIP ${MOVES[Number(s.last_move)]} (−${s.last_damage}) · BASTION ${MOVES[Number(s.last_bot)]} (−${s.last_taken}) · HP ${s.hp}–${s.bot_hp}`;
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
