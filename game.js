(() => {
  'use strict';

  // ---------- DOM ----------
  const canvas = document.getElementById('gameCanvas');
  const ctx = canvas.getContext('2d');

  const hudTop = document.getElementById('hud-top');
  const hudBottom = document.getElementById('hud-bottom');
  const titleScreen = document.getElementById('title-screen');
  const pauseScreen = document.getElementById('pause-screen');
  const victoryScreen = document.getElementById('victory-screen');
  const gameoverScreen = document.getElementById('gameover-screen');

  const hpBar = document.getElementById('hp-bar');
  const hpText = document.getElementById('hp-text');
  const beaconBar = document.getElementById('beacon-bar');
  const beaconText = document.getElementById('beacon-text');
  const phaseLabel = document.getElementById('phase-label');
  const waveText = document.getElementById('wave-text');
  const waveTimer = document.getElementById('wave-timer');
  const envTimer = document.getElementById('env-timer');
  const goldText = document.getElementById('gold-text');
  const woodText = document.getElementById('wood-text');
  const stoneText = document.getElementById('stone-text');
  const scoreText = document.getElementById('score-text');
  const upgDmgCostEl = document.getElementById('upg-dmg-cost');
  const upgSpdCostEl = document.getElementById('upg-spd-cost');
  const bestScoreTitle = document.getElementById('best-score-title');

  const testAttackBtn = document.getElementById('test-attack-btn');
  const muteBtn = document.getElementById('mute-btn');
  const pauseBtn = document.getElementById('pause-btn');
  const startBtn = document.getElementById('start-btn');
  const menuMain = document.getElementById('menu-main');
  const menuLevels = document.getElementById('menu-levels');
  const menuInstructions = document.getElementById('menu-instructions');
  const openLevelsBtn = document.getElementById('open-levels-btn');
  const openInstructionsBtn = document.getElementById('open-instructions-btn');
  const levelsBackBtn = document.getElementById('levels-back-btn');
  const instructionsBackBtn = document.getElementById('instructions-back-btn');
  const levelTrainBtn = document.getElementById('level-train-btn');
  const levelNormalBtn = document.getElementById('level-normal-btn');
  const levelHardBtn = document.getElementById('level-hard-btn');
  const resumeBtn = document.getElementById('resume-btn');
  const restartPauseBtn = document.getElementById('restart-pause-btn');
  const restartBtn = document.getElementById('restart-btn');
  const upgDmgBtn = document.getElementById('upg-dmg-btn');
  const upgSpdBtn = document.getElementById('upg-spd-btn');
  const buildBtns = Array.from(document.querySelectorAll('.build-btn[data-tool]'));

  const nextLevelBtn = document.getElementById('next-level-btn');
  const vicRestartBtn = document.getElementById('vic-restart-btn');
  const pauseMenuBtn = document.getElementById('pause-menu-btn');
  const vicMenuBtn = document.getElementById('vic-menu-btn');
  const goMenuBtn = document.getElementById('go-menu-btn');
  const vicLevel = document.getElementById('vic-level');
  const vicKills = document.getElementById('vic-kills');
  const vicScore = document.getElementById('vic-score');
  const vicBest = document.getElementById('vic-best');
  const victorySubtitle = document.getElementById('victory-subtitle');

  const finalWave = document.getElementById('final-wave');
  const finalKills = document.getElementById('final-kills');
  const finalScore = document.getElementById('final-score');
  const finalBest = document.getElementById('final-best');
  const gameoverReason = document.getElementById('gameover-reason');

  // ---------- Audio (Web Audio API) ----------
  let audioCtx = null;
  let muted = false;

  function ensureAudio() {
    if (!audioCtx && (window.AudioContext || window.webkitAudioContext)) {
      audioCtx = new (window.AudioContext || window.webkitAudioContext)();
    }
    if (audioCtx && audioCtx.state === 'suspended') {
      audioCtx.resume().catch(() => {});
    }
  }

  function playSound(type) {
    if (muted || !audioCtx) return;
    const now = audioCtx.currentTime;
    const osc = audioCtx.createOscillator();
    const gain = audioCtx.createGain();
    osc.connect(gain);
    gain.connect(audioCtx.destination);

    if (type === 'shoot') {
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(520, now);
      osc.frequency.exponentialRampToValueAtTime(190, now + 0.08);
      gain.gain.setValueAtTime(0.08, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.09);
      osc.start(now);
      osc.stop(now + 0.09);
    } else if (type === 'hit') {
      osc.type = 'square';
      osc.frequency.setValueAtTime(170, now);
      osc.frequency.exponentialRampToValueAtTime(70, now + 0.06);
      gain.gain.setValueAtTime(0.05, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.07);
      osc.start(now);
      osc.stop(now + 0.07);
    } else if (type === 'boom') {
      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(120, now);
      osc.frequency.exponentialRampToValueAtTime(34, now + 0.25);
      gain.gain.setValueAtTime(0.14, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.26);
      osc.start(now);
      osc.stop(now + 0.26);
    } else if (type === 'build') {
      osc.type = 'sine';
      osc.frequency.setValueAtTime(300, now);
      osc.frequency.exponentialRampToValueAtTime(560, now + 0.11);
      gain.gain.setValueAtTime(0.1, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.12);
      osc.start(now);
      osc.stop(now + 0.12);
    } else if (type === 'wave') {
      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(180, now);
      osc.frequency.setValueAtTime(220, now + 0.18);
      osc.frequency.exponentialRampToValueAtTime(160, now + 0.5);
      gain.gain.setValueAtTime(0.08, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.52);
      osc.start(now);
      osc.stop(now + 0.52);
    } else if (type === 'chop') {
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(210, now);
      osc.frequency.exponentialRampToValueAtTime(95, now + 0.07);
      gain.gain.setValueAtTime(0.1, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.08);
      osc.start(now);
      osc.stop(now + 0.08);
    } else if (type === 'victory') {
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(523.25, now);
      osc.frequency.setValueAtTime(659.25, now + 0.12);
      osc.frequency.setValueAtTime(783.99, now + 0.24);
      osc.frequency.setValueAtTime(1046.5, now + 0.36);
      gain.gain.setValueAtTime(0.11, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.65);
      osc.start(now);
      osc.stop(now + 0.66);
    } else if (type === 'gameover') {
      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(240, now);
      osc.frequency.exponentialRampToValueAtTime(65, now + 0.65);
      gain.gain.setValueAtTime(0.12, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.7);
      osc.start(now);
      osc.stop(now + 0.7);
    }
  }

  // ---------- Constants ----------
  const STORAGE_KEY = 'island_defense_best_score';
  const ISLAND_RADIUS = 330;
  const SAND_RADIUS = 385;
  const PLAYABLE_RADIUS = ISLAND_RADIUS + 20;
  const COSTS = {
    wall: { gold: 0, wood: 10, stone: 5 },
    barricade: { gold: 8, wood: 10, stone: 6 },
    archer: { gold: 15, wood: 12, stone: 10 },
    cannon: { gold: 35, wood: 18, stone: 20 },
    repair: { gold: 15, wood: 10, stone: 0 },
  };

  // ---------- State ----------
  let width = 1280;
  let height = 720;
  let dpr = 1;
  let mode = 'title'; // 'title' | 'playing' | 'paused' | 'gameover'
  let difficulty = 'normal'; // 'normal' | 'training'
  let time = 0;
  let lastFrame = 0;
  let shake = 0;
  let bestScore = Number(localStorage.getItem(STORAGE_KEY) || 0);
  bestScoreTitle.textContent = String(bestScore);

  const keys = new Set();
  const mouse = { x: 0, y: 0, worldX: 0, worldY: 0, down: false };
  let activeTool = 'shoot';

  let state = null;

  function makeInitialState() {
    const isTraining = difficulty === 'training';
    const isHard = difficulty === 'hard';
    const treeCount = isHard ? 9 : 16;
    const rockCount = isHard ? 14 : 12;
    const trees = [];
    for (let i = 0; i < treeCount; i++) {
      const angle = (i / treeCount) * Math.PI * 2 + (Math.random() - 0.5) * 0.25;
      const dist = isHard ? 185 + Math.random() * 95 : 135 + Math.random() * 145;
      trees.push({
        x: Math.cos(angle) * dist,
        y: Math.sin(angle) * dist,
        r: 18,
        wood: isHard ? 10 : 15,
        maxWood: isHard ? 10 : 15,
        regrow: 0,
        swayOffset: Math.random() * Math.PI * 2,
      });
    }

    const rocks = [];
    for (let i = 0; i < rockCount; i++) {
      const angle = (i / rockCount) * Math.PI * 2 + (Math.random() - 0.5) * 0.35;
      const dist = isHard
        ? (i < 8 ? 140 + Math.random() * 140 : ISLAND_RADIUS - 12 + Math.random() * 32)
        : (i < 5 ? ISLAND_RADIUS - 6 + Math.random() * 44 : 110 + Math.random() * 175);
      rocks.push({
        x: Math.cos(angle) * dist,
        y: Math.sin(angle) * dist,
        r: isHard ? 12 + Math.random() * 10 : 9 + Math.random() * 10,
        rot: Math.random() * Math.PI,
        coastal: isHard ? i >= 8 : i < 5,
        stone: isHard ? 8 : 12,
        maxStone: isHard ? 8 : 12,
        regrow: 0,
      });
    }

    // Decorative grass tufts & wildflowers
    const flowers = [];
    const flowerColors = ['#f472b6', '#facc15', '#fb923c', '#f8fafc', '#c084fc'];
    for (let i = 0; i < 42; i++) {
      const a = Math.random() * Math.PI * 2;
      const d = 58 + Math.random() * (ISLAND_RADIUS - 78);
      flowers.push({
        x: Math.cos(a) * d,
        y: Math.sin(a) * d,
        r: 2.5 + Math.random() * 2.5,
        color: flowerColors[i % flowerColors.length],
        isGrass: Math.random() < 0.45,
      });
    }

    // Beach seashells & starfish
    const shells = [];
    const shellColors = ['#fda4af', '#fef08a', '#fed7aa', '#fb7185'];
    for (let i = 0; i < 18; i++) {
      const a = Math.random() * Math.PI * 2;
      const d = ISLAND_RADIUS + 14 + Math.random() * (SAND_RADIUS - ISLAND_RADIUS - 28);
      shells.push({
        x: Math.cos(a) * d,
        y: Math.sin(a) * d,
        r: 4 + Math.random() * 3,
        rot: Math.random() * Math.PI * 2,
        color: shellColors[i % shellColors.length],
      });
    }

    // Ambient ocean sparkles
    const sparkles = [];
    for (let i = 0; i < 36; i++) {
      const a = Math.random() * Math.PI * 2;
      const d = SAND_RADIUS + 35 + Math.random() * 380;
      sparkles.push({
        x: Math.cos(a) * d,
        y: Math.sin(a) * d,
        phase: Math.random() * Math.PI * 2,
        size: 1.5 + Math.random() * 2.5,
      });
    }

    // Soft drifting clouds
    const clouds = [];
    for (let i = 0; i < 6; i++) {
      clouds.push({
        x: (Math.random() - 0.5) * 1400,
        y: (Math.random() - 0.5) * 900,
        scale: 0.7 + Math.random() * 0.7,
        speed: 10 + Math.random() * 14,
      });
    }

    // Shifting defensive bastion platforms
    const platforms = [];
    for (let i = 0; i < 3; i++) {
      const baseAngle = (i / 3) * Math.PI * 2;
      platforms.push({
        baseAngle,
        orbitRadius: 215,
        angle: baseAngle,
        x: Math.cos(baseAngle) * 215,
        y: Math.sin(baseAngle) * 215,
        r: 34,
        speed: (i % 2 === 0 ? 1 : -1) * 0.16,
      });
    }

    return {
      player: {
        x: 0,
        y: 65,
        vx: 0,
        vy: 0,
        r: 14,
        angle: -Math.PI / 2,
        hp: 100,
        maxHp: 100,
        speed: 205,
        dashCd: 0,
        dashTimer: 0,
        dashVx: 0,
        dashVy: 0,
        shootCd: 0,
        bowRecoil: 0,
        walkPhase: 0,
        speedRatio: 0,
        damage: 22,
        fireRate: 0.28, // seconds per shot
        hitFlash: 0,
        trail: [],
      },
      beacon: {
        x: 0,
        y: 0,
        r: 26,
        hp: 200,
        maxHp: 200,
        hitFlash: 0,
      },
      gold: isTraining ? 120 : isHard ? 25 : 40,
      wood: isTraining ? 80 : isHard ? 15 : 25,
      stone: isTraining ? 60 : isHard ? 10 : 20,
      score: 0,
      kills: 0,
      level: 1,
      wave: 1,
      maxWaves: isTraining ? 3 : isHard ? 6 : 5,
      phase: 'prep', // 'prep' | 'wave'
      prepTimer: isTraining ? 25 : isHard ? 6 : 8,
      toSpawn: 0,
      spawnTimer: 0,
      dmgLevel: 1,
      spdLevel: 1,
      dmgCost: 30,
      spdCost: 30,
      enemies: [],
      projectiles: [],
      structures: [],
      trees,
      rocks,
      platforms,
      flowers,
      shells,
      sparkles,
      clouds,
      particles: [],
      floaters: [],
      ripples: [],
      lightningStrikes: [],
      tidalWaves: [],
      meteors: [],
      stormTimer: isTraining ? 12 : 6,
      tidalTimer: isTraining ? 18 : 10,
      meteorTimer: isTraining ? 22 : isHard ? 9 : 14,
      nightFactor: 0,
    };
  }

  // ---------- Resize ----------
  function resize() {
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    width = window.innerWidth;
    height = window.innerHeight;
    canvas.width = Math.floor(width * dpr);
    canvas.height = Math.floor(height * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }
  window.addEventListener('resize', resize);
  resize();

  function updateMouseWorld() {
    mouse.worldX = mouse.x - width / 2;
    mouse.worldY = mouse.y - height / 2;
  }

  // ---------- Helpers ----------
  function dist(ax, ay, bx, by) {
    return Math.hypot(bx - ax, by - ay);
  }

  function clamp(v, min, max) {
    return Math.max(min, Math.min(max, v));
  }

  function addFloater(x, y, text, color = '#fde047') {
    state.floaters.push({ x, y, text, color, life: 0.9, maxLife: 0.9 });
  }

  function spawnParticles(x, y, color, count = 8, speed = 110) {
    for (let i = 0; i < count; i++) {
      const a = Math.random() * Math.PI * 2;
      const s = speed * (0.4 + Math.random() * 0.8);
      state.particles.push({
        x,
        y,
        vx: Math.cos(a) * s,
        vy: Math.sin(a) * s,
        r: 2 + Math.random() * 3.5,
        color,
        life: 0.35 + Math.random() * 0.25,
        maxLife: 0.6,
      });
    }
  }

  function canAfford(cost) {
    return (
      state.gold >= (cost.gold || 0) &&
      state.wood >= (cost.wood || 0) &&
      state.stone >= (cost.stone || 0)
    );
  }

  function spend(cost) {
    state.gold -= cost.gold || 0;
    state.wood -= cost.wood || 0;
    state.stone -= cost.stone || 0;
  }

  function setTool(tool) {
    activeTool = tool;
    buildBtns.forEach((b) => {
      b.classList.toggle('active', b.dataset.tool === tool);
    });
  }

  function syncHud() {
    if (!state) return;
    const p = state.player;
    const b = state.beacon;
    hpBar.style.width = `${clamp((p.hp / p.maxHp) * 100, 0, 100)}%`;
    hpText.textContent = Math.ceil(p.hp);
    beaconBar.style.width = `${clamp((b.hp / b.maxHp) * 100, 0, 100)}%`;
    beaconText.textContent = Math.ceil(b.hp);
    goldText.textContent = state.gold;
    woodText.textContent = state.wood;
    stoneText.textContent = state.stone;
    scoreText.textContent = state.score;
    waveText.textContent = `LVL ${state.level} • WAVE ${state.wave}/${state.maxWaves}`;
    upgDmgCostEl.textContent = `${state.dmgCost}G`;
    upgSpdCostEl.textContent = `${state.spdCost}G`;

    if (state.phase === 'prep') {
      phaseLabel.textContent = 'DAY';
      phaseLabel.classList.remove('night');
      waveTimer.textContent = `Prepare Defenses: ${Math.ceil(state.prepTimer)}s`;
      envTimer.textContent = `Next Attack in ${Math.ceil(state.prepTimer)}s`;
      envTimer.style.color = state.prepTimer <= 3 ? '#fca5a5' : '#fde68a';
    } else {
      phaseLabel.textContent = 'NIGHT';
      phaseLabel.classList.add('night');
      waveTimer.textContent = `Enemies: ${state.enemies.length + state.toSpawn}`;
      const wt = Math.max(0, Math.ceil(state.tidalTimer));
      const st = Math.max(0, Math.ceil(state.stormTimer));
      const mt = Math.max(0, Math.ceil(state.meteorTimer));
      const showMeteor = state.wave >= 2 || difficulty === 'hard';
      envTimer.textContent = showMeteor
        ? `🌊 ${wt}s  •  ⚡ ${st}s  •  🔥 ${mt}s`
        : `🌊 ${wt}s  •  ⚡ ${st}s`;
      envTimer.style.color = (wt <= 3 || st <= 2 || (showMeteor && mt <= 3)) ? '#fca5a5' : '#bae6fd';
    }
  }

  // ---------- Actions ----------
  function startGame(diff = difficulty) {
    difficulty = diff;
    ensureAudio();
    state = makeInitialState();
    mode = 'playing';
    setTool('shoot');
    titleScreen.classList.add('hidden');
    pauseScreen.classList.add('hidden');
    victoryScreen.classList.add('hidden');
    gameoverScreen.classList.add('hidden');
    hudTop.classList.remove('hidden');
    hudBottom.classList.remove('hidden');
    if (difficulty === 'training') {
      addFloater(0, -56, 'Training Mode: Build & Prepare!', '#4ade80');
    }
    syncHud();
  }

  function goToMainMenu() {
    mode = 'title';
    state = null;
    keys.clear();
    mouse.down = false;
    hudTop.classList.add('hidden');
    hudBottom.classList.add('hidden');
    pauseScreen.classList.add('hidden');
    victoryScreen.classList.add('hidden');
    gameoverScreen.classList.add('hidden');
    menuMain.classList.remove('hidden');
    menuLevels.classList.add('hidden');
    menuInstructions.classList.add('hidden');
    titleScreen.classList.remove('hidden');
  }

  function togglePause() {
    if (mode === 'playing') {
      mode = 'paused';
      pauseScreen.classList.remove('hidden');
    } else if (mode === 'paused') {
      mode = 'playing';
      pauseScreen.classList.add('hidden');
      lastFrame = performance.now();
    }
  }

  function triggerVictory() {
    mode = 'victory';
    playSound('victory');
    if (state.score > bestScore) {
      bestScore = state.score;
      localStorage.setItem(STORAGE_KEY, String(bestScore));
      bestScoreTitle.textContent = String(bestScore);
    }
    victorySubtitle.textContent = `You survived all ${state.maxWaves} attack waves on Level ${state.level}!`;
    vicLevel.textContent = String(state.level);
    vicKills.textContent = String(state.kills);
    vicScore.textContent = String(state.score);
    vicBest.textContent = String(bestScore);
    victoryScreen.classList.remove('hidden');
  }

  function startNextLevel() {
    ensureAudio();
    const nextLvl = state.level + 1;
    const carryScore = state.score;
    const carryKills = state.kills;
    const carryDmg = state.player.damage;
    const carryRate = state.player.fireRate;
    const carryDmgLvl = state.dmgLevel;
    const carrySpdLvl = state.spdLevel;
    const carryDmgCost = state.dmgCost;
    const carrySpdCost = state.spdCost;

    state = makeInitialState();
    state.level = nextLvl;
    state.maxWaves = (difficulty === 'training' ? 3 : 5) + (nextLvl - 1);
    state.score = carryScore;
    state.kills = carryKills;
    state.player.damage = carryDmg;
    state.player.fireRate = carryRate;
    state.dmgLevel = carryDmgLvl;
    state.spdLevel = carrySpdLvl;
    state.dmgCost = carryDmgCost;
    state.spdCost = carrySpdCost;
    state.gold += 30 * nextLvl;
    state.wood += 20 * nextLvl;
    state.stone += 15 * nextLvl;

    mode = 'playing';
    victoryScreen.classList.add('hidden');
    addFloater(0, -56, `LEVEL ${nextLvl} START!`, '#fde047');
    syncHud();
  }

  function triggerGameOver(reason) {
    mode = 'gameover';
    playSound('gameover');
    if (state.score > bestScore) {
      bestScore = state.score;
      localStorage.setItem(STORAGE_KEY, String(bestScore));
      bestScoreTitle.textContent = String(bestScore);
    }
    gameoverReason.textContent = reason;
    finalWave.textContent = String(state.wave);
    finalKills.textContent = String(state.kills);
    finalScore.textContent = String(state.score);
    finalBest.textContent = String(bestScore);
    gameoverScreen.classList.remove('hidden');
  }

  function upgradeDamage() {
    if (mode !== 'playing' || !state) return;
    if (state.gold < state.dmgCost) {
      addFloater(state.player.x, state.player.y - 24, 'Need Gold!', '#f87171');
      return;
    }
    state.gold -= state.dmgCost;
    state.dmgLevel++;
    state.player.damage = Math.round(state.player.damage * 1.28);
    state.dmgCost = Math.round(state.dmgCost * 1.55);
    playSound('build');
    addFloater(state.player.x, state.player.y - 28, `Damage Lv.${state.dmgLevel}!`, '#38bdf8');
    syncHud();
  }

  function upgradeSpeed() {
    if (mode !== 'playing' || !state) return;
    if (state.gold < state.spdCost) {
      addFloater(state.player.x, state.player.y - 24, 'Need Gold!', '#f87171');
      return;
    }
    state.gold -= state.spdCost;
    state.spdLevel++;
    state.player.fireRate = Math.max(0.09, state.player.fireRate * 0.84);
    state.spdCost = Math.round(state.spdCost * 1.6);
    playSound('build');
    addFloater(state.player.x, state.player.y - 28, `Fire Rate Lv.${state.spdLevel}!`, '#38bdf8');
    syncHud();
  }

  function chopNearbyTree() {
    if (mode !== 'playing' || !state) return;
    let bestTree = null;
    let bestTreeD = 72;
    for (const t of state.trees) {
      if (t.wood <= 0) continue;
      const d = dist(state.player.x, state.player.y, t.x, t.y);
      if (d < bestTreeD) {
        bestTreeD = d;
        bestTree = t;
      }
    }
    let bestRock = null;
    let bestRockD = 72;
    for (const rk of state.rocks) {
      if (rk.stone <= 0) continue;
      const d = dist(state.player.x, state.player.y, rk.x, rk.y);
      if (d < bestRockD) {
        bestRockD = d;
        bestRock = rk;
      }
    }

    if (bestTree && bestTreeD <= bestRockD) {
      const gained = Math.min(5, bestTree.wood);
      bestTree.wood -= gained;
      if (bestTree.wood <= 0) bestTree.regrow = 18;
      state.wood += gained;
      state.score += gained * 2;
      playSound('chop');
      spawnParticles(bestTree.x, bestTree.y, '#84cc16', 7, 90);
      addFloater(bestTree.x, bestTree.y - 20, `+${gained} Wood`, '#a3e635');
      syncHud();
    } else if (bestRock) {
      const gained = Math.min(4, bestRock.stone);
      bestRock.stone -= gained;
      if (bestRock.stone <= 0) bestRock.regrow = 20;
      state.stone += gained;
      state.score += gained * 2;
      playSound('hit');
      spawnParticles(bestRock.x, bestRock.y, '#cbd5e1', 7, 90);
      addFloater(bestRock.x, bestRock.y - 20, `+${gained} Stone`, '#e2e8f0');
      syncHud();
    }
  }

  function tryPlaceOrHeal(wx, wy) {
    if (activeTool === 'repair') {
      const cost = COSTS.repair;
      if (!canAfford(cost)) {
        addFloater(wx, wy - 16, 'Need 15G 10W', '#f87171');
        return;
      }
      spend(cost);
      state.beacon.hp = Math.min(state.beacon.maxHp, state.beacon.hp + 60);
      state.player.hp = Math.min(state.player.maxHp, state.player.hp + 35);
      playSound('build');
      spawnParticles(0, 0, '#fde047', 16, 130);
      addFloater(0, -34, '+60 Fire / +35 HP', '#fde047');
      syncHud();
      return;
    }

    const dCenter = Math.hypot(wx, wy);
    if (dCenter < 52 || dCenter > ISLAND_RADIUS - 12) {
      addFloater(wx, wy - 12, 'Place on Island!', '#fca5a5');
      return;
    }

    for (const s of state.structures) {
      if (dist(wx, wy, s.x, s.y) < 34) {
        addFloater(wx, wy - 12, 'Too Close!', '#fca5a5');
        return;
      }
    }

    const cost = COSTS[activeTool];
    if (!canAfford(cost)) {
      addFloater(wx, wy - 12, 'Not Enough Resources', '#f87171');
      return;
    }

    spend(cost);
    let attachedPlatform = null;
    for (const pl of state.platforms) {
      if (dist(wx, wy, pl.x, pl.y) <= pl.r + 8) {
        attachedPlatform = pl;
        break;
      }
    }
    const baseProps = {
      level: 1,
      x: wx,
      y: wy,
      hitFlash: 0,
      platform: attachedPlatform,
      offsetX: attachedPlatform ? wx - attachedPlatform.x : 0,
      offsetY: attachedPlatform ? wy - attachedPlatform.y : 0,
    };

    if (activeTool === 'wall') {
      state.structures.push({
        ...baseProps,
        type: 'wall',
        r: 18,
        hp: 160,
        maxHp: 160,
      });
    } else if (activeTool === 'barricade') {
      state.structures.push({
        ...baseProps,
        type: 'barricade',
        r: 19,
        hp: 210,
        maxHp: 210,
        thorns: 14,
      });
    } else if (activeTool === 'archer') {
      state.structures.push({
        ...baseProps,
        type: 'archer',
        r: 17,
        hp: 110,
        maxHp: 110,
        range: 245,
        cd: 0,
        fireRate: 0.65,
        angle: 0,
      });
    } else if (activeTool === 'cannon') {
      state.structures.push({
        ...baseProps,
        type: 'cannon',
        r: 19,
        hp: 140,
        maxHp: 140,
        range: 265,
        cd: 0,
        fireRate: 1.55,
        angle: 0,
      });
    }
    playSound('build');
    spawnParticles(wx, wy, '#fcd34d', 10, 90);
    syncHud();
  }

  function upgradeNearbyStructure() {
    if (mode !== 'playing' || !state) return;
    let best = null;
    let bestD = 76;
    for (const st of state.structures) {
      const d = dist(state.player.x, state.player.y, st.x, st.y);
      if (d < bestD) {
        bestD = d;
        best = st;
      }
    }
    if (!best) {
      addFloater(state.player.x, state.player.y - 24, 'Move near a structure!', '#fca5a5');
      return;
    }
    const lvl = best.level || 1;
    if (lvl >= 3) {
      addFloater(best.x, best.y - 24, 'Max Level!', '#fde047');
      return;
    }
    const upgCost = {
      gold: 15 * lvl,
      wood: 8 * lvl,
      stone: 8 * lvl,
    };
    if (!canAfford(upgCost)) {
      addFloater(best.x, best.y - 24, `Need ${upgCost.gold}C ${upgCost.wood}W ${upgCost.stone}S`, '#f87171');
      return;
    }
    spend(upgCost);
    best.level = lvl + 1;
    if (best.type === 'wall') {
      best.maxHp += 90;
    } else if (best.type === 'barricade') {
      best.maxHp += 100;
      best.thorns = (best.thorns || 14) + 8;
    } else if (best.type === 'archer') {
      best.maxHp += 45;
      best.range += 28;
      best.fireRate = Math.max(0.28, best.fireRate * 0.78);
    } else if (best.type === 'cannon') {
      best.maxHp += 60;
      best.range += 28;
      best.fireRate = Math.max(0.75, best.fireRate * 0.8);
    }
    best.hp = best.maxHp;
    playSound('build');
    spawnParticles(best.x, best.y, '#fde047', 14, 110);
    addFloater(best.x, best.y - 26, `Upgraded Lv.${best.level}!`, '#fde047');
    syncHud();
  }

  function shootPlayer() {
    const p = state.player;
    const angle = Math.atan2(mouse.worldY - p.y, mouse.worldX - p.x);
    p.angle = angle;
    const speed = 560;
    state.projectiles.push({
      x: p.x + Math.cos(angle) * 18,
      y: p.y + Math.sin(angle) * 18,
      vx: Math.cos(angle) * speed,
      vy: Math.sin(angle) * speed,
      damage: p.damage,
      r: 5,
      life: 1.1,
      color: '#fef08a',
      splash: 0,
      fromPlayer: true,
    });
    p.shootCd = p.fireRate;
    p.bowRecoil = 1;
    playSound('shoot');
  }

  function spawnEnemy() {
    const angle = Math.random() * Math.PI * 2;
    const spawnDist = SAND_RADIUS + 110;
    const roll = Math.random();
    let type = 'raider';
    if (state.wave >= 3 && roll > 0.78) type = 'brute';
    else if (state.wave >= 2 && roll > 0.5) type = 'skirmisher';

    const isTraining = difficulty === 'training';
    const isHard = difficulty === 'hard';
    const scale = (1 + (state.wave - 1) * 0.14) * (isTraining ? 0.65 : isHard ? 1.25 : 1);
    const cfg = {
      raider: { r: 13, hp: 42 * scale, speed: 68, dmg: 12, gold: 8, wood: 4, stone: 3, color: '#ef4444' },
      skirmisher: { r: 10, hp: 26 * scale, speed: 105, dmg: 9, gold: 10, wood: 3, stone: 2, color: '#f97316' },
      brute: { r: 19, hp: 115 * scale, speed: 46, dmg: 24, gold: 18, wood: 8, stone: 7, color: '#991b1b' },
    }[type];

    state.enemies.push({
      type,
      x: Math.cos(angle) * spawnDist,
      y: Math.sin(angle) * spawnDist,
      r: cfg.r,
      hp: cfg.hp,
      maxHp: cfg.hp,
      speed: cfg.speed,
      dmg: cfg.dmg,
      gold: cfg.gold,
      wood: cfg.wood,
      stone: cfg.stone,
      color: cfg.color,
      atkCd: 0,
      hitFlash: 0,
    });
  }

  // ---------- Input Listeners ----------
  window.addEventListener('keydown', (e) => {
    const k = e.key.toLowerCase();
    if (['arrowup', 'arrowdown', 'arrowleft', 'arrowright', ' '].includes(k)) {
      e.preventDefault();
    }
    keys.add(k);

    if (k === 'p' && (mode === 'playing' || mode === 'paused')) {
      togglePause();
      return;
    }
    if (mode !== 'playing') return;

    if (k === 'q') setTool('shoot');
    else if (k === '1') setTool('wall');
    else if (k === '2') setTool('barricade');
    else if (k === '3') setTool('archer');
    else if (k === '4') setTool('cannon');
    else if (k === '5') setTool('repair');
    else if (k === 'u') upgradeDamage();
    else if (k === 'i') upgradeSpeed();
    else if (k === 'e') chopNearbyTree();
    else if (k === 'f') upgradeNearbyStructure();
    else if (k === 't') triggerTestAttack();
    else if (k === ' ' || k === 'shift') {
      const p = state.player;
      if (p.dashCd <= 0) {
        let dx = 0;
        let dy = 0;
        if (keys.has('w') || keys.has('arrowup')) dy -= 1;
        if (keys.has('s') || keys.has('arrowdown')) dy += 1;
        if (keys.has('a') || keys.has('arrowleft')) dx -= 1;
        if (keys.has('d') || keys.has('arrowright')) dx += 1;
        const len = Math.hypot(dx, dy);
        if (len > 0) {
          p.dashVx = (dx / len) * 520;
          p.dashVy = (dy / len) * 520;
        } else {
          const a = Math.atan2(mouse.worldY - p.y, mouse.worldX - p.x);
          p.dashVx = Math.cos(a) * 520;
          p.dashVy = Math.sin(a) * 520;
        }
        p.dashTimer = 0.16;
        p.dashCd = 1.6;
        spawnParticles(p.x, p.y, '#e0f2fe', 8, 90);
      }
    }
  });

  window.addEventListener('keyup', (e) => {
    keys.delete(e.key.toLowerCase());
  });

  window.addEventListener('blur', () => {
    keys.clear();
    mouse.down = false;
  });

  canvas.addEventListener('mousemove', (e) => {
    const rect = canvas.getBoundingClientRect();
    mouse.x = e.clientX - rect.left;
    mouse.y = e.clientY - rect.top;
    updateMouseWorld();
  });

  canvas.addEventListener('mousedown', (e) => {
    if (e.button !== 0) return;
    ensureAudio();
    mouse.down = true;
    const rect = canvas.getBoundingClientRect();
    mouse.x = e.clientX - rect.left;
    mouse.y = e.clientY - rect.top;
    updateMouseWorld();

    if (mode === 'playing' && activeTool !== 'shoot') {
      tryPlaceOrHeal(mouse.worldX, mouse.worldY);
    }
  });

  window.addEventListener('mouseup', () => {
    mouse.down = false;
  });

  canvas.addEventListener('contextmenu', (e) => {
    e.preventDefault();
    if (mode !== 'playing' || !state) return;
    const rect = canvas.getBoundingClientRect();
    const wx = e.clientX - rect.left - width / 2;
    const wy = e.clientY - rect.top - height / 2;
    for (let i = state.structures.length - 1; i >= 0; i--) {
      const s = state.structures[i];
      if (dist(wx, wy, s.x, s.y) <= s.r + 10) {
        const cost = COSTS[s.type] || { gold: 0, wood: 0, stone: 0 };
        const rg = Math.floor((cost.gold || 0) * 0.5);
        const rw = Math.floor((cost.wood || 0) * 0.5);
        const rs = Math.floor((cost.stone || 0) * 0.5);
        state.gold += rg;
        state.wood += rw;
        state.stone += rs;
        spawnParticles(s.x, s.y, '#fcd34d', 8, 80);
        addFloater(s.x, s.y - 16, `Salvaged +${rg}C +${rw}W +${rs}S`, '#fde68a');
        state.structures.splice(i, 1);
        syncHud();
        break;
      }
    }
  });

  buildBtns.forEach((b) => {
    b.addEventListener('click', () => {
      ensureAudio();
      setTool(b.dataset.tool);
    });
  });

  startBtn.addEventListener('click', () => startGame('normal'));
  openLevelsBtn.addEventListener('click', () => {
    menuMain.classList.add('hidden');
    menuLevels.classList.remove('hidden');
  });
  openInstructionsBtn.addEventListener('click', () => {
    menuMain.classList.add('hidden');
    menuInstructions.classList.remove('hidden');
  });
  levelsBackBtn.addEventListener('click', () => {
    menuLevels.classList.add('hidden');
    menuMain.classList.remove('hidden');
  });
  instructionsBackBtn.addEventListener('click', () => {
    menuInstructions.classList.add('hidden');
    menuMain.classList.remove('hidden');
  });
  levelTrainBtn.addEventListener('click', () => startGame('training'));
  levelNormalBtn.addEventListener('click', () => startGame('normal'));
  levelHardBtn.addEventListener('click', () => startGame('hard'));
  resumeBtn.addEventListener('click', togglePause);
  pauseBtn.addEventListener('click', togglePause);
  restartPauseBtn.addEventListener('click', () => startGame(difficulty));
  pauseMenuBtn.addEventListener('click', goToMainMenu);
  vicMenuBtn.addEventListener('click', goToMainMenu);
  goMenuBtn.addEventListener('click', goToMainMenu);
  nextLevelBtn.addEventListener('click', startNextLevel);
  vicRestartBtn.addEventListener('click', () => startGame(difficulty));
  restartBtn.addEventListener('click', () => startGame(difficulty));
  upgDmgBtn.addEventListener('click', upgradeDamage);
  upgSpdBtn.addEventListener('click', upgradeSpeed);
  function triggerTestAttack() {
    if (mode !== 'playing' || !state) return;
    ensureAudio();
    const ang = Math.random() * Math.PI * 2;
    state.tidalWaves.push({
      angle: ang,
      dist: SAND_RADIUS + 80,
      width: 95,
      speed: 125,
      power: 0.75,
      hitBeacon: false,
      hitPlayer: false,
      hitStructs: new Set(),
    });
    const sa = ang + (Math.random() - 0.5) * 0.6;
    const sr = 120 + Math.random() * 110;
    state.lightningStrikes.push({
      x: Math.cos(sa) * sr,
      y: Math.sin(sa) * sr,
      r: 40,
      timer: 1.4,
      struck: false,
      flashLife: 0.28,
    });
    playSound('wave');
    addFloater(0, -52, 'Test Attack Incoming!', '#38bdf8');
  }

  testAttackBtn.addEventListener('click', triggerTestAttack);
  muteBtn.addEventListener('click', () => {
    muted = !muted;
    muteBtn.textContent = muted ? '🔇' : '🔊';
  });

  // ---------- Update ----------
  function update(dt) {
    if (mode !== 'playing' || !state) return;

    const p = state.player;
    const b = state.beacon;

    // Night factor smooth transition
    const targetNight = state.phase === 'wave' ? 1 : 0;
    state.nightFactor += (targetNight - state.nightFactor) * Math.min(1, dt * 1.5);

    if (shake > 0) shake = Math.max(0, shake - dt * 28);

    // Phase & wave logic
    if (state.phase === 'prep') {
      state.prepTimer -= dt;
      if (state.prepTimer <= 0) {
        state.phase = 'wave';
        state.toSpawn = 5 + state.wave * 3;
        state.spawnTimer = 0.2;
        playSound('wave');
        addFloater(0, -60, `WAVE ${state.wave}`, '#fde047');
      }
    } else {
      if (state.toSpawn > 0) {
        state.spawnTimer -= dt;
        if (state.spawnTimer <= 0) {
          spawnEnemy();
          state.toSpawn--;
          state.spawnTimer = Math.max(0.35, 1.25 - state.wave * 0.08);
        }
      } else if (state.enemies.length === 0) {
        const bonusGold = 18 + state.wave * 5;
        const bonusWood = 10 + state.wave * 2;
        const bonusStone = 8 + state.wave * 2;
        state.gold += bonusGold;
        state.wood += bonusWood;
        state.stone += bonusStone;
        state.score += state.wave * 50;
        if (state.wave >= state.maxWaves) {
          syncHud();
          triggerVictory();
          return;
        }
        addFloater(0, -52, `Wave Clear! +${bonusGold}C +${bonusWood}W +${bonusStone}S`, '#4ade80');
        state.wave++;
        state.phase = 'prep';
        state.prepTimer = difficulty === 'training' ? 20 : 9;
      }
    }

    // Player movement (smooth acceleration & friction)
    p.dashCd = Math.max(0, p.dashCd - dt);
    p.shootCd = Math.max(0, p.shootCd - dt);
    p.bowRecoil = Math.max(0, p.bowRecoil - dt * 6);
    p.hitFlash = Math.max(0, p.hitFlash - dt * 4);
    b.hitFlash = Math.max(0, b.hitFlash - dt * 4);

    if (p.dashTimer > 0) {
      p.dashTimer -= dt;
      p.vx = p.dashVx;
      p.vy = p.dashVy;
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.trail.push({ x: p.x, y: p.y, angle: p.angle, life: 0.22 });
    } else {
      let mx = 0;
      let my = 0;
      if (keys.has('w') || keys.has('arrowup')) my -= 1;
      if (keys.has('s') || keys.has('arrowdown')) my += 1;
      if (keys.has('a') || keys.has('arrowleft')) mx -= 1;
      if (keys.has('d') || keys.has('arrowright')) mx += 1;
      const len = Math.hypot(mx, my);
      const targetVx = len > 0 ? (mx / len) * p.speed : 0;
      const targetVy = len > 0 ? (my / len) * p.speed : 0;
      const accel = len > 0 ? 12 : 10;
      const blend = 1 - Math.exp(-accel * dt);
      p.vx += (targetVx - p.vx) * blend;
      p.vy += (targetVy - p.vy) * blend;
      p.x += p.vx * dt;
      p.y += p.vy * dt;
    }

    const curSpeed = Math.hypot(p.vx, p.vy);
    p.speedRatio = clamp(curSpeed / p.speed, 0, 1);
    if (p.speedRatio > 0.08) {
      p.walkPhase += dt * (7 + p.speedRatio * 7);
    }

    for (let i = p.trail.length - 1; i >= 0; i--) {
      p.trail[i].life -= dt;
      if (p.trail[i].life <= 0) p.trail.splice(i, 1);
    }

    // Keep player strictly inside the playable island boundary
    const maxPlayerDist = PLAYABLE_RADIUS - p.r;
    const pDist = Math.hypot(p.x, p.y);
    if (pDist > maxPlayerDist) {
      const nx = p.x / pDist;
      const ny = p.y / pDist;
      p.x = nx * maxPlayerDist;
      p.y = ny * maxPlayerDist;
      // Remove outward radial velocity so player slides smoothly along edge
      const outward = p.vx * nx + p.vy * ny;
      if (outward > 0) {
        p.vx -= outward * nx;
        p.vy -= outward * ny;
      }
    }
    // Keep player out of beacon core
    const pBeacon = dist(p.x, p.y, b.x, b.y);
    if (pBeacon < p.r + b.r) {
      const ang = Math.atan2(p.y - b.y, p.x - b.x);
      p.x = Math.cos(ang) * (p.r + b.r);
      p.y = Math.sin(ang) * (p.r + b.r);
    }

    p.angle = Math.atan2(mouse.worldY - p.y, mouse.worldX - p.x);

    if (mouse.down && activeTool === 'shoot' && p.shootCd <= 0) {
      shootPlayer();
    }

    // Tree & rock regrowth
    for (const t of state.trees) {
      if (t.wood <= 0) {
        t.regrow -= dt;
        if (t.regrow <= 0) t.wood = t.maxWood;
      }
    }
    for (const rk of state.rocks) {
      if (rk.stone <= 0) {
        rk.regrow -= dt;
        if (rk.regrow <= 0) rk.stone = rk.maxStone;
      }
    }

    // Shift floating defensive bastion platforms & carry attached structures
    for (const pl of state.platforms) {
      pl.angle += pl.speed * dt;
      pl.x = Math.cos(pl.angle) * pl.orbitRadius;
      pl.y = Math.sin(pl.angle) * pl.orbitRadius;
    }
    for (const st of state.structures) {
      if (st.platform) {
        st.x = st.platform.x + st.offsetX;
        st.y = st.platform.y + st.offsetY;
      }
    }

    // Structures (towers shoot)
    for (const s of state.structures) {
      s.hitFlash = Math.max(0, s.hitFlash - dt * 4);
      if (s.type === 'archer' || s.type === 'cannon') {
        s.cd = Math.max(0, s.cd - dt);
        let target = null;
        let bestD = s.range;
        for (const e of state.enemies) {
          const d = dist(s.x, s.y, e.x, e.y);
          if (d < bestD) {
            bestD = d;
            target = e;
          }
        }
        if (target) {
          s.angle = Math.atan2(target.y - s.y, target.x - s.x);
          if (s.cd <= 0) {
            const lvl = s.level || 1;
            const isCannon = s.type === 'cannon';
            const spd = isCannon ? 340 : 490;
            state.projectiles.push({
              x: s.x + Math.cos(s.angle) * 16,
              y: s.y + Math.sin(s.angle) * 16,
              vx: Math.cos(s.angle) * spd,
              vy: Math.sin(s.angle) * spd,
              damage: isCannon ? 48 + (lvl - 1) * 18 : 18 + (lvl - 1) * 8,
              r: isCannon ? 7 : 4,
              life: 1.3,
              color: isCannon ? '#fb923c' : '#e2e8f0',
              splash: isCannon ? 68 + (lvl - 1) * 12 : 0,
              fromPlayer: false,
            });
            s.cd = s.fireRate;
            playSound(isCannon ? 'boom' : 'shoot');
          }
        }
      }
    }

    // Projectiles
    for (let i = state.projectiles.length - 1; i >= 0; i--) {
      const pr = state.projectiles[i];
      pr.x += pr.vx * dt;
      pr.y += pr.vy * dt;
      pr.life -= dt;
      if (pr.life <= 0) {
        state.projectiles.splice(i, 1);
        continue;
      }

      let hit = false;
      for (let j = state.enemies.length - 1; j >= 0; j--) {
        const e = state.enemies[j];
        if (dist(pr.x, pr.y, e.x, e.y) < pr.r + e.r) {
          hit = true;
          if (pr.splash > 0) {
            shake = Math.min(10, shake + 4);
            spawnParticles(pr.x, pr.y, '#fb923c', 14, 140);
            for (const oe of state.enemies) {
              if (dist(pr.x, pr.y, oe.x, oe.y) <= pr.splash + oe.r) {
                oe.hp -= pr.damage;
                oe.hitFlash = 1;
              }
            }
          } else {
            e.hp -= pr.damage;
            e.hitFlash = 1;
            spawnParticles(pr.x, pr.y, pr.color, 4, 70);
          }
          playSound('hit');
          break;
        }
      }
      if (hit) state.projectiles.splice(i, 1);
    }

    // Enemies
    for (let i = state.enemies.length - 1; i >= 0; i--) {
      const e = state.enemies[i];
      e.hitFlash = Math.max(0, e.hitFlash - dt * 5);
      e.atkCd = Math.max(0, e.atkCd - dt);

      if (e.hp <= 0) {
        state.gold += e.gold;
        state.wood += e.wood;
        state.stone += e.stone || 0;
        state.kills++;
        state.score += e.type === 'brute' ? 35 : 15;
        spawnParticles(e.x, e.y, e.color, 10, 120);
        addFloater(e.x, e.y - 10, `+${e.gold}C +${e.stone || 0}S`, '#fde047');
        state.enemies.splice(i, 1);
        continue;
      }

      // Pick nearest target: beacon, player (if close), or blocking structure
      let target = b;
      let targetKind = 'beacon';
      const dPlayer = dist(e.x, e.y, p.x, p.y);
      const dBeacon = dist(e.x, e.y, b.x, b.y);
      if (dPlayer < 130 && dPlayer < dBeacon) {
        target = p;
        targetKind = 'player';
      }

      for (const s of state.structures) {
        const ds = dist(e.x, e.y, s.x, s.y);
        if (ds < s.r + e.r + 14) {
          target = s;
          targetKind = 'structure';
          break;
        }
      }

      const dTarget = dist(e.x, e.y, target.x, target.y);
      const attackDist = e.r + target.r + 6;
      if (dTarget > attackDist) {
        const ang = Math.atan2(target.y - e.y, target.x - e.x);
        e.x += Math.cos(ang) * e.speed * dt;
        e.y += Math.sin(ang) * e.speed * dt;
      } else if (e.atkCd <= 0) {
        target.hp -= e.dmg;
        target.hitFlash = 1;
        e.atkCd = 0.9;
        shake = Math.min(8, shake + (targetKind === 'player' ? 4 : 2));
        spawnParticles(target.x, target.y, '#ef4444', 5, 80);
        if (targetKind === 'structure') {
          if (target.type === 'barricade' && target.thorns) {
            e.hp -= target.thorns;
            e.hitFlash = 1;
            spawnParticles(e.x, e.y, '#fbbf24', 4, 65);
          }
          if (target.hp <= 0) {
            state.structures = state.structures.filter((s) => s !== target);
          }
        }
      }

      // Prevent enemies from overlapping/passing through defensive structures
      for (const s of state.structures) {
        const ds = dist(e.x, e.y, s.x, s.y);
        const minSep = e.r + s.r + 1;
        if (ds > 0 && ds < minSep) {
          const ang = Math.atan2(e.y - s.y, e.x - s.x);
          e.x = s.x + Math.cos(ang) * minSep;
          e.y = s.y + Math.sin(ang) * minSep;
        }
      }
    }

    // Drifting clouds
    for (const c of state.clouds) {
      c.x += c.speed * dt;
      if (c.x > 850) c.x = -850;
    }

    // Environmental attacks during night waves (Tidal Waves & Storm Lightning)
    if (state.phase === 'wave') {
      // Tidal Wave surge from ocean edge (scales with wave number)
      state.tidalTimer -= dt;
      if (state.tidalTimer <= 0) {
        const isHard = difficulty === 'hard';
        const waveCount = isHard
          ? (state.wave >= 4 ? 4 : state.wave >= 2 ? 3 : 2)
          : (state.wave >= 5 ? 3 : state.wave >= 3 ? 2 : 1);
        const baseAng = Math.random() * Math.PI * 2;
        for (let w = 0; w < waveCount; w++) {
          const ang = baseAng + (w / waveCount) * Math.PI * 2;
          state.tidalWaves.push({
            angle: ang,
            dist: SAND_RADIUS + 110 + w * 25,
            width: 110 + Math.min(40, state.wave * 6),
            speed: 135 + Math.min(60, state.wave * 8),
            power: 0.9 + Math.min(0.9, (state.wave - 1) * 0.14),
            hitBeacon: false,
            hitPlayer: false,
            hitStructs: new Set(),
          });
        }
        state.tidalTimer = Math.max(6.5, 15 - state.wave * 0.9);
        addFloater(0, -78, waveCount > 1 ? `WAVE ${state.wave}: ${waveCount}x TIDAL SURGE!` : 'TIDAL WAVE!', '#38bdf8');
      }

      // Storm Lightning telegraph & strike (scales with wave number)
      state.stormTimer -= dt;
      if (state.stormTimer <= 0) {
        const strikeCount = state.wave >= 4 ? 3 : state.wave >= 2 ? 2 : 1;
        for (let k = 0; k < strikeCount; k++) {
          const a = Math.random() * Math.PI * 2;
          const r = 70 + Math.random() * (ISLAND_RADIUS - 100);
          state.lightningStrikes.push({
            x: Math.cos(a) * r,
            y: Math.sin(a) * r,
            r: 44 + Math.min(18, state.wave * 2),
            timer: Math.max(0.95, 1.45 - state.wave * 0.06),
            struck: false,
            flashLife: 0.28,
          });
        }
        state.stormTimer = Math.max(2.6, 6.5 - state.wave * 0.45);
      }

      // Falling Fire Meteor hazard (Wave 2+ or Hard Island)
      if (state.wave >= 2 || difficulty === 'hard') {
        state.meteorTimer -= dt;
        if (state.meteorTimer <= 0) {
          const a = Math.random() * Math.PI * 2;
          const r = 80 + Math.random() * (ISLAND_RADIUS - 115);
          state.meteors.push({
            x: Math.cos(a) * r,
            y: Math.sin(a) * r,
            r: 52,
            timer: 1.85,
            impacted: false,
            flashLife: 0.4,
          });
          state.meteorTimer = Math.max(6, 13 - state.wave * 0.7);
          addFloater(Math.cos(a) * r, Math.sin(a) * r - 20, 'METEOR!', '#fb923c');
        }
      }
    }

    // Update Tidal Waves
    for (let i = state.tidalWaves.length - 1; i >= 0; i--) {
      const tw = state.tidalWaves[i];
      tw.dist -= tw.speed * dt;
      const wx = Math.cos(tw.angle) * tw.dist;
      const wy = Math.sin(tw.angle) * tw.dist;

      if (Math.random() < 0.7) {
        spawnParticles(wx + (Math.random() - 0.5) * 40, wy + (Math.random() - 0.5) * 40, '#e0f2fe', 1, 55);
      }

      // Walls, barricades & towers collide with and block/reduce tidal wave damage
      for (const st of state.structures) {
        if (tw.hitStructs.has(st)) continue;
        if (dist(wx, wy, st.x, st.y) < st.r + 36) {
          tw.hitStructs.add(st);
          const isShield = st.type === 'wall' || st.type === 'barricade';
          const dmg = Math.round((isShield ? 14 : 20) * tw.power);
          st.hp -= dmg;
          st.hitFlash = 1;
          tw.power *= isShield ? 0.4 : 0.65;
          spawnParticles(st.x, st.y, '#bae6fd', 8, 100);
          addFloater(st.x, st.y - 20, isShield ? `Blocked! -${dmg}` : `Reduced -${dmg}`, '#7dd3fc');
          if (st.hp <= 0) {
            state.structures = state.structures.filter((x) => x !== st);
          }
        }
      }

      // Damage unprotected player
      if (!tw.hitPlayer && tw.power > 0.2 && dist(wx, wy, p.x, p.y) < p.r + 38) {
        tw.hitPlayer = true;
        const dmg = Math.round(14 * tw.power);
        p.hp -= dmg;
        p.hitFlash = 1;
        shake = Math.min(9, shake + 4);
        addFloater(p.x, p.y - 22, `-${dmg} Wave`, '#38bdf8');
      }

      // Damage unprotected beacon
      if (!tw.hitBeacon && tw.power > 0.2 && tw.dist <= b.r + 24) {
        tw.hitBeacon = true;
        const dmg = Math.round(18 * tw.power);
        b.hp -= dmg;
        b.hitFlash = 1;
        shake = Math.min(10, shake + 5);
        addFloater(0, -34, `-${dmg} Splash!`, '#38bdf8');
      }

      if (tw.dist < -60 || tw.power < 0.12) {
        state.tidalWaves.splice(i, 1);
      }
    }

    // Update Storm Lightning Strikes
    for (let i = state.lightningStrikes.length - 1; i >= 0; i--) {
      const ls = state.lightningStrikes[i];
      if (!ls.struck) {
        ls.timer -= dt;
        if (ls.timer <= 0) {
          ls.struck = true;
          shake = Math.min(12, shake + 7);
          playSound('boom');
          spawnParticles(ls.x, ls.y, '#fef08a', 16, 170);
          spawnParticles(ls.x, ls.y, '#93c5fd', 10, 120);

          // Check if any structure shelters the strike area
          let shielded = false;
          for (let j = state.structures.length - 1; j >= 0; j--) {
            const st = state.structures[j];
            if (dist(ls.x, ls.y, st.x, st.y) < ls.r + st.r) {
              shielded = true;
              const sDmg = (st.type === 'wall' || st.type === 'barricade') ? 20 : 24;
              st.hp -= sDmg;
              st.hitFlash = 1;
              addFloater(st.x, st.y - 20, `Absorbed -${sDmg}`, '#fde68a');
              if (st.hp <= 0) state.structures.splice(j, 1);
            }
          }
          if (dist(ls.x, ls.y, p.x, p.y) < ls.r + p.r) {
            const pDmg = shielded ? 9 : 18;
            p.hp -= pDmg;
            p.hitFlash = 1;
            addFloater(p.x, p.y - 24, shielded ? `-${pDmg} (Shielded)` : `-${pDmg} Storm!`, '#fef08a');
          }
          if (dist(ls.x, ls.y, b.x, b.y) < ls.r + b.r) {
            const bDmg = shielded ? 11 : 22;
            b.hp -= bDmg;
            b.hitFlash = 1;
          }
          for (const e of state.enemies) {
            if (dist(ls.x, ls.y, e.x, e.y) < ls.r + e.r) {
              e.hp -= 35;
              e.hitFlash = 1;
            }
          }
        }
      } else {
        ls.flashLife -= dt;
        if (ls.flashLife <= 0) state.lightningStrikes.splice(i, 1);
      }
    }

    // Update Falling Fire Meteors
    for (let i = state.meteors.length - 1; i >= 0; i--) {
      const m = state.meteors[i];
      if (!m.impacted) {
        m.timer -= dt;
        if (m.timer <= 0) {
          m.impacted = true;
          shake = Math.min(14, shake + 9);
          playSound('boom');
          spawnParticles(m.x, m.y, '#fb923c', 22, 185);
          spawnParticles(m.x, m.y, '#fef08a', 12, 130);

          let shielded = false;
          for (let j = state.structures.length - 1; j >= 0; j--) {
            const st = state.structures[j];
            if (dist(m.x, m.y, st.x, st.y) < m.r + st.r) {
              shielded = true;
              const sDmg = st.type === 'wall' ? 22 : st.type === 'barricade' ? 24 : 30;
              st.hp -= sDmg;
              st.hitFlash = 1;
              if (st.hp <= 0) state.structures.splice(j, 1);
            }
          }
          if (dist(m.x, m.y, p.x, p.y) < m.r + p.r) {
            const dmg = shielded ? 12 : 24;
            p.hp -= dmg;
            p.hitFlash = 1;
            addFloater(p.x, p.y - 24, shielded ? `-${dmg} (Shielded)` : `-${dmg} Meteor!`, '#fb923c');
          }
          if (dist(m.x, m.y, b.x, b.y) < m.r + b.r) {
            b.hp -= shielded ? 14 : 28;
            b.hitFlash = 1;
          }
          for (const e of state.enemies) {
            if (dist(m.x, m.y, e.x, e.y) < m.r + e.r) {
              e.hp -= 55;
              e.hitFlash = 1;
            }
          }
        }
      } else {
        m.flashLife -= dt;
        if (m.flashLife <= 0) state.meteors.splice(i, 1);
      }
    }

    // Water ripples ambient
    if (Math.random() < dt * 2.5) {
      const a = Math.random() * Math.PI * 2;
      const r = SAND_RADIUS + 40 + Math.random() * 240;
      state.ripples.push({ x: Math.cos(a) * r, y: Math.sin(a) * r, r: 8, maxR: 38, life: 1 });
    }
    for (let i = state.ripples.length - 1; i >= 0; i--) {
      const rp = state.ripples[i];
      rp.life -= dt * 0.45;
      rp.r += dt * 22;
      if (rp.life <= 0) state.ripples.splice(i, 1);
    }

    // Particles & floaters
    for (let i = state.particles.length - 1; i >= 0; i--) {
      const pt = state.particles[i];
      pt.x += pt.vx * dt;
      pt.y += pt.vy * dt;
      pt.vx *= 0.93;
      pt.vy *= 0.93;
      pt.life -= dt;
      if (pt.life <= 0) state.particles.splice(i, 1);
    }

    for (let i = state.floaters.length - 1; i >= 0; i--) {
      const fl = state.floaters[i];
      fl.y -= dt * 36;
      fl.life -= dt;
      if (fl.life <= 0) state.floaters.splice(i, 1);
    }

    // Check game over
    if (b.hp <= 0) {
      b.hp = 0;
      syncHud();
      triggerGameOver('The beacon fire was extinguished.');
      return;
    }
    if (p.hp <= 0) {
      p.hp = 0;
      syncHud();
      triggerGameOver('You were overrun by the raiders.');
      return;
    }

    syncHud();
  }

  // ---------- Draw ----------
  function draw() {
    ctx.save();
    // Vibrant tropical ocean background (dramatic sunset/deep reef palette on Hard Island)
    const oceanGrad = ctx.createRadialGradient(width / 2, height / 2, 160, width / 2, height / 2, Math.max(width, height) * 0.78);
    if (difficulty === 'hard') {
      oceanGrad.addColorStop(0, '#38bdf8');
      oceanGrad.addColorStop(0.32, '#0369a1');
      oceanGrad.addColorStop(0.65, '#1e3a8a');
      oceanGrad.addColorStop(1, '#312e81');
    } else {
      oceanGrad.addColorStop(0, '#2dd4bf');
      oceanGrad.addColorStop(0.32, '#06b6d4');
      oceanGrad.addColorStop(0.62, '#0284c7');
      oceanGrad.addColorStop(1, '#0c4a6e');
    }
    ctx.fillStyle = oceanGrad;
    ctx.fillRect(0, 0, width, height);

    const sx = (Math.random() - 0.5) * shake;
    const sy = (Math.random() - 0.5) * shake;
    ctx.translate(width / 2 + sx, height / 2 + sy);

    const s = state;

    // Animated outer wave arcs
    ctx.strokeStyle = 'rgba(224, 242, 254, 0.22)';
    ctx.lineWidth = 3;
    for (let i = 0; i < 3; i++) {
      const wr = SAND_RADIUS + 65 + i * 75 + Math.sin(time * 1.4 + i) * 14;
      ctx.beginPath();
      ctx.arc(0, 0, wr, 0, Math.PI * 2);
      ctx.stroke();
    }

    if (s) {
      // Sparkling sun glints on water
      for (const sp of s.sparkles) {
        const a = 0.25 + 0.65 * Math.pow(Math.max(0, Math.sin(time * 2.6 + sp.phase)), 2);
        ctx.fillStyle = `rgba(255, 255, 255, ${a})`;
        ctx.beginPath();
        ctx.arc(sp.x, sp.y, sp.size, 0, Math.PI * 2);
        ctx.fill();
      }

      // Water ripples
      for (const rp of s.ripples) {
        ctx.strokeStyle = `rgba(255,255,255,${rp.life * 0.34})`;
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.arc(rp.x, rp.y, rp.r, 0, Math.PI * 2);
        ctx.stroke();
      }
    }

    // Turquoise shallow lagoon halo
    const lagoonGrad = ctx.createRadialGradient(0, 0, SAND_RADIUS - 30, 0, 0, SAND_RADIUS + 95);
    lagoonGrad.addColorStop(0, 'rgba(94, 234, 212, 0.6)');
    lagoonGrad.addColorStop(0.55, 'rgba(34, 211, 238, 0.28)');
    lagoonGrad.addColorStop(1, 'rgba(6, 182, 212, 0)');
    ctx.fillStyle = lagoonGrad;
    ctx.beginPath();
    ctx.arc(0, 0, SAND_RADIUS + 95, 0, Math.PI * 2);
    ctx.fill();

    // Soft shoreline foam rings
    const foamPulse = Math.sin(time * 2.2) * 7;
    ctx.fillStyle = 'rgba(240, 253, 250, 0.55)';
    ctx.beginPath();
    ctx.arc(0, 0, SAND_RADIUS + 18 + foamPulse, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = 'rgba(186, 230, 253, 0.35)';
    ctx.beginPath();
    ctx.arc(0, 0, SAND_RADIUS + 30 - foamPulse * 0.6, 0, Math.PI * 2);
    ctx.fill();

    // Wet sand rim
    ctx.fillStyle = '#d97706';
    ctx.beginPath();
    ctx.arc(0, 0, SAND_RADIUS, 0, Math.PI * 2);
    ctx.fill();

    // Golden beach gradient
    const sandGrad = ctx.createRadialGradient(0, 0, ISLAND_RADIUS - 10, 0, 0, SAND_RADIUS - 8);
    sandGrad.addColorStop(0, '#fef08a');
    sandGrad.addColorStop(0.65, '#fde047');
    sandGrad.addColorStop(1, '#f59e0b');
    ctx.fillStyle = sandGrad;
    ctx.beginPath();
    ctx.arc(0, 0, SAND_RADIUS - 8, 0, Math.PI * 2);
    ctx.fill();

    // Lush layered grass island
    ctx.fillStyle = '#15803d';
    ctx.beginPath();
    ctx.arc(0, 0, ISLAND_RADIUS + 5, 0, Math.PI * 2);
    ctx.fill();

    const grassGrad = ctx.createRadialGradient(0, 0, 20, 0, 0, ISLAND_RADIUS);
    grassGrad.addColorStop(0, '#86efac');
    grassGrad.addColorStop(0.5, '#4ade80');
    grassGrad.addColorStop(0.88, '#22c55e');
    grassGrad.addColorStop(1, '#16a34a');
    ctx.fillStyle = grassGrad;
    ctx.beginPath();
    ctx.arc(0, 0, ISLAND_RADIUS, 0, Math.PI * 2);
    ctx.fill();

    // Subtle sunlit inner meadow clearing
    ctx.fillStyle = 'rgba(254, 240, 138, 0.14)';
    ctx.beginPath();
    ctx.arc(-18, -18, 175, 0, Math.PI * 2);
    ctx.fill();

    // Warm sandy path ring around the central campfire
    ctx.fillStyle = 'rgba(253, 224, 71, 0.35)';
    ctx.beginPath();
    ctx.arc(0, 0, 56, 0, Math.PI * 2);
    ctx.fill();

    // Clear playable island boundary ring (rope & wooden posts)
    if (s) {
      const distToEdge = PLAYABLE_RADIUS - Math.hypot(s.player.x, s.player.y);
      const nearEdge = clamp(1 - distToEdge / 70, 0, 1);
      ctx.save();
      ctx.strokeStyle = nearEdge > 0.1
        ? `rgba(254, 240, 138, ${0.42 + nearEdge * 0.45})`
        : 'rgba(120, 53, 15, 0.38)';
      ctx.lineWidth = 3;
      ctx.setLineDash([10, 8]);
      ctx.beginPath();
      ctx.arc(0, 0, PLAYABLE_RADIUS, 0, Math.PI * 2);
      ctx.stroke();
      ctx.setLineDash([]);

      const postCount = 24;
      for (let i = 0; i < postCount; i++) {
        const a = (i / postCount) * Math.PI * 2;
        const px = Math.cos(a) * PLAYABLE_RADIUS;
        const py = Math.sin(a) * PLAYABLE_RADIUS;
        ctx.fillStyle = '#78350f';
        ctx.beginPath();
        ctx.arc(px, py, 4.2, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#d97706';
        ctx.beginPath();
        ctx.arc(px - 1, py - 1, 2, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    }

    if (!s) {
      ctx.restore();
      return;
    }

    // Beach seashells & starfish
    for (const sh of s.shells) {
      ctx.save();
      ctx.translate(sh.x, sh.y);
      ctx.rotate(sh.rot);
      ctx.fillStyle = sh.color;
      ctx.beginPath();
      ctx.ellipse(0, 0, sh.r, sh.r * 0.65, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = 'rgba(255,255,255,0.45)';
      ctx.beginPath();
      ctx.arc(-sh.r * 0.25, -sh.r * 0.15, sh.r * 0.28, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }

    // Grass tufts & colorful wildflowers
    for (const fl of s.flowers) {
      if (fl.isGrass) {
        ctx.strokeStyle = '#15803d';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(fl.x - 3, fl.y + 3);
        ctx.lineTo(fl.x - 5, fl.y - 4);
        ctx.moveTo(fl.x, fl.y + 3);
        ctx.lineTo(fl.x + 1, fl.y - 5);
        ctx.moveTo(fl.x + 3, fl.y + 3);
        ctx.lineTo(fl.x + 6, fl.y - 3);
        ctx.stroke();
      } else {
        ctx.fillStyle = fl.color;
        ctx.beginPath();
        ctx.arc(fl.x, fl.y, fl.r, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#fef08a';
        ctx.beginPath();
        ctx.arc(fl.x, fl.y, fl.r * 0.42, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    // Rocks with drop shadows & highlights
    for (const rk of s.rocks) {
      ctx.save();
      ctx.translate(rk.x, rk.y);
      ctx.rotate(rk.rot || 0);
      ctx.fillStyle = 'rgba(15, 23, 42, 0.24)';
      ctx.beginPath();
      ctx.ellipse(3, 5, rk.r * 1.05, rk.r * 0.78, 0, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = rk.coastal ? '#475569' : '#64748b';
      ctx.beginPath();
      ctx.ellipse(0, 0, rk.r, rk.r * 0.82, 0, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = '#94a3b8';
      ctx.beginPath();
      ctx.ellipse(-rk.r * 0.24, -rk.r * 0.2, rk.r * 0.56, rk.r * 0.42, 0, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = 'rgba(241, 245, 249, 0.45)';
      ctx.beginPath();
      ctx.arc(-rk.r * 0.32, -rk.r * 0.28, rk.r * 0.18, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }

    // Central Beacon Campfire
    const b = s.beacon;
    const fireGlow = 56 + Math.sin(time * 9) * 8;
    const glowGrad = ctx.createRadialGradient(0, 0, 6, 0, 0, fireGlow);
    glowGrad.addColorStop(0, 'rgba(254, 240, 138, 0.7)');
    glowGrad.addColorStop(0.5, 'rgba(249, 115, 22, 0.28)');
    glowGrad.addColorStop(1, 'rgba(249, 115, 22, 0)');
    ctx.fillStyle = glowGrad;
    ctx.beginPath();
    ctx.arc(0, 0, fireGlow, 0, Math.PI * 2);
    ctx.fill();

    // Stone ring
    ctx.fillStyle = '#475569';
    ctx.beginPath();
    ctx.arc(0, 0, b.r + 4, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = b.hitFlash > 0 ? '#ffffff' : '#78350f';
    ctx.beginPath();
    ctx.arc(0, 0, b.r - 4, 0, Math.PI * 2);
    ctx.fill();

    // Flame
    ctx.fillStyle = '#f97316';
    ctx.beginPath();
    ctx.arc(Math.sin(time * 12) * 2, Math.cos(time * 10) * 2, 14 + Math.sin(time * 14) * 2, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#fef08a';
    ctx.beginPath();
    ctx.arc(0, 0, 8 + Math.sin(time * 18) * 1.5, 0, Math.PI * 2);
    ctx.fill();

    // Shifting defensive bastion platforms
    for (const pl of s.platforms) {
      ctx.save();
      ctx.translate(pl.x, pl.y);
      ctx.fillStyle = 'rgba(15, 23, 42, 0.24)';
      ctx.beginPath();
      ctx.arc(3, 5, pl.r + 2, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#78350f';
      ctx.beginPath();
      ctx.arc(0, 0, pl.r, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#d97706';
      ctx.beginPath();
      ctx.arc(0, 0, pl.r - 4, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = 'rgba(254, 240, 138, 0.65)';
      ctx.lineWidth = 2;
      ctx.setLineDash([6, 5]);
      ctx.beginPath();
      ctx.arc(0, 0, pl.r - 8, 0, Math.PI * 2);
      ctx.stroke();
      ctx.setLineDash([]);
      ctx.restore();
    }

    // Structures
    for (const st of s.structures) {
      ctx.save();
      ctx.translate(st.x, st.y);
      if (st.type === 'wall') {
        ctx.fillStyle = st.hitFlash > 0 ? '#ffffff' : '#78350f';
        ctx.fillRect(-16, -16, 32, 32);
        ctx.strokeStyle = '#a16207';
        ctx.lineWidth = 3;
        ctx.strokeRect(-16, -16, 32, 32);
      } else if (st.type === 'barricade') {
        ctx.fillStyle = st.hitFlash > 0 ? '#ffffff' : '#92400e';
        ctx.fillRect(-17, -9, 34, 18);
        ctx.strokeStyle = '#fbbf24';
        ctx.lineWidth = 2;
        ctx.strokeRect(-17, -9, 34, 18);
        // Spikes
        ctx.fillStyle = '#cbd5e1';
        for (const sx of [-11, 0, 11]) {
          ctx.beginPath();
          ctx.moveTo(sx - 4, -9);
          ctx.lineTo(sx, -18);
          ctx.lineTo(sx + 4, -9);
          ctx.closePath();
          ctx.fill();
          ctx.beginPath();
          ctx.moveTo(sx - 4, 9);
          ctx.lineTo(sx, 18);
          ctx.lineTo(sx + 4, 9);
          ctx.closePath();
          ctx.fill();
        }
      } else if (st.type === 'archer') {
        ctx.fillStyle = '#475569';
        ctx.beginPath();
        ctx.arc(0, 0, st.r, 0, Math.PI * 2);
        ctx.fill();
        ctx.rotate(st.angle);
        ctx.fillStyle = st.hitFlash > 0 ? '#ffffff' : '#38bdf8';
        ctx.fillRect(0, -4, 20, 8);
        ctx.fillStyle = '#e2e8f0';
        ctx.beginPath();
        ctx.arc(0, 0, 8, 0, Math.PI * 2);
        ctx.fill();
      } else if (st.type === 'cannon') {
        ctx.fillStyle = '#1e293b';
        ctx.beginPath();
        ctx.arc(0, 0, st.r, 0, Math.PI * 2);
        ctx.fill();
        ctx.rotate(st.angle);
        ctx.fillStyle = st.hitFlash > 0 ? '#ffffff' : '#f97316';
        ctx.fillRect(0, -6, 22, 12);
        ctx.fillStyle = '#475569';
        ctx.beginPath();
        ctx.arc(0, 0, 9, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();

      if ((st.level || 1) > 1) {
        ctx.font = 'bold 10px "Segoe UI", system-ui, sans-serif';
        ctx.textAlign = 'center';
        ctx.fillStyle = '#fde047';
        ctx.fillText('★'.repeat(st.level), st.x, st.y + st.r + 12);
      }

      if (st.hp < st.maxHp) {
        const bw = 28;
        const ratio = clamp(st.hp / st.maxHp, 0, 1);
        ctx.fillStyle = 'rgba(0,0,0,0.5)';
        ctx.fillRect(st.x - bw / 2, st.y - st.r - 10, bw, 4);
        ctx.fillStyle = ratio < 0.35 ? '#f87171' : ratio < 0.7 ? '#facc15' : '#4ade80';
        ctx.fillRect(st.x - bw / 2, st.y - st.r - 10, bw * ratio, 4);

        // Damaged defense cracks & pulsing danger ring
        if (ratio < 0.55) {
          ctx.save();
          ctx.strokeStyle = 'rgba(15, 23, 42, 0.7)';
          ctx.lineWidth = 2;
          ctx.beginPath();
          ctx.moveTo(st.x - 6, st.y - 5);
          ctx.lineTo(st.x + 1, st.y + 1);
          ctx.lineTo(st.x + 7, st.y + 6);
          ctx.stroke();
          if (Math.sin(time * 10 + st.x) > 0.25) {
            ctx.strokeStyle = 'rgba(248, 113, 113, 0.55)';
            ctx.lineWidth = 2;
            ctx.beginPath();
            ctx.arc(st.x, st.y, st.r + 3, 0, Math.PI * 2);
            ctx.stroke();
          }
          ctx.restore();
        }
      }
    }

    // Palm Trees with shadows, coconuts & layered swaying fronds
    for (const t of s.trees) {
      ctx.save();
      ctx.translate(t.x, t.y);
      // Soft ground shadow
      ctx.fillStyle = 'rgba(15, 23, 42, 0.22)';
      ctx.beginPath();
      ctx.ellipse(8, 10, t.wood > 0 ? 22 : 9, t.wood > 0 ? 15 : 7, 0.2, 0, Math.PI * 2);
      ctx.fill();

      // Trunk stump / base
      ctx.fillStyle = '#78350f';
      ctx.beginPath();
      ctx.arc(0, 0, 7, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#a16207';
      ctx.beginPath();
      ctx.arc(-1, -1, 4.5, 0, Math.PI * 2);
      ctx.fill();

      if (t.wood > 0) {
        const sway = Math.sin(time * 1.8 + t.swayOffset) * 3;
        ctx.translate(sway, 0);
        // Coconuts cluster
        ctx.fillStyle = '#713f12';
        ctx.beginPath();
        ctx.arc(-3, 2, 3.2, 0, Math.PI * 2);
        ctx.arc(3, 2, 3.2, 0, Math.PI * 2);
        ctx.arc(0, -3, 3.2, 0, Math.PI * 2);
        ctx.fill();

        // Outer dark fronds
        for (let i = 0; i < 6; i++) {
          ctx.save();
          ctx.rotate((i / 6) * Math.PI * 2 + Math.sin(time * 1.5 + t.swayOffset) * 0.04);
          ctx.fillStyle = i % 2 === 0 ? '#14532d' : '#15803d';
          ctx.beginPath();
          ctx.ellipse(15, 0, 15, 5.5, 0, 0, Math.PI * 2);
          ctx.fill();
          ctx.restore();
        }
        // Inner bright fronds
        for (let i = 0; i < 6; i++) {
          ctx.save();
          ctx.rotate((i / 6) * Math.PI * 2 + 0.52 + Math.sin(time * 1.5 + t.swayOffset) * 0.05);
          ctx.fillStyle = i % 2 === 0 ? '#22c55e' : '#4ade80';
          ctx.beginPath();
          ctx.ellipse(11, 0, 11, 4, 0, 0, Math.PI * 2);
          ctx.fill();
          ctx.restore();
        }
      }
      ctx.restore();
    }

    // Placement ghost with full structure preview & validity feedback
    if (mode === 'playing' && activeTool !== 'shoot' && activeTool !== 'repair') {
      const gx = mouse.worldX;
      const gy = mouse.worldY;
      const dC = Math.hypot(gx, gy);
      let tooClose = false;
      for (const st of s.structures) {
        if (dist(gx, gy, st.x, st.y) < 34) {
          tooClose = true;
          break;
        }
      }
      const onIsland = dC >= 52 && dC <= ISLAND_RADIUS - 12;
      const affordable = canAfford(COSTS[activeTool]);
      const valid = onIsland && !tooClose && affordable;

      ctx.save();
      if (activeTool === 'archer' || activeTool === 'cannon') {
        const range = activeTool === 'cannon' ? 265 : 245;
        ctx.strokeStyle = valid ? 'rgba(74, 222, 128, 0.55)' : 'rgba(248, 113, 113, 0.55)';
        ctx.fillStyle = valid ? 'rgba(74, 222, 128, 0.08)' : 'rgba(248, 113, 113, 0.08)';
        ctx.lineWidth = 2;
        ctx.setLineDash([6, 6]);
        ctx.beginPath();
        ctx.arc(gx, gy, range, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        ctx.setLineDash([]);
      }

      // Draw actual structure silhouette preview
      ctx.translate(gx, gy);
      ctx.globalAlpha = 0.65;
      if (activeTool === 'wall') {
        ctx.fillStyle = '#78350f';
        ctx.fillRect(-16, -16, 32, 32);
        ctx.strokeStyle = '#a16207';
        ctx.lineWidth = 3;
        ctx.strokeRect(-16, -16, 32, 32);
      } else if (activeTool === 'barricade') {
        ctx.fillStyle = '#92400e';
        ctx.fillRect(-17, -9, 34, 18);
        ctx.strokeStyle = '#fbbf24';
        ctx.lineWidth = 2;
        ctx.strokeRect(-17, -9, 34, 18);
        ctx.fillStyle = '#cbd5e1';
        for (const sx of [-11, 0, 11]) {
          ctx.beginPath();
          ctx.moveTo(sx - 4, -9);
          ctx.lineTo(sx, -18);
          ctx.lineTo(sx + 4, -9);
          ctx.closePath();
          ctx.fill();
          ctx.beginPath();
          ctx.moveTo(sx - 4, 9);
          ctx.lineTo(sx, 18);
          ctx.lineTo(sx + 4, 9);
          ctx.closePath();
          ctx.fill();
        }
      } else if (activeTool === 'archer') {
        ctx.fillStyle = '#475569';
        ctx.beginPath();
        ctx.arc(0, 0, 17, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#38bdf8';
        ctx.fillRect(0, -4, 20, 8);
        ctx.fillStyle = '#e2e8f0';
        ctx.beginPath();
        ctx.arc(0, 0, 8, 0, Math.PI * 2);
        ctx.fill();
      } else if (activeTool === 'cannon') {
        ctx.fillStyle = '#1e293b';
        ctx.beginPath();
        ctx.arc(0, 0, 19, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#f97316';
        ctx.fillRect(0, -6, 22, 12);
        ctx.fillStyle = '#475569';
        ctx.beginPath();
        ctx.arc(0, 0, 9, 0, Math.PI * 2);
        ctx.fill();
      }

      // Crisp green/red validity ring
      ctx.globalAlpha = 0.9;
      ctx.strokeStyle = valid ? '#4ade80' : '#f87171';
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.arc(0, 0, 22, 0, Math.PI * 2);
      ctx.stroke();

      // Compact status caption
      let caption = '';
      if (!onIsland) caption = 'Place on Island';
      else if (tooClose) caption = 'Too Close';
      else if (!affordable) caption = 'Need Resources';
      if (caption) {
        ctx.font = 'bold 11px "Segoe UI", system-ui, sans-serif';
        ctx.textAlign = 'center';
        ctx.fillStyle = '#0f172a';
        ctx.fillText(caption, 1, -28);
        ctx.fillStyle = '#fca5a5';
        ctx.fillText(caption, 0, -29);
      }

      ctx.restore();
    }

    // Enemies
    for (const e of s.enemies) {
      ctx.fillStyle = e.hitFlash > 0 ? '#ffffff' : e.color;
      ctx.beginPath();
      ctx.arc(e.x, e.y, e.r, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = 'rgba(0,0,0,0.45)';
      ctx.lineWidth = 2;
      ctx.stroke();

      if (e.hp < e.maxHp) {
        const bw = e.r * 2;
        ctx.fillStyle = 'rgba(0,0,0,0.55)';
        ctx.fillRect(e.x - bw / 2, e.y - e.r - 8, bw, 4);
        ctx.fillStyle = '#f87171';
        ctx.fillRect(e.x - bw / 2, e.y - e.r - 8, bw * clamp(e.hp / e.maxHp, 0, 1), 4);
      }
    }

    // Player (animated island guardian)
    const p = s.player;

    // Dash trail afterimages
    for (const tr of p.trail) {
      ctx.save();
      ctx.globalAlpha = (tr.life / 0.22) * 0.38;
      ctx.translate(tr.x, tr.y);
      ctx.rotate(tr.angle);
      ctx.fillStyle = '#7dd3fc';
      ctx.beginPath();
      ctx.arc(0, 0, p.r, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }

    ctx.save();
    const bob = Math.sin(p.walkPhase * 2) * 1.4 * p.speedRatio;
    const breathe = 1 + Math.sin(time * 3.4) * 0.03 * (1 - p.speedRatio);
    const stride = Math.sin(p.walkPhase) * 6.5 * p.speedRatio;

    ctx.translate(p.x, p.y);

    // Soft ground shadow
    ctx.fillStyle = 'rgba(15, 23, 42, 0.28)';
    ctx.beginPath();
    ctx.ellipse(2, 9, 13 * (1 - Math.abs(bob) * 0.04), 8.5, 0, 0, Math.PI * 2);
    ctx.fill();

    ctx.translate(0, bob);
    ctx.scale(breathe, breathe);
    ctx.rotate(p.angle);

    // Stepping boots / feet
    ctx.fillStyle = '#451a03';
    ctx.beginPath();
    ctx.ellipse(stride, -8, 5, 3.6, 0, 0, Math.PI * 2);
    ctx.ellipse(-stride, 8, 5, 3.6, 0, 0, Math.PI * 2);
    ctx.fill();

    // Flowing guardian cape
    const capeWave = Math.sin(time * 8 + p.walkPhase) * (2.5 + p.speedRatio * 3.5);
    ctx.fillStyle = p.hitFlash > 0 ? '#fecaca' : '#e11d48';
    ctx.beginPath();
    ctx.moveTo(-4, -9);
    ctx.quadraticCurveTo(-18, -11 + capeWave * 0.6, -24 - p.speedRatio * 5, -6 + capeWave);
    ctx.lineTo(-22 - p.speedRatio * 5, 6 + capeWave);
    ctx.quadraticCurveTo(-16, 11 + capeWave * 0.6, -4, 9);
    ctx.closePath();
    ctx.fill();

    // Quiver with arrows on back
    ctx.fillStyle = '#78350f';
    ctx.fillRect(-13, -7, 6, 14);
    ctx.fillStyle = '#fef08a';
    ctx.fillRect(-15, -5, 3, 2);
    ctx.fillRect(-15, 3, 3, 2);

    // Tunic / shoulders
    ctx.fillStyle = '#0f172a';
    ctx.beginPath();
    ctx.ellipse(0, 0, 12, 14, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = p.hitFlash > 0 ? '#fca5a5' : '#0284c7';
    ctx.beginPath();
    ctx.ellipse(0, 0, 9.5, 11.5, 0, 0, Math.PI * 2);
    ctx.fill();

    // Head & headband
    ctx.fillStyle = p.hitFlash > 0 ? '#ffffff' : '#fde68a';
    ctx.beginPath();
    ctx.arc(2, 0, 8, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#0ea5e9';
    ctx.fillRect(-2, -7.5, 5, 15);
    // Tiny eyes facing aim direction
    ctx.fillStyle = '#0f172a';
    ctx.beginPath();
    ctx.arc(6.5, -2.6, 1.3, 0, Math.PI * 2);
    ctx.arc(6.5, 2.6, 1.3, 0, Math.PI * 2);
    ctx.fill();

    // Wooden bow with recoil animation
    const recoilX = -p.bowRecoil * 4.5;
    ctx.translate(recoilX, 0);
    // Bowstring
    ctx.strokeStyle = 'rgba(248, 250, 252, 0.85)';
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.moveTo(11, -10);
    ctx.lineTo(6 - p.bowRecoil * 4, 0);
    ctx.lineTo(11, 10);
    ctx.stroke();
    // Bow arc
    ctx.strokeStyle = '#b45309';
    ctx.lineWidth = 3.2;
    ctx.beginPath();
    ctx.arc(8, 0, 11, -Math.PI * 0.44, Math.PI * 0.44);
    ctx.stroke();
    // Loaded arrow glint
    if (p.bowRecoil < 0.25) {
      ctx.strokeStyle = '#fef08a';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(6, 0);
      ctx.lineTo(20, 0);
      ctx.stroke();
    }

    ctx.restore();

    // Projectiles
    for (const pr of s.projectiles) {
      ctx.fillStyle = pr.color;
      ctx.beginPath();
      ctx.arc(pr.x, pr.y, pr.r, 0, Math.PI * 2);
      ctx.fill();
    }

    // Particles
    for (const pt of s.particles) {
      ctx.globalAlpha = clamp(pt.life / pt.maxLife, 0, 1);
      ctx.fillStyle = pt.color;
      ctx.beginPath();
      ctx.arc(pt.x, pt.y, pt.r, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.globalAlpha = 1;

    // Floating texts
    ctx.font = 'bold 13px "Segoe UI", system-ui, sans-serif';
    ctx.textAlign = 'center';
    for (const fl of s.floaters) {
      ctx.globalAlpha = clamp(fl.life / fl.maxLife, 0, 1);
      ctx.fillStyle = '#000';
      ctx.fillText(fl.text, fl.x + 1, fl.y + 1);
      ctx.fillStyle = fl.color;
      ctx.fillText(fl.text, fl.x, fl.y);
    }
    ctx.globalAlpha = 1;

    // Environmental Attacks: Tidal Waves
    for (const tw of s.tidalWaves) {
      ctx.save();
      ctx.rotate(tw.angle);
      ctx.translate(tw.dist, 0);
      ctx.globalAlpha = clamp(tw.power, 0.25, 0.9);
      const wg = ctx.createLinearGradient(-22, 0, 26, 0);
      wg.addColorStop(0, 'rgba(240, 249, 255, 0.92)');
      wg.addColorStop(0.35, 'rgba(56, 189, 248, 0.78)');
      wg.addColorStop(1, 'rgba(2, 132, 199, 0)');
      ctx.fillStyle = wg;
      ctx.beginPath();
      ctx.ellipse(0, 0, 26, tw.width * 0.55, 0, 0, Math.PI * 2);
      ctx.fill();
      // White foam crest
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.9)';
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.arc(-8, 0, tw.width * 0.48, -0.5, 0.5);
      ctx.stroke();
      ctx.restore();
    }

    // Environmental Attacks: Storm Lightning Telegraph & Bolts
    for (const ls of s.lightningStrikes) {
      ctx.save();
      if (!ls.struck) {
        const progress = 1 - ls.timer / 1.35;
        ctx.strokeStyle = `rgba(254, 240, 138, ${0.35 + progress * 0.6})`;
        ctx.fillStyle = `rgba(56, 189, 248, ${0.08 + progress * 0.16})`;
        ctx.lineWidth = 2.5;
        ctx.setLineDash([6, 5]);
        ctx.beginPath();
        ctx.arc(ls.x, ls.y, ls.r, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        ctx.setLineDash([]);
        // Shrinking strike ring
        ctx.strokeStyle = 'rgba(254, 240, 138, 0.85)';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.arc(ls.x, ls.y, ls.r * Math.max(0.1, 1 - progress), 0, Math.PI * 2);
        ctx.stroke();
      } else {
        const alpha = clamp(ls.flashLife / 0.28, 0, 1);
        ctx.fillStyle = `rgba(254, 240, 138, ${alpha * 0.45})`;
        ctx.beginPath();
        ctx.arc(ls.x, ls.y, ls.r * 1.1, 0, Math.PI * 2);
        ctx.fill();
        // Jagged bolt from sky
        ctx.strokeStyle = `rgba(255, 255, 255, ${alpha})`;
        ctx.lineWidth = 5;
        ctx.beginPath();
        ctx.moveTo(ls.x - 14, ls.y - 240);
        ctx.lineTo(ls.x + 12, ls.y - 160);
        ctx.lineTo(ls.x - 8, ls.y - 90);
        ctx.lineTo(ls.x, ls.y);
        ctx.stroke();
      }
      ctx.restore();
    }

    // Environmental Attacks: Falling Fire Meteors
    for (const m of s.meteors) {
      ctx.save();
      if (!m.impacted) {
        const progress = 1 - m.timer / 1.85;
        ctx.strokeStyle = `rgba(251, 146, 60, ${0.4 + progress * 0.55})`;
        ctx.fillStyle = `rgba(239, 68, 68, ${0.08 + progress * 0.2})`;
        ctx.lineWidth = 2.5;
        ctx.beginPath();
        ctx.arc(m.x, m.y, m.r, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();

        // Falling glowing fireball
        const fx = m.x - (1 - progress) * 140;
        const fy = m.y - (1 - progress) * 260;
        ctx.fillStyle = '#fb923c';
        ctx.beginPath();
        ctx.arc(fx, fy, 12, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#fef08a';
        ctx.beginPath();
        ctx.arc(fx, fy, 6, 0, Math.PI * 2);
        ctx.fill();
      } else {
        const alpha = clamp(m.flashLife / 0.4, 0, 1);
        ctx.fillStyle = `rgba(251, 146, 60, ${alpha * 0.5})`;
        ctx.beginPath();
        ctx.arc(m.x, m.y, m.r * 1.15, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    }

    // Soft drifting clouds / atmosphere
    for (const c of s.clouds) {
      ctx.save();
      ctx.translate(c.x, c.y);
      ctx.scale(c.scale, c.scale);
      ctx.fillStyle = `rgba(255, 255, 255, ${0.11 * (1 - s.nightFactor * 0.5)})`;
      ctx.beginPath();
      ctx.arc(0, 0, 42, 0, Math.PI * 2);
      ctx.arc(34, -10, 32, 0, Math.PI * 2);
      ctx.arc(-36, -6, 28, 0, Math.PI * 2);
      ctx.arc(14, 16, 30, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }

    ctx.restore();

    // Night tint overlay
    if (s.nightFactor > 0.01) {
      ctx.fillStyle = `rgba(15, 23, 42, ${s.nightFactor * 0.28})`;
      ctx.fillRect(0, 0, width, height);
    }
  }

  // ---------- Loop ----------
  function loop(now) {
    if (!lastFrame) lastFrame = now;
    const dt = Math.min(0.05, (now - lastFrame) / 1000);
    lastFrame = now;
    time += dt;

    update(dt);
    draw();
    requestAnimationFrame(loop);
  }
  requestAnimationFrame(loop);
})();
