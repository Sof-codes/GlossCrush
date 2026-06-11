# 🎀 GLOSS CRUSH — Full Technical Documentation

> **Version 3.5** | Multiplayer Beauty Arcade Game
> Built with Node.js + Express + Socket.IO + HTML5 Canvas

---

## 📁 Project Structure

```
files/
├── gloss-crush-game.html    # Complete frontend (HTML + CSS + JS) — single-page game client
├── gloss-crush-server.js    # Node.js multiplayer server with bot AI engine
├── package.json             # Dependencies & scripts
├── .gitignore               # Excludes node_modules from version control
└── node_modules/            # Auto-installed dependencies (do NOT commit)
```

**Total files needed to run: 3** (`package.json`, `gloss-crush-server.js`, `gloss-crush-game.html`)

---

## 🎮 Game Overview

**Gloss Crush** is a real-time multiplayer .io-style game set in a beauty/cosmetics theme. Players control a "black hole" that absorbs makeup items scattered across a 2800×2800 world map. The bigger you get, the more items (and other players) you can absorb.

### Core Mechanics
- **Move** your void (black hole) with the mouse cursor
- **Absorb** cosmetics that are smaller than your hole radius
- **Grow** — each item absorbed increases your radius and score
- **Kill** other players/bots by overlapping them when you're ≥8% larger
- **Survive** — larger players and bots can absorb YOU

---

## 🗺️ World Map & Zones

The 2800×2800 world is divided into **4 quadrants** + a **center vault**:

| Zone | Location | Item Tiers | Difficulty |
|------|----------|------------|------------|
| **Starter Meadow** | Top-left (0,0 → 1400,1400) | Tier 1 only | Easy — safe for beginners |
| **Rising Garden** | Top-right (1400,0 → 2800,1400) | Tier 2 only | Medium |
| **Pro Parlor** | Bottom-left (0,1400 → 1400,2800) | Tier 3-4 | Hard |
| **Elite Lounge** | Bottom-right (1400,1400 → 2800,2800) | Tier 4-5 | Very Hard |
| **💎 Luxury Vault** | Center (1150,1150 → 1650,1650) | Tier 4-5 (40% legendary) | Extreme risk/reward |

### Zone Weather Effects
Each zone has a unique visual weather effect rendered on canvas:
- **Starter**: Falling sparkles (gentle shimmer)
- **Rising**: Floating petals
- **Pro**: Swirling glitter
- **Elite**: Neon aurora flashes

---

## 💄 Cosmetics & Item Tiers

Items are spawned across the map and award different scores based on tier:

| Tier | Name | Score | Size (px) | Examples |
|------|------|-------|-----------|----------|
| **1** | Starter | 1-2 | 7-9 | 💅💄🩷✨🫧💕🪥🧊 |
| **2** | Rising | 4-5 | 12-14 | 🎀💋🧴🪄🌸🫦🌺 |
| **3** | Pro | 8-10 | 16-18 | 💎🪷🧪🎭🩰🦋 |
| **4** | Luxury | 18-22 | 22-24 | 🌟👑🏆💐🎪 |
| **5** | Legendary | 35-50 | 28-34 | 🏰🌈🦄🔮💝 |

### Absorption Rules
- You can only absorb items where `your_radius > item_size × 0.95`
- Items too large for you show a 🔒 lock icon and appear translucent
- Absorbed items respawn at random positions in their original zone tier

---

## 🤖 Bot AI Engine (Server-Side)

6 bots are always active in the arena. Each runs on a **3-priority decision vector** every server tick (50ms / 20 ticks per second):

### AI Decision Priority Stack
1. **FLEE** — If any alive entity has `radius > bot.radius × 1.08`, the bot flees at speed 4.8. Detection range: 400px.
2. **CHASE PREY** — If a smaller entity exists with `bot.radius > prey.radius × 1.08`, the bot chases at speed 4.2. Detection range: 500px. Protected players are skipped.
3. **FORAGE** — If no threats or prey, the bot moves toward the nearest edible cosmetic item at speed 3.4.

### Bot Movement Physics
- Acceleration: `lerp(current_velocity, target_steer, 0.28)` — snappy but smooth
- Position: Clamped to world bounds with radius offset
- Collision: Same rules as players — instant kill on overlap if 8% larger

### Bot Names & Skins
Bots use themed names like `[Bot] GlamQueen💅`, `[Bot] LashLover💄`, etc. Each has a randomly assigned skin from: `strawberry`, `neon`, `rosegold`, `galaxy`.

### Bot Respawn
Dead bots respawn after 4 seconds at a random position with base radius and 0 score.

---

## 🌀 Player Void Rendering

Each player (local and remote) is rendered as an animated **black hole** using the `drawVoid()` function:

### Available Skins
| Skin | Visual Style |
|------|-------------|
| **Default** | Purple-pink gradient with spinning orbital rings |
| **Strawberry** | Warm pink-coral tones with petal-like outer glow |
| **Neon** | Cyan-electric blue with pulsing neon rings |
| **Rosegold** | Warm gold-pink metallic shimmer |
| **Galaxy** | Deep purple with starfield sparkles |

Each skin uses multiple layered `radialGradient` fills and animated rotation.

---

## ⚡ Boost System

- **Activation**: Click the Boost button or press **Spacebar**
- **Effect**: 1.55× speed multiplier for ~45 frames
- **Cooldown**: 240 frames (~4 seconds at 60fps)
- **Visual**: Pulsing outer glow ring during boost, button shows cooldown animation

---

## 🔥 Combo System

Absorbing items of the **same type** within a time window triggers a combo:

- **3 matching items** → 2× score multiplier for 6 seconds
- Visual: Toast notification + combo sound effect
- Timer: Combo chain resets if no matching item is absorbed within the window

---

## 📊 Leaderboard

- Displays top 10 players/bots sorted by score
- Updates every server tick (50ms)
- Shows rank, name, and score
- Player's own entry is highlighted

---

## 🎯 XP & Leveling

### XP Sources
| Action | XP Awarded |
|--------|-----------|
| Absorb item | `tier × 8` + `score × 0.6` |
| Kill a player/bot | 200 XP |
| Close Call (near miss) | 50 XP |
| Combo trigger | Bonus from multiplied scores |

### Level Curve
- Level formula: `floor(sqrt(xp / 80))`
- XP persists across matches in `localStorage`
- Level-up triggers a celebratory animation + sound effect cascade

---

## 🏆 Achievements System

Tracked in `localStorage` and displayed in the lobby:

| Achievement | Requirement |
|-------------|-------------|
| First Blood | Get your first kill |
| Collector | Absorb 50 cosmetics in one match |
| Predator | 3-kill streak |
| Survivor | Survive 2 minutes |
| Giant | Reach 4× base size |
| Dominator | Reach #1 on leaderboard |

---

## 🎪 Dynamic Events (Server-Side)

Random events trigger every 60-90 seconds:

### 1. Makeup Rain 🌧️
- 40 bonus items spawn across the map (2× normal score)
- Items have `rain_` prefix in their IDs
- Rain items are removed after 30 seconds
- Announced to all players via `event:start` socket event

### 2. Viral Drop 👑
- A single high-value item spawns at world center (1400, 1400)
- Worth 100 points, size 36px, Tier 5
- ID: `viral_drop` — not replaced when absorbed
- Creates a rush to the center

### 3. Beauty Sale 💰
- A random zone gets 2× score multiplier
- Lasts 30 seconds
- Affects both players and bots
- Zone index stored in `currentEvent.zoneIndex`

---

## 🔌 Socket.IO Protocol

### Client → Server Events

| Event | Payload | Description |
|-------|---------|-------------|
| `player:join` | `{name, color, skin}` | Register new player |
| `player:move` | `{x, y, radius, score}` | Position update (throttled) |
| `player:absorb` | `{itemId, score, radius}` | Claim item absorption |
| `player:kill` | `{victimId}` | Claim PvP kill |

### Server → Client Events

| Event | Payload | Description |
|-------|---------|-------------|
| `game:init` | `{playerId, items[], players[], activeEvent}` | Initial game state |
| `game:state` | `{players[], leaderboard[], playerCount}` | Periodic state (20/sec) |
| `item:absorbed` | `{itemId, playerId, scoreGain, radius, newItem}` | Item consumed |
| `item:removed` | `{itemId}` | Item despawned (rain end) |
| `player:killed` | `{killerId, killerName, ..., victimId, victimName, droppedItems[]}` | Kill event |
| `player:left` | `{playerId}` | Player disconnected |
| `event:start` | `{type, items?, zoneIndex?}` | Dynamic event begins |
| `event:end` | `{type}` | Dynamic event ends |
| `game:announcement` | `{message}` | Server announcement |

---

## 🎨 Rendering Pipeline

The game runs at native `requestAnimationFrame` (~60fps) with these rendering stages:

1. **Clear & Background** — Zone-colored fill
2. **Grid** — Dynamic grid lines with zone-tinted colors
3. **World Border** — Dashed zone divider lines at world midpoints
4. **Luxury Vault** — Golden bordered rectangle in center
5. **Items** — All cosmetics via `renderItem()` (emoji pre-cached on offscreen canvas)
6. **Particles** — Physics-driven particle effects from absorptions/kills
7. **Weather** — Zone-specific ambient effects
8. **Remote Players** — Interpolated bot/player voids with labels
9. **Local Player** — Player's own void + label + shield if protected
10. **Minimap** — 110×110px corner map showing all entities

### Performance Optimizations
- **Emoji Caching**: Each unique emoji is pre-rendered once to an offscreen canvas, then drawn via `drawImage` (avoids expensive font rendering every frame)
- **Gradient Caching**: Radial gradients are cached by rounded radius (nearest 4px) to avoid GC thrashing during scale animations
- **DOM Throttling**: HUD text (score, size) only updates on value change
- **Viewport Culling**: Items outside screen bounds + margin are skipped
- **Particle Cap**: Max 100 active particles
- **GPU Cursor**: Cursor ring uses `translate3d` CSS for GPU compositing

---

## 🖥️ HUD Elements

| Element | Location | Function |
|---------|----------|----------|
| Score display | Top bar | Current match score |
| Size display | Top bar | Current radius as multiplier (e.g. "2.3×") |
| Player count | Top bar | Online player + bot count |
| Leaderboard | Right side | Top 10 rankings |
| Minimap | Bottom-right | World overview with colored dots |
| Boost button | Bottom bar | Activate speed boost |
| Pause button | Bottom bar | Toggle pause menu |
| Exit button | Bottom bar | Return to main lobby |
| Level/XP bar | Lobby screen | Persistent progression |
| Connection indicator | Top bar | Server connection status (🟢/🔴) |

---

## ⌨️ Controls

| Input | Action |
|-------|--------|
| **Mouse movement** | Steer void toward cursor |
| **Left click / Boost btn** | Activate speed boost |
| **Spacebar** | Activate speed boost |
| **Escape / P** | Toggle pause menu |
| **Exit button (✕)** | Return to lobby |

---

## 💀 Death & Respawn

When killed:
1. Player's cosmetics drop as scattered items (8-22 items based on radius)
2. Dropped items have 1.5× normal score value
3. Death overlay shows killer name, their skin, and stats
4. Options: **Respawn** (new position, base radius) or **Spectate** (follow other players)
5. 3-second spawn protection (shield visual) on respawn

---

## 👁️ Spectate Mode

After death, players can enter spectator mode:
- Camera follows a random alive player/bot
- Cycle between targets with the Cycle button
- Spectator HUD shows target name and stats
- Can exit to lobby or respawn at any time

---

## 🔊 Sound System

Uses Web Audio API for procedural sound effects (no audio files needed):

| Sound | Trigger | Type |
|-------|---------|------|
| Absorb | Item collected | Sine wave, pitch scales with tier |
| Boost | Speed boost activated | Sawtooth + triangle layered |
| Kill | PvP kill | 4-tone ascending sawtooth cascade |
| Zone Change | Enter new zone | Dual-tone sine |
| Combo | 3-match combo | 4-tone ascending sine cascade |
| Close Call | Near-miss escape | Dual high-pitch sine |
| Level Up | XP level increase | 5-tone ascending sine cascade |

SFX can be toggled on/off via the pause menu.

---

## 💾 Local Storage (Persistence)

| Key Pattern | Data | Purpose |
|-------------|------|---------|
| `glossCrush_xp` | Number | Accumulated XP across sessions |
| `glossCrush_stats` | JSON | Lifetime stats (kills, games, top score, etc.) |
| `glossCrush_ach` | JSON | Unlocked achievements |
| `glossCrush_name` | String | Last-used player name |
| `glossCrush_skin` | String | Selected skin ID |
| `glossCrush_color` | String | Selected color hex |

---

## 🔧 Server Configuration

| Constant | Value | Description |
|----------|-------|-------------|
| `WORLD_SIZE` | 2800 | World dimensions in pixels |
| `MAX_PLAYERS` | 100 | Max simultaneous human players |
| `TICK_MS` | 50 | Server tick interval (20 ticks/sec) |
| `BASE_RADIUS` | 26 | Starting void radius |
| `MAX_RADIUS` | 160 | Maximum void radius |
| `ITEMS_TOTAL` | 140 | Items on the map at any time |
| Bots | 6 | Always-active AI bots |
| Port | `process.env.PORT` or `3000` | Server listen port |

---

## 🌐 API Endpoints

| Method | Path | Response |
|--------|------|----------|
| `GET /` | Serves `gloss-crush-game.html` | Full game client |
| `GET /api/status` | JSON: `{players, bots, uptime}` | Server health check |

---

## 📋 Technology Stack

- **Runtime**: Node.js ≥18.0.0
- **Server**: Express 4.x with CORS middleware
- **Real-time**: Socket.IO 4.x (WebSocket primary, polling fallback)
- **Frontend**: Vanilla HTML5 + CSS3 + Canvas 2D API
- **Font**: Google Fonts "Outfit" (loaded from CDN)
- **Audio**: Web Audio API (procedural synthesis, zero audio files)
- **State**: localStorage for persistence, in-memory Maps for server state
