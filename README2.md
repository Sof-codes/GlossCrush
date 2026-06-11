# 🚀 GLOSS CRUSH — Deployment Guide

> Deploy your game for **free** on any of these platforms.
> All options below have generous free tiers.

---

## 📦 What You Need to Deploy

Only **3 files** are needed (do NOT upload `node_modules/`):

```
gloss-crush-game.html     (game client)
gloss-crush-server.js     (Node.js server)
package.json              (dependencies)
```

The hosting platform will automatically run `npm install` to create `node_modules/`.

---

## 🟢 Option 1: Render (Recommended — Easiest Free)

**Free tier**: 750 hours/month, auto-sleep after 15 min idle, auto-wake on request.

### Steps:

1. **Create account** at [render.com](https://render.com) (GitHub sign-in)
2. Push your 3 files to a **GitHub repository**
3. Go to Render Dashboard → **New** → **Web Service**
4. Connect your GitHub repo
5. Configure:
   ```
   Name:            gloss-crush
   Runtime:         Node
   Build Command:   npm install
   Start Command:   npm start
   Instance Type:   Free
   ```
6. Click **Create Web Service**
7. Wait 2-3 minutes for build → your game is live at `https://gloss-crush.onrender.com`

### Environment Variables (Optional)
```
PORT = 10000   (Render auto-sets this, no action needed)
```

---

## 🔵 Option 2: Railway

**Free tier**: $5 credit/month (enough for ~500 hours), no sleep.

### Steps:

1. **Create account** at [railway.app](https://railway.app)
2. Click **New Project** → **Deploy from GitHub repo**
3. Select your repo
4. Railway auto-detects Node.js — no config needed
5. It runs `npm install` and `npm start` automatically
6. Go to **Settings** → **Networking** → **Generate Domain**
7. Your game is live at `https://gloss-crush.up.railway.app`

---

## 🟡 Option 3: Cyclic.sh

**Free tier**: Unlimited apps, 100K requests/month, auto-wake.

### Steps:

1. **Create account** at [cyclic.sh](https://www.cyclic.sh)
2. Connect GitHub → select your repo
3. Cyclic auto-deploys and provides a URL
4. Done — no configuration needed

---

## ☁️ Option 4: Fly.io

**Free tier**: 3 shared-CPU VMs, 256MB RAM each.

### Steps:

1. Install Fly CLI:
   ```bash
   # Windows (PowerShell)
   powershell -Command "iwr https://fly.io/install.ps1 -useb | iex"
   
   # Mac/Linux
   curl -L https://fly.io/install.sh | sh
   ```

2. Sign up & login:
   ```bash
   fly auth signup
   fly auth login
   ```

3. In your project folder:
   ```bash
   fly launch
   # Answer prompts:
   #   App name: gloss-crush
   #   Region: pick nearest
   #   PostgreSQL: No
   #   Redis: No
   ```

4. Deploy:
   ```bash
   fly deploy
   ```

5. Your game is live at `https://gloss-crush.fly.dev`

---

## 🟣 Option 5: Glitch

**Free tier**: Unlimited projects, 1000 hours/month, instant IDE.

### Steps:

1. Go to [glitch.com](https://glitch.com) → **New Project** → **hello-express**
2. Delete all default files
3. Upload your 3 files (drag & drop into the file editor)
4. Glitch auto-installs dependencies and starts the server
5. Click **Share** → **Live App** to get your URL
6. Game is live at `https://gloss-crush.glitch.me`

---

## 📄 Option 6: Vercel (Serverless — Limited)

> ⚠️ **Note**: Vercel is serverless and does NOT support WebSocket natively.
> Socket.IO will fall back to **polling mode** (slightly slower but functional).

### Steps:

1. Install Vercel CLI: `npm i -g vercel`
2. Create `vercel.json` in your project:
   ```json
   {
     "builds": [{ "src": "gloss-crush-server.js", "use": "@vercel/node" }],
     "routes": [{ "src": "/(.*)", "dest": "gloss-crush-server.js" }]
   }
   ```
3. Run: `vercel --prod`
4. Follow prompts to deploy

---

## 🔐 Security & Password Handling

### Current Security Features (Built-in)

| Feature | Implementation |
|---------|---------------|
| **Input Sanitization** | All player names are sanitized: `String(s).replace(/[<>&"]/g, '').substring(0, 20)` — strips HTML/XSS and caps at 20 chars |
| **CORS** | Open (`origin: '*'`) — restrict in production if needed |
| **No Database** | Zero stored data server-side = zero data breach risk |
| **Client-Only State** | XP, stats, achievements stored in `localStorage` only — no server persistence |
| **Transport Security** | Socket.IO uses WebSocket (WSS when behind HTTPS) with polling fallback |

### Adding Password/Auth Protection (Optional)

#### Basic HTTP Authentication (Simple)

Add to `gloss-crush-server.js` before routes:

```javascript
// Add at the top of the file, after existing requires
const basicAuth = (req, res, next) => {
  const auth = req.headers.authorization;
  if (!auth || !auth.startsWith('Basic ')) {
    res.setHeader('WWW-Authenticate', 'Basic realm="Gloss Crush"');
    return res.status(401).send('Authentication required');
  }
  const [user, pass] = Buffer.from(auth.split(' ')[1], 'base64').toString().split(':');
  // Set your username and password here (or use environment variables)
  if (user === process.env.ADMIN_USER && pass === process.env.ADMIN_PASS) {
    return next();
  }
  res.status(401).send('Invalid credentials');
};

// Apply to all routes (add before app.use(express.static(...)))
app.use(basicAuth);
```

Then set environment variables on your hosting platform:
```
ADMIN_USER = yourusername
ADMIN_PASS = yoursecurepassword
```

#### Rate Limiting (Recommended for Production)

```bash
npm install express-rate-limit
```

Add to server:
```javascript
const rateLimit = require('express-rate-limit');
app.use(rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 100, // max 100 requests per window per IP
  message: 'Too many requests, try again later'
}));
```

#### Socket.IO Authentication

```javascript
// In server, add middleware before connection handler
io.use((socket, next) => {
  const token = socket.handshake.auth.token;
  if (token === process.env.GAME_TOKEN) {
    return next();
  }
  next(new Error('Authentication failed'));
});
```

Then in the game HTML, when connecting:
```javascript
const socket = io({ auth: { token: 'your-secret-token' } });
```

---

## 🌍 Custom Domain (Free)

Most platforms support custom domains:

1. **Get a free domain** from [freenom.com](https://freenom.com) (.tk, .ml, .ga, .cf)
   — OR use your own domain
2. In your hosting platform settings, add the custom domain
3. Update DNS records:
   - **CNAME** → point to your platform URL (e.g., `gloss-crush.onrender.com`)
4. HTTPS is auto-provisioned by all platforms listed above

---

## 🔄 Auto-Deploy (CI/CD)

All platforms above support **automatic deploys on git push**:

1. Connect your GitHub repo to the platform
2. Every `git push` to `main` triggers a new build + deploy
3. Zero-downtime deployments (old version serves until new one is ready)

---

## 📊 Monitoring

### Built-in Health Check
```
GET /api/status
Response: { "players": 2, "bots": 6, "uptime": "3421.5" }
```

Use this endpoint for:
- Uptime monitoring (e.g., [UptimeRobot](https://uptimerobot.com) — free)
- Keep-alive pings to prevent free-tier sleep (every 14 minutes)

### UptimeRobot Setup (Free, Prevents Sleep)
1. Create account at [uptimerobot.com](https://uptimerobot.com)
2. Add New Monitor:
   - Type: HTTP(s)
   - URL: `https://your-game-url.com/api/status`
   - Interval: 5 minutes
3. This pings your server every 5 minutes, preventing Render/Glitch from sleeping

---

## ⚡ Quick Deploy Checklist

```
[ ] Push 3 files to GitHub (game.html, server.js, package.json)
[ ] Do NOT include node_modules/ (use .gitignore)
[ ] Sign up on Render/Railway/Cyclic (free)
[ ] Connect GitHub repo
[ ] Set build command: npm install
[ ] Set start command: npm start
[ ] Wait for build (~2 min)
[ ] Test your live URL
[ ] (Optional) Add custom domain
[ ] (Optional) Set up UptimeRobot for keep-alive
[ ] (Optional) Add environment variables for auth
```

---

## 🧪 Local Testing Before Deploy

```bash
# Install dependencies
npm install

# Start server
npm start

# Open browser
# http://localhost:3000
```

The server auto-serves the game HTML and starts 6 bots immediately.

---

## 💡 Platform Comparison

| Platform | Free Tier | Sleep? | WebSocket | Setup Time |
|----------|-----------|--------|-----------|------------|
| **Render** | 750 hrs/mo | Yes (15 min) | ✅ Full | 3 min |
| **Railway** | $5/mo credit | No | ✅ Full | 2 min |
| **Cyclic** | 100K req/mo | Yes | ✅ Full | 2 min |
| **Fly.io** | 3 VMs | No | ✅ Full | 5 min |
| **Glitch** | 1000 hrs/mo | Yes (5 min) | ✅ Full | 1 min |
| **Vercel** | Unlimited | No | ⚠️ Polling only | 3 min |

**Recommendation**: **Render** for ease, **Railway** for no-sleep, **Glitch** for fastest setup.
