# Lab Generator - Quick Start (5 Minutes)

## 1. Get API Key (1 minute)
- Go to https://console.anthropic.com/dashboard
- Click "API Keys" → "Create Key"
- Copy the key (starts with `sk-ant-`)

## 2. Install & Configure (2 minutes)
```bash
# Install dependencies
npm install

# Create config file
cp .env.example .env.local

# Edit .env.local and add your key:
# ANTHROPIC_API_KEY=sk-ant-your-key-here
```

## 3. Run (1 minute)
```bash
npm run dev
```

Then open: **http://localhost:3000**

## 4. Generate Your First Lab

1. **Enter lab details**:
   - Topic: `Azure Functions`
   - Audience: `Intermediate`
   - Duration: `90` minutes

2. **Click "Generate Lab"** and wait 30-60 seconds

3. **View results**: Browse tabs, check quality score

4. **Export**: Download as Markdown, HTML, or JSON

## 🎉 Done!

You now have a complete, production-ready hands-on lab.

---

## Troubleshooting

**"API key not found"**
→ Make sure `.env.local` file exists with your API key

**"Lab generation is slow"**
→ This is normal (30-60 seconds expected)

**"Invalid API key"**
→ Get new key from https://console.anthropic.com/account/keys

---

## Next Steps

- 📖 Read [README.md](./README.md) for full features
- 🏗️ Read [ARCHITECTURE.md](./ARCHITECTURE.md) for technical details
- 🤖 Read [CLAUDE.md](./CLAUDE.md) for Claude API info
- 📚 Read [SETUP.md](./SETUP.md) for detailed setup

---

## What You Get

✅ Web app for generating labs (React + Next.js)
✅ Claude AI integration with 8 specialized agents
✅ 3 reusable skills (export, validation, timing)
✅ REST API for integration
✅ Full source code in TypeScript
✅ Complete documentation

---

**Cost**: ~$0.70-$1.00 per lab generation

**Happy lab generating! 🚀**
