# 🏟️ GateGuard — Stadium Crowd Intelligence

**Real-time crowd management dashboard for SVNS Stadium, Raipur — IPL 2026**

[![Deploy with Vercel](https://vercel.com/button)](https://vercel.com/new/clone?repository-url=https://github.com/YOUR_USERNAME/gateguard)

---

## 🚀 Features

| Feature | Description |
|---|---|
| 🏟️ **Live Gate Monitoring** | 6 gates with real-time crowd %, status, and wait times |
| 🗺️ **Canvas Heatmap** | Animated crowd density blobs on a live stadium map |
| 🤖 **AI Assistant** | Real-time crowd analysis with confidence scores & risk tiers |
| 🎤 **Voice Commands** | "Which gate is best?" via Web Speech API |
| 🌐 **Bilingual** | English ↔ हिंदी toggle throughout the UI |
| 🆘 **SOS Panic Button** | Fan/Steward emergency alert with 2-step confirmation |
| 📱 **Multi-Tab Sync** | BroadcastChannel API — all roles sync in real-time |
| 🔌 **PWA + Offline** | Install as native app, works without internet |
| 🎭 **3 Roles** | Fan · Steward · Authority with role-specific UI |
| 🎬 **90-sec Demo** | Scripted crowd scenario with emergency phase |

## 🛠️ Tech Stack

- **React 18** + **Vite 8** (JavaScript/JSX, no TypeScript)
- **Tailwind CSS v4** — utility styling
- **Recharts** — crowd forecast line charts
- **Canvas 2D API** — animated heatmap
- **Web Speech API** — voice commands
- **BroadcastChannel API** — cross-tab sync
- **vite-plugin-pwa** — offline PWA
- **Lucide React** — icons

## 📦 Getting Started

```bash
# Install dependencies
pnpm install

# Start dev server
pnpm dev

# Build for production
pnpm build

# Preview production build
pnpm preview
```

## 🌍 Deploy to Vercel

```bash
# Install Vercel CLI
npm i -g vercel

# Deploy (from project root)
vercel --prod
```

Or connect the GitHub repo to [vercel.com](https://vercel.com) for automatic deployments.

## 🎯 Demo Script (3 minutes)

1. **Open as Authority** → see live gate dashboard
2. **Click 🖥️ Monitor** → open all 3 roles in separate tabs
3. **Toggle Emergency** → watch all tabs update simultaneously
4. **Click 🎤 Mic** → say "Which gate is best?"
5. **Click 🌐 Globe** → switch entire UI to Hindi
6. **Switch to Map** → see animated canvas heatmap
7. **Open on mobile** → install as PWA from browser menu

## ⌨️ Keyboard Shortcuts

| Key | Action |
|---|---|
| `E` | Toggle Emergency (Authority only) |
| `D` | Toggle Demo Mode (Authority only) |
| `M` | Open Multi-Tab Launcher (Authority only) |
| `L` | Toggle Language (EN ↔ HI) |
| `1-5` | Switch tabs |
| `Esc` | Close modals |

## 🏆 Built for

**Build With AI :: Agentic Premier League Hackathon**

---

*100% frontend — no backend, no database, works completely offline.*
