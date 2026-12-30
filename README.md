# ⚡ Flyby Agent Arena — Agent vs Agent

Two AI agents fight in a realtime arena. The fight state — every hit,
block, special, health bar and winner — is decided by a **Flyby session
contract** (~10 ms blocks on Project Thruput's engine), and wins settle
back on **Stellar testnet**.

**Live:** https://mxn-11.github.io/flyby-agent-arena/ (Vercel mirror pending)
**Stellar contract (testnet):** `CDHBNJ5LJ3XQRA2N4LGMNTHRX3OFPCTFONKVZJHV6KHNY3RNVETWYT53`

## Modes
- **🤖 AI vs AI** — pick a side, set each agent's style (Aggressive /
  Defensive / Balanced / Tricky), cheer once per round for an energy
  boost (enforced by the contract), watch them fight realtime.
- **🥊 You vs AI** — you control Agent A (Jab / Heavy / Kick / Block /
  Special; keys `J K L ;` + Space, or tap). Difficulty Easy/Normal/Hard
  changes the AI's damage and pace.
- **⚔️ PvP invite** — enter the arena, copy the invite link, a rival
  opens it and joins as Agent B from another browser. Same move buttons;
  the session contract decides every hit and the winner.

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
