# Ghost Shaolin Tracker

A minimal, monk-like personal discipline tracker for sleep, deep work, gym, calisthenics, and bug bounty learning.

## Features
- ✅ Daily discipline checklist with progress ring
- ⏱ Time block tracker with live timers
- 🏋 Calisthenics rep/set tracker with personal bests
- 🎯 Bug bounty session logger
- 📓 Daily review journal
- 📊 Weekly heatmap and streak tracking
- ⊙ Focus Mode — hides everything except your next task
- 💾 Persists all data to localStorage (no server needed)

---

## Deploy in 3 steps

### 1. Clone / download

```bash
# If you downloaded the zip, unzip it first, then:
cd ghost-shaolin-tracker
```

### 2. Install & run locally

```bash
npm install
npm run dev
# Open http://localhost:3000
```

### 3. Deploy to Vercel (free, works on phone)

```bash
# Install Vercel CLI once
npm i -g vercel

# Deploy
vercel

# Follow the prompts — it auto-detects Next.js.
# You'll get a live URL like: https://ghost-shaolin-tracker.vercel.app
```

### Or push to GitHub and connect to Vercel

1. Create a new repo on GitHub
2. Push this folder:
   ```bash
   git init
   git add .
   git commit -m "Ghost Shaolin Tracker"
   git remote add origin https://github.com/YOUR_USERNAME/ghost-shaolin-tracker.git
   git push -u origin main
   ```
3. Go to https://vercel.com → New Project → Import your repo → Deploy

Done. Vercel auto-rebuilds on every push.

---

## Add to phone home screen (PWA feel)

**iOS Safari:** Share → Add to Home Screen  
**Android Chrome:** Menu → Add to Home Screen

---

## Project structure

```
ghost-shaolin-tracker/
├── app/
│   ├── layout.js        # Root Next.js layout
│   ├── page.js          # Entry point
│   └── globals.css      # All styles
├── components/
│   └── GhostShaolin.js  # Main app (all logic + UI)
├── next.config.js
└── package.json
```

---

## Keyboard shortcuts

| Key | Action |
|-----|--------|
| `F` | Toggle Focus Mode |
| `1–6` | Switch tabs |
| `ESC` | Exit Focus Mode |
