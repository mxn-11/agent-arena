//! Agent-vs-agent fight record: goes to the Flyby session and back.
//! Both contracts compile this file. `total` = rounds won by Agent A
//! (the monotonic score Stellar checks on commit).

super::record! {
    pub struct Count {
        pub total: u64,
        pub hp: u64,
        pub bot_hp: u64,
        pub losses: u64,
        pub round: u64,
        pub calls: u64,
        pub energy: u64,
        pub energy_b: u64,
        pub last_damage: u64,
        pub last_taken: u64,
        pub last_bot: u64,
        pub last_move: u64,
        pub finished: u64,
        pub cheered: u64,
    }
}

fn pick(style: u64, seed: u64, energy: u64, hp: u64) -> u64 {
    // Moves: 0 jab, 1 heavy, 2 kick, 3 block, 4 special.
    if energy >= 50 && seed % 3 != 0 { return 4; }
    match style {
        0 => [1, 2, 1, 0, 2][(seed % 5) as usize],          // aggressive
        1 => if hp < 35 && seed % 2 == 0 { 3 } else { [3, 0, 3, 2, 0][(seed % 5) as usize] }, // defensive
        3 => [0, 0, 2, 3, 0][(seed % 5) as usize],          // tricky / fast
        _ => [0, 2, 3, 1, 0][(seed % 5) as usize],          // balanced
    }
}

impl Count {
    pub fn new() -> Self {
        Self { total: 0, hp: 100, bot_hp: 100, losses: 0, round: 1, calls: 0, energy: 0, energy_b: 0, last_damage: 0, last_taken: 0, last_bot: 0, last_move: 0, finished: 0, cheered: 0 }
    }
    pub fn add(&mut self, amount: u64) { self.total += amount; }

    /// Legacy single move (tests): Agent A jabs a balanced Agent B.
    pub fn attack(&mut self, _mv: u64) { self.fight(2, 2, 1); }

    /// One exchange between two AI agents, decided here in the session contract.
    /// Styles: 0 aggressive, 1 defensive, 2 balanced, 3 tricky.
    pub fn fight(&mut self, style_a: u64, style_b: u64, difficulty: u64) {
        if self.finished == 1 {
            self.hp = 100; self.bot_hp = 100; self.round += 1; self.finished = 0; self.energy = 0; self.energy_b = 0; self.cheered = 0;
        }
        let seed_a = self.calls.wrapping_mul(7) + self.round * 3 + self.hp / 19;
        let seed_b = self.calls.wrapping_mul(11) + self.round * 5 + self.bot_hp / 23 + 2;
        let a = pick(style_a % 4, seed_a, self.energy, self.hp);
        let b = pick(style_b % 4, seed_b, self.energy_b, self.bot_hp);
        let base = [6u64, 14, 10, 0, 22];
        let mut dmg = base[a as usize];
        if b == 3 { dmg = if a == 2 { 5 } else { dmg / 4 }; }
        if a == 0 && b == 1 { dmg += 4; }
        let mut taken = base[b as usize];
        if a == 3 { taken = if taken > 0 { 1 } else { 0 }; }
        if b == 0 && a == 1 { taken += 3; }
        taken = taken * [70u64, 100, 140][core::cmp::min(difficulty, 2) as usize] / 100;
        if a == 4 { self.energy -= 50; }
        if b == 4 { self.energy_b -= 50; }
        self.energy = core::cmp::min(100, self.energy + dmg + 6);
        self.energy_b = core::cmp::min(100, self.energy_b + taken + 6);
        self.bot_hp = self.bot_hp.saturating_sub(dmg);
        self.hp = self.hp.saturating_sub(taken);
        self.calls += 1;
        self.last_damage = dmg; self.last_taken = taken; self.last_bot = b; self.last_move = a;
        if self.bot_hp == 0 && self.hp > 0 { self.total += 1; self.finished = 1; }
        else if self.hp == 0 { self.losses += 1; self.finished = 1; }
    }

    /// Crowd cheer: small energy boost, once per round, decided in contract.
    pub fn cheer(&mut self, side: u64) {
        if self.cheered == 1 || self.finished == 1 { return; }
        self.cheered = 1;
        if side == 0 { self.energy = core::cmp::min(100, self.energy + 30); }
        else { self.energy_b = core::cmp::min(100, self.energy_b + 30); }
    }

    /// Human (Agent A) vs AI (Agent B with a style + difficulty).
    pub fn human(&mut self, mv: u64, style_b: u64, difficulty: u64) {
        if self.finished == 1 { self.hp = 100; self.bot_hp = 100; self.round += 1; self.finished = 0; self.energy = 0; self.energy_b = 0; self.cheered = 0; }
        let a = core::cmp::min(mv, 4);
        let a = if a == 4 && self.energy < 50 { 0 } else { a };
        let seed_b = self.calls.wrapping_mul(11) + self.round * 5 + self.bot_hp / 23 + 2;
        let b = pick(style_b % 4, seed_b, self.energy_b, self.bot_hp);
        let base = [6u64, 14, 10, 0, 22];
        let mut dmg = base[a as usize];
        if b == 3 { dmg = if a == 2 { 5 } else { dmg / 4 }; }
        if a == 0 && b == 1 { dmg += 4; }
        let mut taken = base[b as usize];
        if a == 3 { taken = if taken > 0 { 1 } else { 0 }; }
        taken = taken * [70u64, 100, 140][core::cmp::min(difficulty, 2) as usize] / 100;
        if a == 4 { self.energy -= 50; }
        if b == 4 { self.energy_b -= 50; }
        self.energy = core::cmp::min(100, self.energy + dmg + 6);
        self.energy_b = core::cmp::min(100, self.energy_b + taken + 6);
        self.bot_hp = self.bot_hp.saturating_sub(dmg);
        self.hp = self.hp.saturating_sub(taken);
        self.calls += 1; self.last_damage = dmg; self.last_taken = taken; self.last_bot = b; self.last_move = a;
        if self.bot_hp == 0 && self.hp > 0 { self.total += 1; self.finished = 1; }
        else if self.hp == 0 { self.losses += 1; self.finished = 1; }
    }

    /// PvP: one human move. side 0 = Agent A, side 1 = Agent B.
    pub fn pvp(&mut self, mv: u64, side: u64) {
        if self.finished == 1 { self.hp = 100; self.bot_hp = 100; self.round += 1; self.finished = 0; self.energy = 0; self.energy_b = 0; self.cheered = 0; }
        let mv = core::cmp::min(mv, 4);
        let base = [6u64, 14, 10, 0, 22][mv as usize];
        self.calls += 1;
        if side == 0 {
            let mv = if mv == 4 && self.energy < 50 { 0 } else { mv };
            let mut dmg = [6u64, 14, 10, 0, 22][mv as usize];
            if self.last_bot == 3 { dmg = if mv == 2 { 5 } else { dmg / 4 }; }
            if mv == 4 { self.energy -= 50; }
            self.energy = core::cmp::min(100, self.energy + dmg + 6);
            self.bot_hp = self.bot_hp.saturating_sub(dmg);
            self.last_move = mv; self.last_damage = dmg; self.last_taken = 0;
        } else {
            let mv = if mv == 4 && self.energy_b < 50 { 0 } else { mv };
            let mut dmg = [6u64, 14, 10, 0, 22][mv as usize];
            if self.last_move == 3 { dmg = if mv == 2 { 5 } else { dmg / 4 }; }
            if mv == 4 { self.energy_b -= 50; }
            self.energy_b = core::cmp::min(100, self.energy_b + dmg + 6);
            self.hp = self.hp.saturating_sub(dmg);
            self.last_bot = mv; self.last_taken = dmg; self.last_damage = 0;
        }
        let _ = base;
        if self.bot_hp == 0 && self.hp > 0 { self.total += 1; self.finished = 1; }
        else if self.hp == 0 { self.losses += 1; self.finished = 1; }
    }
}
