<h1 align="center">
  💄 GLOSS CRUSH
</h1>

<p align="center">
  <strong>A real-time multiplayer .io arcade game built from scratch with Node.js, Socket.IO & HTML5 Canvas</strong>
</p>

<p align="center">
  <img src="https://img.shields.io/badge/Node.js-18+-339933?style=for-the-badge&logo=node.js&logoColor=white" alt="Node.js"/>
  <img src="https://img.shields.io/badge/Socket.IO-4.x-010101?style=for-the-badge&logo=socket.io&logoColor=white" alt="Socket.IO"/>
  <img src="https://img.shields.io/badge/Express-4.x-000000?style=for-the-badge&logo=express&logoColor=white" alt="Express"/>
  <img src="https://img.shields.io/badge/Canvas_2D-API-FF6F00?style=for-the-badge&logo=html5&logoColor=white" alt="Canvas"/>
  <img src="https://img.shields.io/badge/Web_Audio-API-7B1FA2?style=for-the-badge&logo=webrtc&logoColor=white" alt="Web Audio"/>
  <img src="https://img.shields.io/badge/License-MIT-blue?style=for-the-badge" alt="MIT License"/>
</p>

<p align="center">
  <!-- Replace with your live URL after deploying -->
  <a href="#-quick-start"><strong>🚀 Quick Start</strong></a> · 
  <a href="#-features"><strong>✨ Features</strong></a> · 
  <a href="#-architecture"><strong>🏗️ Architecture</strong></a> · 
  <a href="#-deploy-free"><strong>☁️ Deploy Free</strong></a>
</p>

---

## 🎮 What is Gloss Crush?

**Gloss Crush** is a beauty-themed multiplayer .io game where players control an absorbing void that devours cosmetics scattered across a 2800×2800 world map. Grow bigger, eat other players, dominate the leaderboard — all in real-time with WebSocket multiplayer.

Think **Agar.io** meets **Glossier** — built entirely from scratch with zero game frameworks or libraries.

### 🌟 Highlights
- **100% hand-coded** — No game engine, no Unity, no Phaser. Pure JavaScript + Canvas 2D
- **Full multiplayer** — Real-time PvP with instant collision detection via WebSocket
- **6 AI bots** — Server-side bot engine with flee/chase/forage decision-making AI
- **Premium UI** — Glassmorphism design, animated skins, procedural sound effects
- **Zero dependencies client** — The entire frontend is a single HTML file

---

## ✨ Features

### 🕹️ Core Gameplay
| Feature | Description |
|---------|-------------|
| **Mouse-Controlled Movement** | Smooth velocity-based steering toward cursor |
| **Physics-Based Absorption** | Size-gated item collection with gravitational pull |
| **PvP Combat** | Absorb players/bots that are 8%+ smaller than you |
| **Speed Boost** | Spacebar/click-triggered 1.55× speed burst with cooldown |
| **Combo System** | Absorb 3 unique items for a 2× score multiplier |
| **Near-Miss XP** | Dodge a larger player up close for bonus XP |

### 🗺️ World Design
| Zone | Items | Difficulty |
|------|-------|------------|
| ✨ Vanity Corner (Top-Left) | Tier 1 — Nail Polish, Shimmer | 🟢 Easy |
| 💧 Skincare Lab (Top-Right) | Tier 2 — Ribbons, Lotions | 🟡 Medium |
| 👑 Luxury Mall (Bottom-Left) | Tier 3-4 — Diamonds, Trophies | 🟠 Hard |
| 🎬 Runway Arena (Bottom-Right) | Tier 4-5 — Crowns, Unicorns | 🔴 Very Hard |
| 💎 **Luxury Vault** (Center) | Tier 5 Legendaries | ⚫ Extreme |

### 🤖 Bot AI Engine
6 server-side bots run on a **3-priority decision stack** every 50ms:
1. **FLEE** — Detect threats within 400px and evade at max speed
2. **CHASE** — Hunt prey within 500px at aggressive speed
3. **FORAGE** — Navigate to nearest edible cosmetic

### 🎨 Skin System
7 unlockable skins rendered with layered radial gradients and orbital animations:
- 🌀 Classic Void · 🍓 Strawberry Milk · 🟢 Neon Glow · ✨ Rose Gold
- 🌈 Holographic · 🌌 Galaxy Gloss · 💎 Diamond Sparkle

### 🎪 Dynamic Events (Server-Triggered)
- 🌧️ **Makeup Rain** — 40 bonus items, 2× value, 30 seconds
- 👑 **Viral Drop** — Legendary item spawns at world center
- 🛍️ **Beauty Sale** — Random zone gets 2× multiplier

### 📊 Progression & Persistence
- XP & leveling system (persisted in localStorage)
- Daily login rewards (7-day cycle)
- Missions & milestones (unlock skins at higher levels)
- Share card with match stats (screenshot-ready)

### 🔊 Procedural Audio
All sound effects are synthesized in real-time using the **Web Audio API** — zero audio files needed. Tones are dynamically pitched based on item tier and action type.

---

## 🏗️ Architecture

```
┌─────────────────────────────────────────────────────────────┐
│                     CLIENT (Browser)                        │
│                                                             │
│  ┌─────────────┐  ┌──────────────┐  ┌───────────────────┐  │
│  │ HTML5 Canvas │  │  Socket.IO   │  │  Web Audio API    │  │
│  │  Renderer    │  │  Client      │  │  Sound Synth      │  │
│  │  (60fps)     │  │              │  │                   │  │
│  └──────┬───────┘  └──────┬───────┘  └───────────────────┘  │
│         │                 │                                  │
│  ┌──────┴─────────────────┴──────────────────────────────┐  │
│  │        Game Loop (requestAnimationFrame)               │  │
│  │  • Player movement & input    • Item absorption        │  │
│  │  • PvP collision detection    • Particle physics       │  │
│  │  • Camera & zoom smoothing    • Combo/streak tracking  │  │
│  └───────────────────────────────────────────────────────┘  │
└────────────────────────────┬────────────────────────────────┘
                             │ WebSocket (real-time)
┌────────────────────────────┴────────────────────────────────┐
│                     SERVER (Node.js)                        │
│                                                             │
│  ┌──────────────┐  ┌──────────────┐  ┌──────────────────┐  │
│  │  Express 4.x │  │  Socket.IO   │  │  Bot AI Engine   │  │
│  │  HTTP Server  │  │  Server      │  │  6 bots, 20/sec  │  │
│  └──────────────┘  └──────────────┘  └──────────────────┘  │
│                                                             │
│  ┌──────────────────────────────────────────────────────┐   │
│  │              Game Tick (50ms / 20 ticks/sec)          │   │
│  │  • Bot AI decisions     • PvP collision validation   │   │
│  │  • Item respawning      • Leaderboard computation    │   │
│  │  • Event triggers       • State broadcasting         │   │
│  └──────────────────────────────────────────────────────┘   │
└─────────────────────────────────────────────────────────────┘
```

---

## 🚀 Quick Start

```bash
# Clone the repository
git clone https://github.com/YOUR_USERNAME/gloss-crush.git
cd gloss-crush

# Install dependencies
npm install

# Start the server
npm start

# Open in browser
# → http://localhost:3000
```

The server automatically:
- Serves the game HTML
- Spawns 6 AI bots
- Starts the game tick loop (20/sec)
- Handles multiplayer connections

---

## 📂 Project Structure

```
gloss-crush/
├── gloss-crush-game.html    # Complete game client (HTML + CSS + JS) — single file
├── gloss-crush-server.js    # Node.js multiplayer server with bot AI engine
├── package.json             # Dependencies & npm scripts
├── .gitignore               # Excludes node_modules/
├── README.md                # ← You are here
├── README1.md               # Detailed technical documentation
└── README2.md               # Deployment guide & security setup
```

**Total production files: 3** — Everything runs with just `package.json`, `server.js`, and `game.html`.

---

## ☁️ Deploy Free

Deploy to any of these platforms with **zero cost**:

| Platform | Free Tier | WebSocket | Setup |
|----------|-----------|-----------|-------|
| [**Render**](https://render.com) | 750 hrs/mo | ✅ Full | 3 min |
| [**Railway**](https://railway.app) | $5/mo credit | ✅ Full | 2 min |
| [**Glitch**](https://glitch.com) | 1000 hrs/mo | ✅ Full | 1 min |
| [**Fly.io**](https://fly.io) | 3 free VMs | ✅ Full | 5 min |

> 📖 See [README2.md](./README2.md) for step-by-step deployment instructions with security & password setup.

---

## 🔌 Socket.IO Protocol

### Client → Server
| Event | Payload | Purpose |
|-------|---------|---------|
| `player:join` | `{name, color, skin}` | Join match |
| `player:move` | `{x, y, vx, vy, radius}` | Position sync |
| `player:absorb` | `{itemId}` | Claim item |
| `player:kill` | `{victimId}` | PvP kill |

### Server → Client
| Event | Payload | Purpose |
|-------|---------|---------|
| `game:state` | `{players[], leaderboard[]}` | World state (20/sec) |
| `player:killed` | `{killerId, victimId, droppedItems[]}` | Kill broadcast |
| `event:start` | `{type, items[]}` | Dynamic event |

---

## ⚡ Performance Optimizations

This game achieves **smooth 60fps** through several custom optimizations:

- **🖼️ Offscreen Canvas Cache** — Pre-rendered emoji textures drawn via GPU-accelerated `drawImage()`
- **🌀 Gradient Caching** — Radial gradients cached by quantized radius to eliminate GC thrashing
- **📄 DOM Throttling** — HUD text updates only on value change, not every frame
- **🖱️ GPU Cursor** — CSS `translate3d` for hardware-composited cursor tracking
- **🎯 Viewport Culling** — Items/players outside screen bounds are skipped entirely
- **⚡ Instant Kill Prediction** — Client-side kill feedback without waiting for server round-trip

---

## 🛠️ Tech Stack

| Layer | Technology | Purpose |
|-------|-----------|---------|
| **Runtime** | Node.js ≥18 | Server execution |
| **Server Framework** | Express 4.x | HTTP + static file serving |
| **Real-Time** | Socket.IO 4.x | WebSocket with polling fallback |
| **Rendering** | Canvas 2D API | 60fps game rendering |
| **Audio** | Web Audio API | Procedural sound synthesis |
| **Typography** | Google Fonts (Outfit) | Premium UI typography |
| **Persistence** | localStorage | Client-side XP/stats/skins |

---

## 📄 Documentation

- **[README1.md](./README1.md)** — Full technical specification (zones, items, AI logic, socket protocol, rendering pipeline, sound system, localStorage schema)
- **[README2.md](./README2.md)** — Free deployment guide for 6 platforms + security/auth setup + monitoring

---

## 📝 License

This project is licensed under the **MIT License** — feel free to fork, modify, and deploy!

---

<p align="center">
  <strong>Built with ❤️ using vanilla JavaScript — no game engines, no frameworks, just pure code.</strong>
</p>
