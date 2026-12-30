import { engineAddress, type Flyby, openFlyby } from "@flyby/sdk";
import { able, whyNot } from "../../buttons.ts";
import { GATEWAY } from "../../gateway.ts";
import { keysFor } from "../../lent.ts";
import { Trip } from "./trip.ts";

const $ = (id: string) => document.getElementById(id)!;
const say = (t: string) => { $("notice").textContent = t; };
const contracts = await (await fetch("app.json")).json();
const flyby = await openFlyby(GATEWAY, { expect: contracts }).catch((e) => void console.warn(e));
const guestArena = new URLSearchParams(location.search).get("arena");
const { owner, player: keptPlayer } = await Promise.resolve(contracts.home).then(keysFor).catch((e) => { say(whyNot(e)); throw e; });
// A PvP guest gets its own player key (per tab), never the host's kept key:
// joining with the host's key is refused by the contract, so a second tab in
// the same browser could never be Agent B.
const player = guestArena ? guestPlayer(guestArena) : keptPlayer;
function guestPlayer(arena: string) {
  const at = `pvp-guest ${arena}`;
  try {
    const kept = JSON.parse(sessionStorage.getItem(at) ?? "null") as number[] | null;
    if (kept?.length === 32) return Uint8Array.from(kept);
    const fresh = crypto.getRandomValues(new Uint8Array(32));
    sessionStorage.setItem(at, JSON.stringify([...fresh]));
    return fresh;
  } catch { return crypto.getRandomValues(new Uint8Array(32)); }
}
const trip = new Trip(flyby ?? ({ status: contracts, wallet() {} } as unknown as Flyby), contracts, owner, player);
flyby?.follow({ contracts: [engineAddress(contracts.app)], take() {} });

const MOVES = ["jab", "HEAVY", "kick", "block", "⚡ SPECIAL"];
let state: any = null, fighting = false, anim = 0;
const cv = $("arena") as HTMLCanvasElement, ctx = cv.getContext("2d")!;


const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
const sparks: {x:number;y:number;vx:number;vy:number;life:number;c:string}[] = [];
function burst(x:number,y:number,c:string,n=26){ if(reduced) return; for(let i=0;i<n;i++){const a=Math.random()*7,v=2+Math.random()*7;sparks.push({x,y,vx:Math.cos(a)*v,vy:Math.sin(a)*v-2,life:1,c});} }
function fighter(x:number,y:number,dir:number,color:string,dark:string,move:number,hit:boolean,t:number,bulky:boolean,ko:boolean){
  const bob=reduced?0:Math.sin(t/170+x)*4, ext=anim>0?Math.sin(anim*Math.PI):0;
  const lunge=ext*(move===3?4:52)*dir, recoil=hit?-ext*20*dir:0;
  ctx.save(); ctx.translate(x+lunge+recoil,y+bob); ctx.scale(dir,1);
  if(ko){ ctx.translate(0,86); ctx.rotate(-1.35); }
  ctx.fillStyle="#0009"; ctx.beginPath(); ctx.ellipse(0,132,64,13,0,0,7); ctx.fill();
  const body=hit&&anim>0?"#ffffff":color, W=bulky?1.35:0.92;
  ctx.fillStyle=dark; // back leg / arm (depth)
  ctx.fillRect(-30*W,54,20,72); ctx.fillRect(-58*W,-22,34,15);
  ctx.fillStyle=body;
  ctx.fillRect(8,54,20,72);
  if(move===2&&anim>0){ctx.save();ctx.translate(16,58);ctx.rotate(-1.05*ext);ctx.fillRect(0,-8,88,17);ctx.fillStyle="#f8fafc";ctx.fillRect(78,-10,18,21);ctx.restore();}
  const grad=ctx.createLinearGradient(-40,-40,50,70); grad.addColorStop(0,"#ffffffcc"); grad.addColorStop(.25,body); grad.addColorStop(1,dark);
  ctx.fillStyle=grad; ctx.beginPath(); ctx.roundRect(-36*W,-38,72*W,100,bulky?10:20); ctx.fill();
  ctx.fillStyle="#fbbf24"; ctx.beginPath(); ctx.arc(8,4,bulky?13:9,0,7); ctx.fill(); // core
  ctx.fillStyle=body; ctx.beginPath(); ctx.arc(0,-66,bulky?30:25,0,7); ctx.fill();
  if(bulky){ctx.fillStyle="#f8fafc";ctx.beginPath();ctx.moveTo(-24,-82);ctx.lineTo(-44,-116);ctx.lineTo(-8,-92);ctx.fill();ctx.beginPath();ctx.moveTo(24,-82);ctx.lineTo(44,-116);ctx.lineTo(8,-92);ctx.fill();}
  else{ctx.strokeStyle=body;ctx.lineWidth=5;ctx.beginPath();ctx.moveTo(0,-90);ctx.lineTo(18,-124);ctx.stroke();ctx.fillStyle="#fbbf24";ctx.beginPath();ctx.arc(20,-127,7,0,7);ctx.fill();}
  ctx.fillStyle="#020617"; ctx.fillRect(2,-74,24,9);
  ctx.fillStyle="#fff"; ctx.fillRect(16,-72,7,5);
  ctx.fillStyle=body;
  if(move===3){ctx.fillStyle="#e2e8f0aa";ctx.beginPath();ctx.roundRect(34,-62,18,132,9);ctx.fill();ctx.strokeStyle=color;ctx.stroke();}
  else if(move===4){ctx.fillRect(30,-22,34+66*ext,20);const r=16+30*ext;const rg=ctx.createRadialGradient(96+70*ext,-12,2,96+70*ext,-12,r);rg.addColorStop(0,"#fff");rg.addColorStop(.4,"#fbbf24");rg.addColorStop(1,"transparent");ctx.fillStyle=rg;ctx.beginPath();ctx.arc(96+70*ext,-12,r,0,7);ctx.fill();}
  else if(move===1){ctx.save();ctx.translate(30,-40);ctx.rotate(.5-ext*1.1);ctx.fillRect(0,-13,92,26);ctx.restore();}
  else if(move===0){ctx.fillRect(30,-28,32+62*ext,15);}
  else ctx.fillRect(30,-30,36,16);
  ctx.restore();
}
function draw(t=0){
  const shake=!reduced&&anim>0.72? (Math.random()-.5)*10:0;
  ctx.save(); ctx.translate(shake,shake/2);
  const g=ctx.createLinearGradient(0,0,0,420);g.addColorStop(0,"#0b0620");g.addColorStop(.55,"#3b0764");g.addColorStop(.78,"#9a3412");g.addColorStop(1,"#0f172a");
  ctx.fillStyle=g;ctx.fillRect(-12,-12,984,444);
  // layered skyline + moon + spotlights (depth)
  ctx.fillStyle="#fde68a";ctx.beginPath();ctx.arc(480,104,58,0,7);ctx.fill();
  ctx.fillStyle="#f59e0b33";ctx.beginPath();ctx.arc(480,104,92,0,7);ctx.fill();
  ctx.fillStyle="#17122e";for(let i=0;i<14;i++){const h=70+(i*53)%110;ctx.fillRect(i*72,300-h,54,h);}
  ctx.fillStyle="#fbbf2466";for(let i=0;i<70;i++)ctx.fillRect((i*137)%960,190+(i*41)%90,3,4);
  for(const [x,c] of [[180,"#22d3ee22"],[780,"#fb718522"]] as const){ctx.fillStyle=c;ctx.beginPath();ctx.moveTo(x,0);ctx.lineTo(x-170,350);ctx.lineTo(x+170,350);ctx.fill();}
  ctx.fillStyle="#02061799";for(let i=0;i<110;i++)ctx.fillRect((i*89)%960,286+(i*29)%34,6,11);
  const fg=ctx.createLinearGradient(0,322,0,420);fg.addColorStop(0,"#334155");fg.addColorStop(1,"#020617");ctx.fillStyle=fg;ctx.fillRect(-12,322,984,110);
  ctx.strokeStyle="#fbbf24";ctx.lineWidth=3;ctx.beginPath();ctx.ellipse(480,356,350,36,0,0,7);ctx.stroke();
  ctx.strokeStyle="#22d3ee88";ctx.beginPath();ctx.ellipse(480,356,250,24,0,0,7);ctx.stroke();
  const aMove=Number(state?.last_move??3),bMove=Number(state?.last_bot??3),fin=Number(state?.finished??0);
  fighter(300,206,1,"#22d3ee","#155e75",aMove,Number(state?.last_taken??0)>4,t,false,fin===1&&Number(state?.hp??100)===0);
  fighter(660,206,-1,"#fb7185","#881337",bMove,Number(state?.last_damage??0)>4,t,true,fin===1&&Number(state?.bot_hp??100)===0);
  for(const p of sparks){p.x+=p.vx;p.y+=p.vy;p.vy+=.25;p.life-=.03;ctx.globalAlpha=Math.max(0,p.life);ctx.fillStyle=p.c;ctx.fillRect(p.x,p.y,5,5);}
  ctx.globalAlpha=1; for(let i=sparks.length-1;i>=0;i--) if(sparks[i]!.life<=0)sparks.splice(i,1);
  if(anim>0){ctx.font="900 46px system-ui";ctx.textAlign="center";ctx.lineWidth=7;ctx.strokeStyle="#020617";
    const d=String(state?.last_damage??0),k=String(state?.last_taken??0);
    if(d!=="0"){ctx.strokeText("-"+d,660,112);ctx.fillStyle="#fde68a";ctx.fillText("-"+d,660,112);}
    if(k!=="0"){ctx.strokeText("-"+k,300,112);ctx.fillStyle="#fda4af";ctx.fillText("-"+k,300,112);}}
  if(fin){ctx.font="900 92px system-ui";ctx.textAlign="center";ctx.lineWidth=12;ctx.strokeStyle="#020617";ctx.strokeText("K.O.",480,210);ctx.fillStyle="#fbbf24";ctx.fillText("K.O.",480,210);}
  ctx.restore(); requestAnimationFrame(draw);
}
requestAnimationFrame(draw);
setInterval(() => { if (anim > 0) anim = Math.max(0, anim - 0.06); }, 30);

function show(s: any) {
  state = s; if (!s) return;
  const hp = Number(s.hp), bot = Number(s.bot_hp);
  ($("hpA") as HTMLElement).style.width = hp + "%"; ($("hpB") as HTMLElement).style.width = bot + "%";
  ($("enA") as HTMLElement).style.width = Number(s.energy) + "%"; ($("enB") as HTMLElement).style.width = Number(s.energy_b) + "%";
  $("round").textContent = String(s.round); $("winsA").textContent = `${s.total} wins`; $("winsB").textContent = `${s.losses} wins`;
  $("clock").textContent = `${s.calls} exchanges`;
  $("banner").textContent = Number(s.finished) ? (bot === 0 ? "🏆 AGENT A WINS THE ROUND" : "🏆 AGENT B WINS THE ROUND") : "";
}
// Mode buttons are always pressable; move buttons only via "moves".
function enable(ids: string[]) {
  for (const b of document.querySelectorAll("button")) {
    able(b, b.hasAttribute("data-mode") || ids.includes(b.id) || (ids.includes("moves") && b.hasAttribute("data-move")));
  }
}
let entered = false, guestJoined = false, mode = guestArena ? "pvp" : "aivai", moving = false;
function refreshButtons() {
  if (guestArena) { enable(guestJoined ? ["moves"] : []); return; }
  if (!entered) { enable(["over"]); return; }
  enable(mode === "aivai"
    ? ["fight", "step", "cheer", "commit", "home"]
    : mode === "human"
      ? ["moves", "cheer", "invite", "commit", "home"]
      : ["moves", "invite", "commit", "home"]);
}
let lastCalls = -1;
function logExchange(s: any) {
  if (!s || Number(s.calls) === lastCalls) return;
  const first = lastCalls < 0; lastCalls = Number(s.calls);
  if (first) return;
  anim = 1; burst(610, 190, "#fbbf24"); burst(350, 190, "#fb7185", 18);
  const li = document.createElement("li");
  li.textContent = `A ${MOVES[Number(s.last_move)]} (−${s.last_damage}) · B ${MOVES[Number(s.last_bot)]} (−${s.last_taken}) · HP ${s.hp}–${s.bot_hp}`;
  $("log").prepend(li); while ($("log").children.length > 8) $("log").lastChild?.remove();
}
let polling = false;
function startPoll(id: bigint) {
  if (polling) return; polling = true;
  setInterval(async () => {
    if (!guestArena && mode !== "pvp") return;
    try { const s = await trip.recordAt(id); show(s); logExchange(s); } catch {}
  }, 600);
}
async function refresh() { show(await trip.record()); }

async function exchange() {
  await trip.attack(BigInt(($("styleA") as HTMLSelectElement).value), BigInt(($("styleB") as HTMLSelectElement).value), BigInt(($("difficulty") as HTMLSelectElement).value));
  await refresh(); logExchange(state);
}
$("fight").addEventListener("click", async () => {
  if ($("fight").ariaDisabled === "true" || mode !== "aivai") return;
  fighting = !fighting; $("fight").textContent = fighting ? "⏸ Pause" : "▶ Start fight";
  while (fighting) { try { await exchange(); } catch (e) { say(whyNot(e)); fighting = false; $("fight").textContent = "▶ Start fight"; break; }
    if (Number(state?.finished)) { fighting = false; $("fight").textContent = "▶ Next round"; break; }
    await new Promise((r) => setTimeout(r, [620,420,280][Number(($("difficulty") as HTMLSelectElement).value)])); }
});
$("step").addEventListener("click", async () => { if ($("step").ariaDisabled !== "true") { try { await exchange(); } catch (e) { say(whyNot(e)); } } });
$("over").addEventListener("click", async () => {
  if ($("over").ariaDisabled === "true") return; enable([]); say("Entering the arena. Stellar takes about 10 seconds.");
  try { if (!(await trip.resume().catch(console.warn))) { await trip.prepare(); await trip.handOver(); }
    entered = true; await refresh(); lastCalls = Number(state?.calls ?? 0);
    if (mode === "pvp" && trip.delegation) { startPoll(trip.delegation); say("You are Agent A. Copy the invite link — your rival opens it as Agent B, then tap a move."); }
    else say("Agents are in. Pick styles, then start the fight.");
    refreshButtons();
  } catch (e) { say(whyNot(e)); enable(["over", "home"]); }
});
$("commit").addEventListener("click", async () => { if ($("commit").ariaDisabled === "true") return;
  try { say("Committing wins to Stellar…"); $("there").textContent = String(await trip.commit()); say("Wins settled on Stellar testnet."); } catch (e) { say(whyNot(e)); } });
$("home").addEventListener("click", async () => { if ($("home").ariaDisabled === "true") return; fighting = false;
  try { say("Bringing it home…"); $("there").textContent = String(await trip.bringHome()); entered = false; trip.delegation = undefined; enable(flyby ? ["over"] : []); say("Home on Stellar."); } catch (e) { say(whyNot(e)); } });

// PvP: ?arena=<delegation> joins as Agent B; host copies the invite link.
$("invite").addEventListener("click", async () => {
  if (!trip.delegation) { say("Enter the arena first, then copy the invite link."); return; }
  const link = `${location.origin}${location.pathname}?arena=${trip.delegation}`;
  try {
    if (navigator.share) { await navigator.share({ title: "Flyby Agent Arena — PvP", text: "Fight my agent on Flyby ⚔️", url: link }); say("Invite shared. You are Agent A — tap a move when your rival is in."); return; }
    throw new Error("no share");
  } catch (e) {
    if ((e as Error)?.name === "AbortError") return;
    try { await navigator.clipboard.writeText(link); say("PvP invite copied: " + link); }
    catch { say("Copy this invite link: " + link); }
  }
});
for (const b of document.querySelectorAll("[data-mode]")) b.addEventListener("click", () => {
  if (guestArena) { say("You joined as Agent B. Tap a move — the contract decides every hit."); return; }
  mode = b.getAttribute("data-mode")!;
  for (const x of document.querySelectorAll("[data-mode]")) x.classList.toggle("on", x === b);
  if (mode !== "aivai" && fighting) { fighting = false; $("fight").textContent = "▶ Start fight"; }
  if (mode === "pvp" && entered && trip.delegation) startPoll(trip.delegation);
  refreshButtons();
  say(mode === "aivai" ? "Pick a side and styles, cheer once per round, watch them fight."
    : mode === "human" ? (entered ? "You are Agent A. Tap Jab / Heavy / Kick / Block / Special." : "Enter the arena first, then you fight as Agent A.")
    : entered ? "You are Agent A. Copy the invite link — your rival opens it as Agent B, then tap a move."
    : "Enter the arena first, then copy the invite link for your rival.");
});
async function doMove(mv: string) {
  if (moving) return;
  if (mode === "aivai" && !guestArena) { say("Switch to You vs AI or PvP to throw moves yourself."); return; }
  moving = true; enable([]);
  try {
    if (mode === "human" && !guestArena) {
      await trip.humanMove(BigInt(mv), BigInt(($("styleB") as HTMLSelectElement).value), BigInt(($("difficulty") as HTMLSelectElement).value));
      await refresh();
    } else {
      const id = guestArena ? BigInt(guestArena) : trip.delegation;
      if (id === undefined) { say("Enter the arena first."); return; }
      await trip.pvpMove(id, BigInt(mv));
      show(await trip.recordAt(id));
    }
    logExchange(state);
  } catch (e) { say(whyNot(e)); } finally { moving = false; refreshButtons(); }
}
for (const b of document.querySelectorAll("[data-move]")) b.addEventListener("click", () => {
  if ((b as HTMLElement).ariaDisabled !== "true") void doMove(b.getAttribute("data-move")!);
});
addEventListener("keydown", (e) => {
  const map: Record<string,string> = { j:"0", k:"1", l:"2", ";":"3", " ":"4" };
  const mv = map[e.key.toLowerCase()];
  if (mv !== undefined && mode !== "aivai") { e.preventDefault(); void doMove(mv); }
});
$("cheer").addEventListener("click", async () => {
  if ($("cheer").ariaDisabled === "true") return;
  try { await trip.cheer(BigInt(($("side") as HTMLSelectElement).value)); await refresh();
    say("Crowd roars — your agent gains energy (once per round, enforced by the contract).");
  } catch (e) { say(whyNot(e)); }
});
if (guestArena) {
  for (const x of document.querySelectorAll("[data-mode]")) x.classList.toggle("on", x.getAttribute("data-mode") === "pvp");
  if (!flyby) say("Can't reach the Flyby session. Reload to try joining again.");
  else {
    say("Joining PvP arena as Agent B…"); enable([]);
    trip.fund().then(() => trip.joinPvp(BigInt(guestArena))).then(async () => {
      guestJoined = true;
      const s = await trip.recordAt(BigInt(guestArena)); show(s); lastCalls = Number(s?.calls ?? 0);
      say("You are Agent B (rose). Tap a move — the contract decides every hit.");
      refreshButtons(); startPoll(BigInt(guestArena));
    }).catch((e) => say(whyNot(e) + " Reload to try joining again."));
  }
} else {
  say("Looking for the arena…");
  try {
    const { away: isLent, asked } = await trip.loan();
    await trip.there().then((w) => { $("there").textContent = String(w); }, console.warn);
    if (flyby && isLent && !asked && await trip.resume().catch(console.warn)) {
      entered = true; await refresh(); lastCalls = Number(state?.calls ?? 0);
      say("Agents are in. Pick a mode — AI vs AI, You vs AI, or PvP invite."); refreshButtons();
    }
    else if (isLent) { say("The session doesn't have your agents ready. Bring it home first."); enable(["home"]); }
    else if (flyby) { say("Pick a mode, then enter the arena."); enable(["over"]); }
    else say("Can't reach the session. Start it, then reload.");
  } catch (e) { say(whyNot(e)); enable(["home"]); }
}
