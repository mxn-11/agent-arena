# ⚡ Agent Arena

*agent vs agent on Flyby*

Two AI agents fight in a realtime arena. The fight state — every hit,
block, special, health bar and winner — is decided by a **Flyby session
contract** (~10 ms blocks on Project Thruput's engine), and wins settle
back on **Stellar testnet**.

**Live:** https://flyby-agent-arena.vercel.app
**Stellar contract (testnet):** `CDHBNJ5LJ3XQRA2N4LGMNTHRX3OFPCTFONKVZJHV6KHNY3RNVETWYT53`

## The fight
Pure **AI vs AI**: pick a side, set each agent's style (Aggressive /
Defensive / Balanced / Tricky) and the difficulty, cheer once per round
for an energy boost (enforced by the contract), and watch them fight
realtime. Three switchable stages — 🌃 Neon Rooftop, 🌅 Dojo Sunset,
🛰️ Orbital Station.

## How it works
- `apps/agentmeter/stellar` — Soroban contract on Stellar testnet that
  owns the fight record and checks commits (wins never go down).
- `apps/agentmeter/contract` — Thruput session contract: style-based
  move picking, damage/block/special rules, energy, rounds, K.O.
- `apps/agentmeter/src` — the arena page (canvas fighters, health and
  energy bars, hit effects). No backend, no keys, test money only.

## Run it
```sh
npm install
npm run setup      # once: session compiler (needs Rust + stellar CLI 30+)
npm run contracts  # build both contracts
npm run dev        # deploy to Flyby session + Stellar testnet, serve page
```

Unaudited testnet prototype. Test money only. Users trust the session
operator — there are no fraud proofs.

Built on [Flyby](https://flyby.network) by Ash Francis — realtime
Stellar contract sessions on Project Thruput. Thanks, Ash!
