// ═══════════════════════════════════════════════════
//  GLOSS CRUSH – Multiplayer Server v3.5
//  Node.js + Express + Socket.IO
//  With real-time Bot AI and physics-size absorption
// ═══════════════════════════════════════════════════

const express  = require('express');
const http     = require('http');
const socketIO = require('socket.io');
const cors     = require('cors');
const path     = require('path');

const app    = express();
const server = http.createServer(app);
const io     = socketIO(server, {
  cors: { origin: '*', methods: ['GET', 'POST'] },
  transports: ['websocket', 'polling'],
  pingInterval: 10000,
  pingTimeout: 5000
});

app.use(cors());
app.use(express.json());

// Serve the game HTML directly from this folder
app.use(express.static(path.join(__dirname)));
app.get('/', (req, res) => {
  res.sendFile(path.join(__dirname, 'gloss-crush-game.html'));
});

// ══════════════════════════════════════════════════
//  WORLD CONFIG
// ══════════════════════════════════════════════════
const WORLD_SIZE  = 2800;
const MAX_PLAYERS = 100;
const TICK_MS     = 50;      // 20 ticks/sec
const BASE_RADIUS = 26;
const MAX_RADIUS  = 160;
const ITEMS_TOTAL = 140;

// ══════════════════════════════════════════════════
//  STATE & BOTS DATA
// ══════════════════════════════════════════════════
const players  = new Map();
const bots     = new Map();
let   gameItems = [];
let   currentEvent = null;
let   eventTimeout = null;

const BOT_NAMES = [
  'GlamQueen💅', 'LashLover💄', 'GlossDiva✨', 'BeautyBoss👑', 'BlushBabe🩷',
  'VogueVixen💋', 'RunwayRival💄', 'ChicCreator✨', 'PowderPrincess🫧', 'MascaraMuse🎀'
];

// ══════════════════════════════════════════════════
//  COSMETICS
// ══════════════════════════════════════════════════
const COSMETICS = [
  // TIER 1 – Starter (tiny cosmetics)
  { e:'💅', s:1,  sz:8,  c:'#f9a8d4', tier:1, name:'Nail Polish' },
  { e:'💄', s:2,  sz:9,  c:'#ff6eb4', tier:1, name:'Lipstick' },
  { e:'🩷', s:1,  sz:7,  c:'#fda4af', tier:1, name:'Blush Drop' },
  { e:'✨', s:2,  sz:8,  c:'#fef08a', tier:1, name:'Shimmer' },
  { e:'🫧', s:1,  sz:7,  c:'#a5f3fc', tier:1, name:'Bubble' },
  { e:'💕', s:2,  sz:9,  c:'#f9a8d4', tier:1, name:'Hearts' },
  { e:'🪥', s:1,  sz:8,  c:'#93c5fd', tier:1, name:'Brush' },
  { e:'🧊', s:1,  sz:7,  c:'#bfdbfe', tier:1, name:'Ice Cube' },

  // TIER 2 – Rising (small cosmetics)
  { e:'🎀', s:4,  sz:12, c:'#fda4af', tier:2, name:'Ribbon' },
  { e:'💋', s:5,  sz:13, c:'#fb7185', tier:2, name:'Kiss Mark' },
  { e:'🧴', s:4,  sz:14, c:'#67e8f9', tier:2, name:'Lotion' },
  { e:'🪄', s:5,  sz:13, c:'#c4b5fd', tier:2, name:'Wand' },
  { e:'🌸', s:4,  sz:12, c:'#f9a8d4', tier:2, name:'Cherry Blossom' },
  { e:'🫦', s:5,  sz:14, c:'#f43f5e', tier:2, name:'Lips' },
  { e:'🌺', s:4,  sz:13, c:'#e879f9', tier:2, name:'Hibiscus' },

  // TIER 3 – Pro (medium cosmetics)
  { e:'💎', s:10, sz:18, c:'#93c5fd', tier:3, name:'Diamond' },
  { e:'🪷', s:8,  sz:16, c:'#e879f9', tier:3, name:'Lotus' },
  { e:'🧪', s:9,  sz:17, c:'#a78bfa', tier:3, name:'Serum' },
  { e:'🎭', s:10, sz:18, c:'#fbbf24', tier:3, name:'Face Mask' },
  { e:'🩰', s:8,  sz:16, c:'#fda4af', tier:3, name:'Ballet Slipper' },
  { e:'🦋', s:9,  sz:17, c:'#67e8f9', tier:3, name:'Butterfly' },

  // TIER 4 – Luxury (big cosmetics)
  { e:'🌟', s:18, sz:22, c:'#fff',    tier:4, name:'Star' },
  { e:'👑', s:22, sz:24, c:'#fde047', tier:4, name:'Crown' },
  { e:'🏆', s:20, sz:23, c:'#fbbf24', tier:4, name:'Trophy' },
  { e:'💐', s:18, sz:22, c:'#f9a8d4', tier:4, name:'Bouquet' },
  { e:'🎪', s:20, sz:24, c:'#c77dff', tier:4, name:'Big Top' },

  // TIER 5 – Legendary (huge, rare)
  { e:'🏰', s:40, sz:30, c:'#ffd166', tier:5, name:'Castle' },
  { e:'🌈', s:35, sz:28, c:'#ff6eb4', tier:5, name:'Rainbow' },
  { e:'🦄', s:45, sz:32, c:'#e879f9', tier:5, name:'Unicorn' },
  { e:'🔮', s:38, sz:29, c:'#a78bfa', tier:5, name:'Crystal Ball' },
  { e:'💝', s:50, sz:34, c:'#ff6eb4', tier:5, name:'Gift Heart' },
];

function getZoneIndex(x, y) {
  return (y < WORLD_SIZE / 2 ? 0 : 2) + (x < WORLD_SIZE / 2 ? 0 : 1);
}

function spawnItemAt(x, y) {
  let tier;
  // Center Vault (coordinates 1150 - 1650)
  if (x >= 1150 && x <= 1650 && y >= 1150 && y <= 1650) {
    tier = Math.random() < 0.35 ? 5 : 4;
  } else {
    const zIdx = getZoneIndex(x, y);
    if (zIdx === 0) tier = 1;
    else if (zIdx === 1) tier = 2;
    else if (zIdx === 2) tier = Math.random() < 0.7 ? 3 : 4;
    else tier = Math.random() < 0.7 ? 4 : 5;
  }

  const pool = COSMETICS.filter(c => c.tier === tier);
  const c = pool[Math.floor(Math.random() * pool.length)] || COSMETICS[0];

  return {
    id: Math.random().toString(36).substring(2, 11),
    x: Math.round(x),
    y: Math.round(y),
    ...c
  };
}

function spawnItem() {
  const x = Math.random() * WORLD_SIZE;
  const y = Math.random() * WORLD_SIZE;
  return spawnItemAt(x, y);
}

function initItems() {
  gameItems = Array.from({ length: ITEMS_TOTAL }, spawnItem);
}

// ══════════════════════════════════════════════════
//  BOT ENGINE AI & LOGIC
// ══════════════════════════════════════════════════
function spawnBot(slotId) {
  const name = `[Bot] ${BOT_NAMES[slotId % BOT_NAMES.length]}`;
  const bot = {
    id: `bot_${slotId}`,
    name: name,
    x: Math.random() * WORLD_SIZE,
    y: Math.random() * WORLD_SIZE,
    radius: BASE_RADIUS,
    score: 0,
    color: ['#ff6eb4','#b06bff','#3df0ff','#ffd166','#ff8fab'][slotId % 5],
    skin: ['strawberry', 'neon', 'rosegold', 'galaxy'][slotId % 4],
    vx: 0, vy: 0,
    kills: 0,
    alive: true,
    protectedUntil: 0,
    respawnTime: null
  };
  bots.set(bot.id, bot);
}

function initBots() {
  // Spawns 6 active bot slots
  for (let i = 0; i < 6; i++) {
    spawnBot(i);
  }
}

function updateBots() {
  const alivePlayers = [...players.values()].filter(p => p.alive);
  const aliveBots = [...bots.values()].filter(b => b.alive);
  const allAlives = [...alivePlayers, ...aliveBots];

  for (const bot of bots.values()) {
    if (!bot.alive) {
      if (!bot.respawnTime) bot.respawnTime = Date.now() + 4000; // 4s respawn
      if (Date.now() > bot.respawnTime) {
        bot.alive = true;
        bot.x = Math.random() * WORLD_SIZE;
        bot.y = Math.random() * WORLD_SIZE;
        bot.radius = BASE_RADIUS;
        bot.score = 0;
        bot.respawnTime = null;
      }
      continue;
    }

    // Bot AI Decision Vector
    let steerX = 0, steerY = 0;
    
    // 1. Flee from larger threats (wider detection radius)
    let threat = null, threatDist = 400;
    for (const p of allAlives) {
      if (p.id === bot.id) continue;
      if (p.radius > bot.radius * 1.08) {
        const dx = bot.x - p.x;
        const dy = bot.y - p.y;
        const d = Math.sqrt(dx*dx + dy*dy);
        if (d < threatDist) { threatDist = d; threat = p; }
      }
    }

    if (threat) {
      const dx = bot.x - threat.x;
      const dy = bot.y - threat.y;
      const d = Math.sqrt(dx*dx + dy*dy) || 1;
      steerX = (dx / d) * 4.8;
      steerY = (dy / d) * 4.8;
    } else {
      // 2. Chase smaller target preys (wider range, faster speed)
      let prey = null, preyDist = 500;
      for (const p of allAlives) {
        if (p.id === bot.id) continue;
        if (p.protectedUntil && p.protectedUntil > Date.now()) continue; // Skip protected
        if (bot.radius > p.radius * 1.08) {
          const dx = p.x - bot.x;
          const dy = p.y - bot.y;
          const d = Math.sqrt(dx*dx + dy*dy);
          if (d < preyDist) { preyDist = d; prey = p; }
        }
      }

      if (prey) {
        const dx = prey.x - bot.x;
        const dy = prey.y - bot.y;
        const d = Math.sqrt(dx*dx + dy*dy) || 1;
        steerX = (dx / d) * 4.2;
        steerY = (dy / d) * 4.2;
      } else {
        // 3. Wandering to closest edible cosmetic (uses physics size rule: bot.radius > it.sz * 0.95)
        let item = null, itemDist = 99999;
        for (const it of gameItems) {
          if (bot.radius > it.sz * 0.95) {
            const dx = it.x - bot.x;
            const dy = it.y - bot.y;
            const d = Math.sqrt(dx*dx + dy*dy);
            if (d < itemDist) { itemDist = d; item = it; }
          }
        }

        if (item) {
          const dx = item.x - bot.x;
          const dy = item.y - bot.y;
          const d = Math.sqrt(dx*dx + dy*dy) || 1;
          steerX = (dx / d) * 3.4;
          steerY = (dy / d) * 3.4;
        }
      }
    }

    // Apply movement speeds (snappier acceleration)
    bot.vx = lerp(bot.vx || 0, steerX, 0.28);
    bot.vy = lerp(bot.vy || 0, steerY, 0.28);
    bot.x = clamp(bot.x + bot.vx, bot.radius, WORLD_SIZE - bot.radius);
    bot.y = clamp(bot.y + bot.vy, bot.radius, WORLD_SIZE - bot.radius);

    // Bot items collision
    for (let i = gameItems.length - 1; i >= 0; i--) {
      const it = gameItems[i];
      const dx = bot.x - it.x;
      const dy = bot.y - it.y;
      const d = Math.sqrt(dx*dx + dy*dy);

      // Eat if item fits in hole (radius > size)
      if (bot.radius > it.sz * 0.95 && d < bot.radius + it.sz * 0.5) {
        let scoreGain = it.s;
        if (currentEvent && currentEvent.type === 'beauty_sale') {
          const itemZone = getZoneIndex(it.x, it.y);
          if (itemZone === currentEvent.zoneIndex) {
            scoreGain *= 2;
          }
        }

        bot.score += scoreGain;
        bot.radius = Math.min(MAX_RADIUS, bot.radius + it.sz * 0.085);
        gameItems.splice(i, 1);

        let newItem = null;
        if (!it.id.startsWith('rain_') && it.id !== 'viral_drop') {
          newItem = spawnItem();
          gameItems.push(newItem);
        }

        io.emit('item:absorbed', {
          itemId: it.id,
          playerId: bot.id,
          scoreGain: scoreGain,
          radius: bot.radius,
          newItem: newItem
        });
      }
    }

    // Bot PvP collision (Bot eating other players/bots)
    for (const p of allAlives) {
      if (p.id === bot.id) continue;
      if (p.protectedUntil && p.protectedUntil > Date.now()) continue;

      const dx = bot.x - p.x;
      const dy = bot.y - p.y;
      const d = Math.sqrt(dx*dx + dy*dy);

      if (d < bot.radius + p.radius && bot.radius > p.radius * 1.08) {
        p.alive = false;
        bot.score += Math.floor(p.score * 0.5) + 200;
        bot.radius = Math.min(MAX_RADIUS, bot.radius + p.radius * 0.25);
        bot.kills++;

        // Drop cosmetics around victim
        const dropCount = Math.min(22, Math.max(8, Math.floor(p.radius / 2.8)));
        const droppedItems = [];
        for (let j = 0; j < dropCount; j++) {
          const angle = Math.random() * Math.PI * 2;
          const dist = Math.random() * p.radius * 1.8;
          const dropX = clamp(p.x + Math.cos(angle) * dist, 50, WORLD_SIZE - 50);
          const dropY = clamp(p.y + Math.sin(angle) * dist, 50, WORLD_SIZE - 50);
          const item = spawnItemAt(dropX, dropY);
          item.s = Math.round(item.s * 1.5);
          gameItems.push(item);
          droppedItems.push(item);
        }

        io.emit('player:killed', {
          killerId: bot.id,
          killerName: bot.name,
          killerSkin: bot.skin,
          killerRadius: bot.radius,
          victimId: p.id,
          victimName: p.name,
          droppedItems: droppedItems
        });
      }
    }
  }
}

// ══════════════════════════════════════════════════
//  DYNAMIC EVENTS ENGINE
// ══════════════════════════════════════════════════
function triggerRandomEvent() {
  if (currentEvent) return;

  const events = ['makeup_rain', 'viral_drop', 'beauty_sale'];
  const eventType = events[Math.floor(Math.random() * events.length)];

  currentEvent = {
    type: eventType,
    startedAt: Date.now(),
    duration: 30000
  };

  if (eventType === 'makeup_rain') {
    const tempItems = [];
    for (let i = 0; i < 40; i++) {
      const item = spawnItem();
      item.id = 'rain_' + item.id;
      item.s *= 2;
      gameItems.push(item);
      tempItems.push(item);
    }
    io.emit('event:start', { type: eventType, items: tempItems });

    eventTimeout = setTimeout(() => {
      gameItems = gameItems.filter(it => {
        if (it.id.startsWith('rain_')) {
          io.emit('item:removed', { itemId: it.id });
          return false;
        }
        return true;
      });
      io.emit('event:end', { type: eventType });
      currentEvent = null;
    }, 30000);

  } else if (eventType === 'viral_drop') {
    const viralItem = {
      id: 'viral_drop',
      x: WORLD_SIZE / 2,
      y: WORLD_SIZE / 2,
      e: '👑', 
      s: 120,
      sz: 48,
      c: '#ffd166',
      tier: 5,
      name: 'Golden Lip Gloss'
    };
    gameItems.push(viralItem);
    io.emit('event:start', { type: eventType, item: viralItem });

    eventTimeout = setTimeout(() => {
      const idx = gameItems.findIndex(it => it.id === 'viral_drop');
      if (idx !== -1) {
        gameItems.splice(idx, 1);
        io.emit('item:removed', { itemId: 'viral_drop' });
      }
      io.emit('event:end', { type: eventType });
      currentEvent = null;
    }, 45000);

  } else if (eventType === 'beauty_sale') {
    const zoneIndex = Math.floor(Math.random() * 4);
    currentEvent.zoneIndex = zoneIndex;
    io.emit('event:start', { type: eventType, zoneIndex });

    eventTimeout = setTimeout(() => {
      io.emit('event:end', { type: eventType });
      currentEvent = null;
    }, 30000);
  }
}

// Trigger events every 90 seconds
setInterval(triggerRandomEvent, 90000);

// ══════════════════════════════════════════════════
//  SOCKET HANDLERS
// ══════════════════════════════════════════════════
io.on('connection', socket => {
  console.log(`[+] ${socket.id} connected  (total: ${players.size + 1})`);

  if (players.size >= MAX_PLAYERS) {
    socket.emit('server:full');
    socket.disconnect();
    return;
  }

  // ── player:join ──────────────────────────────
  socket.on('player:join', data => {
    const p = {
      id:     socket.id,
      name:   sanitize(data.name || `Glam${Math.floor(Math.random() * 9999)}`),
      x:      clamp(data.x || WORLD_SIZE / 2, BASE_RADIUS, WORLD_SIZE - BASE_RADIUS),
      y:      clamp(data.y || WORLD_SIZE / 2, BASE_RADIUS, WORLD_SIZE - BASE_RADIUS),
      radius: BASE_RADIUS,
      score:  0,
      color:  data.color || '#b06bff',
      skin:   data.skin || 'default',
      vx: 0, vy: 0,
      kills: 0,
      alive: true,
      protectedUntil: Date.now() + 5000,
      lastUpdate: Date.now()
    };
    players.set(socket.id, p);

    const activeBots = [...bots.values()].filter(b => b.alive);
    socket.emit('game:init', {
      playerId:    socket.id,
      worldSize:   WORLD_SIZE,
      items:       gameItems,
      players:     [...players.values(), ...activeBots],
      activeEvent: currentEvent
    });

    socket.broadcast.emit('player:joined', { player: p });
  });

  // ── player:move ──────────────────────────────
  socket.on('player:move', data => {
    const p = players.get(socket.id);
    if (!p || !p.alive) return;
    p.x      = clamp(data.x, p.radius, WORLD_SIZE - p.radius);
    p.y      = clamp(data.y, p.radius, WORLD_SIZE - p.radius);
    p.vx     = clamp(data.vx || 0, -25, 25);
    p.vy     = clamp(data.vy || 0, -25, 25);
    p.radius = clamp(data.radius || p.radius, BASE_RADIUS, MAX_RADIUS);
    p.score  = data.score || p.score;
    p.lastUpdate = Date.now();
  });

  // ── player:absorb ────────────────────────────
  socket.on('player:absorb', data => {
    const p = players.get(socket.id);
    if (!p || !p.alive) return;
    const idx = gameItems.findIndex(it => it.id === data.itemId);
    if (idx !== -1) {
      const item = gameItems[idx];
      let scoreGain = item.s;

      if (currentEvent && currentEvent.type === 'beauty_sale') {
        const itemZone = getZoneIndex(item.x, item.y);
        if (itemZone === currentEvent.zoneIndex) {
          scoreGain *= 2;
        }
      }

      p.score  += scoreGain;
      p.radius  = Math.min(MAX_RADIUS, p.radius + item.sz * 0.085);
      gameItems.splice(idx, 1);

      let newItem = null;
      if (!item.id.startsWith('rain_') && item.id !== 'viral_drop') {
        newItem = spawnItem();
        gameItems.push(newItem);
      }

      io.emit('item:absorbed', {
        itemId:    data.itemId,
        playerId:  socket.id,
        scoreGain: scoreGain,
        radius:    p.radius,
        newItem:   newItem
      });
    }
  });

  // ── player:kill ──────────────────────────────
  socket.on('player:kill', data => {
    const killer = players.get(socket.id);
    // Target could be a human player or a bot!
    const victim = players.get(data.victimId) || bots.get(data.victimId);
    if (!killer || !victim || !killer.alive || !victim.alive) return;

    if (victim.protectedUntil && victim.protectedUntil > Date.now()) return;
    if (killer.protectedUntil && killer.protectedUntil > Date.now()) return;
    if (killer.radius < victim.radius * 1.08) return;

    killer.score  += Math.floor(victim.score * 0.5) + 200;
    killer.radius  = Math.min(MAX_RADIUS, killer.radius + victim.radius * 0.25);
    killer.kills++;
    victim.alive   = false;

    // Spawn cosmetic explosion death drop items
    const dropCount = Math.min(22, Math.max(8, Math.floor(victim.radius / 2.8)));
    const droppedItems = [];
    for (let i = 0; i < dropCount; i++) {
      const angle = Math.random() * Math.PI * 2;
      const dist = Math.random() * victim.radius * 1.8;
      const dropX = clamp(victim.x + Math.cos(angle) * dist, 50, WORLD_SIZE - 50);
      const dropY = clamp(victim.y + Math.sin(angle) * dist, 50, WORLD_SIZE - 50);
      
      const item = spawnItemAt(dropX, dropY);
      item.s = Math.round(item.s * 1.5);
      gameItems.push(item);
      droppedItems.push(item);
    }

    io.emit('player:killed', {
      killerId:     socket.id,
      killerName:   killer.name,
      killerSkin:   killer.skin,
      killerRadius: killer.radius,
      victimId:     data.victimId,
      victimName:   victim.name,
      droppedItems: droppedItems
    });
  });

  // ── player:die ───────────────────────────────
  socket.on('player:die', () => {
    const p = players.get(socket.id);
    if (p) p.alive = false;
  });

  // ── player:boost ─────────────────────────────
  socket.on('player:boost', () => {
    socket.broadcast.emit('player:boosted', { playerId: socket.id });
  });

  // ── disconnect ───────────────────────────────
  socket.on('disconnect', () => {
    const p = players.get(socket.id);
    players.delete(socket.id);
    io.emit('player:left', { playerId: socket.id });
  });
});

// ══════════════════════════════════════════════════
//  GAME TICK – broadcast state + bot triggers 20×/sec
// ══════════════════════════════════════════════════
setInterval(() => {
  updateBots(); // Execute AI loops

  const alivePlayers = [...players.values()].filter(p => p.alive);
  const aliveBots = [...bots.values()].filter(b => b.alive);
  const allAlives = [...alivePlayers, ...aliveBots];

  if (players.size === 0) return; // Silent if no human players

  const now = Date.now();
  for (const [id, p] of players) {
    if (now - p.lastUpdate > 30000) {
      players.delete(id);
      io.emit('player:left', { playerId: id });
    }
  }

  const leaderboard = [...allAlives]
    .sort((a, b) => b.score - a.score)
    .slice(0, 10)
    .map((p, i) => ({ rank: i + 1, id: p.id, name: p.name, score: p.score, kills: p.kills }));

  io.emit('game:state', {
    players: allAlives.map(p => ({
      id: p.id, name: p.name,
      x: p.x, y: p.y,
      radius: p.radius, score: p.score,
      color: p.color, alive: p.alive,
      skin: p.skin,
      protected: p.protectedUntil && p.protectedUntil > now
    })),
    leaderboard,
    playerCount: players.size + aliveBots.length
  });
}, TICK_MS);

// ══════════════════════════════════════════════════
//  REST / HELPERS
// ══════════════════════════════════════════════════
app.get('/api/status', (_, res) => res.json({
  players:  players.size,
  bots:     [...bots.values()].filter(b=>b.alive).length,
  uptime:   process.uptime().toFixed(1)
}));

const clamp    = (v, min, max) => Math.max(min, Math.min(max, v));
const lerp     = (a, b, t) => a + (b - a) * t;
const sanitize = s => String(s).replace(/[<>&"]/g, '').substring(0, 20);

const PORT = process.env.PORT || 3000;
initItems();
initBots();

server.listen(PORT, () => {
  console.log(`\n🎀 GLOSS CRUSH Server v3.5`);
  console.log(`   http://localhost:${PORT}`);
  console.log(`   World: ${WORLD_SIZE}×${WORLD_SIZE}  |  Bots active: 6  |  Max players: ${MAX_PLAYERS}\n`);
});

module.exports = { app, server, io };
