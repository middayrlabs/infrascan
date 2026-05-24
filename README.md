# 🔍 InfraScan — AI Infrastructure Defect Detection

AI-powered drone image analysis for roads, bridges, power lines, and more.
Built for India. Powered by Google Gemini 1.5 Flash (FREE, no credit card needed).

---

## 🚀 Deploy in 15 Minutes (Step by Step)

### Step 1 — Get Free Gemini API Key
1. Go to https://aistudio.google.com
2. Sign in with your Google account
3. Click **"Get API Key"** → **"Create API Key"**
4. Copy your key (starts with `AIza...`)

### Step 2 — Set Up the Project
```bash
# Install dependencies
npm install

# Test locally
npm run dev
```
Open http://localhost:3000 — app should load!

### Step 3 — Add API Key for Local Testing
Edit the `.env.local` file:
```
GEMINI_API_KEY=AIzaSy...your-key-here
```

### Step 4 — Deploy to Vercel (FREE)
1. Go to https://vercel.com and sign up with GitHub
2. Push this project to a GitHub repository:
   ```bash
   git init
   git add .
   git commit -m "Initial InfraScan deployment"
   git remote add origin https://github.com/YOUR_USERNAME/infrascan.git
   git push -u origin main
   ```
3. In Vercel: **"New Project"** → Import your GitHub repo
4. Add Environment Variable:
   - Name: `GEMINI_API_KEY`
   - Value: your key from Step 1
5. Click **Deploy** → Done! 🎉

Your app is live at: `https://infrascan.vercel.app`

---

## 🔒 Security

- ✅ API key is stored as Vercel environment variable
- ✅ Key never exposed in browser or frontend code
- ✅ All AI calls go through `/api/analyze` backend route
- ✅ `.env.local` is in `.gitignore` — never committed to GitHub

---

## 💰 Cost

| Usage | Cost |
|-------|------|
| Gemini API | FREE (1,500 images/day) |
| Vercel hosting | FREE |
| Domain (optional) | ₹500/year |
| **Total to start** | **₹0** |

---

## 📁 Project Structure

```
infrascan/
├── app/
│   ├── api/
│   │   └── analyze/
│   │       └── route.js      ← Gemini API call (secure backend)
│   ├── globals.css           ← Global styles
│   ├── layout.js             ← Root layout + fonts
│   └── page.js               ← Main UI
├── components/
│   ├── DefectCard.js         ← Defect display card
│   └── ScoreRing.js          ← Health score ring
├── .env.local                ← Your API key (never commit!)
├── .gitignore
├── next.config.js
└── package.json
```

---

## 🎯 Features

- 🛣️ Multi-type inspection: Roads, Bridges, Power Lines, Railways, Buildings
- 🤖 AI defect detection with severity levels (Critical / High / Medium / Low)
- 📊 Health score (0–100) with visual ring
- 📋 Executive summary + priority actions
- 📥 Export inspection report as JSON
- 🔒 Secure API key handling via Next.js backend

---

## 📞 Support

Built with ❤️ for Indian infrastructure inspection.
For questions, reach out on LinkedIn.
