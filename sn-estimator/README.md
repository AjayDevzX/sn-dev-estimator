# SN Dev Estimator

A ServiceNow development effort estimator powered by Groq AI.

Paste a requirement or upload a screenshot — get an instant breakdown of components, hours, phases, and risks.

## Features

- Text or image/screenshot input
- Estimates components: Business Rules, Client Scripts, UI Policies, Script Includes, Flow Designer, ACLs, etc.
- Phase breakdown: Analysis → Dev → Testing → Deployment
- Risk and assumption identification
- API key stored locally in the browser (never sent to any server except Groq)

## Run locally

```bash
npm install
npm start
```

Open [http://localhost:3000](http://localhost:3000).

## Deploy to GitHub Pages

1. **Edit `package.json`** — update the `homepage` field:
   ```json
   "homepage": "https://<your-github-username>.github.io/<your-repo-name>"
   ```

2. **Push to GitHub:**
   ```bash
   git init
   git add .
   git commit -m "initial commit"
   git branch -M main
   git remote add origin https://github.com/<your-username>/<your-repo>.git
   git push -u origin main
   ```

3. **Deploy:**
   ```bash
   npm run deploy
   ```

   This builds the app and pushes it to the `gh-pages` branch automatically.

4. **Enable GitHub Pages** in your repo settings:
   - Go to **Settings → Pages**
   - Source: **Deploy from a branch**
   - Branch: **gh-pages** / **(root)**
   - Save

Your app will be live at `https://<your-username>.github.io/<your-repo>/` within a minute.

## Deploy to Vercel (alternative — even easier)

1. Push to GitHub (steps above, skip `npm run deploy`)
2. Go to [vercel.com](https://vercel.com) → Import your repo
3. Click Deploy — done. Vercel auto-detects Create React App.

## Tech stack

- React 18 + Create React App
- Groq API (llama-3.3-70b for text, llama-4-scout for images)
- Pure CSS (no UI library)

## Get a Groq API key

Free at [console.groq.com/keys](https://console.groq.com/keys). The key is stored only in your browser's localStorage.
