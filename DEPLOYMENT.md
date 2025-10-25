# Trading AI Assistant v2.5 - Deployment Guide

## 🚀 System Architecture

This is an **institutional-grade trading AI assistant** with:

- **Advanced OCR Engine**: Tesseract + Sharp image preprocessing
- **Multi-LLM Intelligence**: Claude Sonnet 4 + GPT-4o ensemble
- **Decision Agent**: Context-aware trading signal generation
- **Long-term Memory**: Vector store for trade history analysis
- **Real-time Dashboard**: React + Tailwind with live position tracking
- **Security**: JWT authentication + rate limiting
- **Signal Generator**: Paper/live trading execution engine

## 📦 Project Structure

```
/
├── app/
│   ├── api/
│   │   ├── analyze/route.ts      # OCR + AI analysis endpoint
│   │   ├── auth/login/route.ts   # Authentication
│   │   ├── positions/route.ts    # Position management
│   │   └── stats/route.ts        # Performance statistics
│   ├── components/
│   │   ├── Dashboard.tsx         # Main trading dashboard
│   │   ├── LoginForm.tsx         # Auth UI
│   │   ├── AnalysisPanel.tsx     # AI signal display
│   │   ├── PositionCard.tsx      # Open position view
│   │   └── StatsCard.tsx         # Metric cards
│   ├── layout.tsx
│   └── page.tsx
├── lib/
│   ├── ai/
│   │   └── multi-llm.ts          # Claude + GPT ensemble
│   ├── agents/
│   │   └── decision-agent.ts     # Trading logic
│   ├── auth/
│   │   ├── jwt.ts                # Authentication
│   │   └── rate-limit.ts         # API protection
│   ├── memory/
│   │   └── vector-store.ts       # Trade memory
│   ├── ocr/
│   │   └── advanced-ocr.ts       # Image analysis
│   └── trading/
│       └── signal-generator.ts   # Position execution
├── package.json
├── next.config.ts
└── tailwind.config.ts
```

## 🔧 Environment Variables Required

```env
# AI Models (at least one required)
ANTHROPIC_API_KEY=sk-ant-...
OPENAI_API_KEY=sk-...
GOOGLE_API_KEY=...

# Vercel KV (for rate limiting)
KV_REST_API_URL=https://...
KV_REST_API_TOKEN=...

# Security
JWT_SECRET=your-32-char-secret
NEXTAUTH_SECRET=your-secret

# Configuration
RATE_LIMIT_MAX_REQUESTS=100
RATE_LIMIT_WINDOW_MS=900000
```

## 🚀 Deployment to Vercel

### Option 1: Vercel CLI (if token available)

```bash
vercel deploy --prod --yes --token $VERCEL_TOKEN --name agentic-286b9698
```

### Option 2: Vercel Dashboard

1. Go to https://vercel.com/new
2. Import this Git repository
3. Configure environment variables:
   - `ANTHROPIC_API_KEY` or `OPENAI_API_KEY` (required)
   - `JWT_SECRET` (generate with: `openssl rand -base64 32`)
   - Add Vercel KV storage for rate limiting
4. Deploy

### Option 3: GitHub Integration

```bash
git init
git add .
git commit -m "Initial commit: Trading AI Assistant v2.5"
git remote add origin <your-repo-url>
git push -u origin main
```

Then connect to Vercel via GitHub integration.

## 📊 Features Implemented

### ✅ Core Features
- [x] Advanced OCR with preprocessing pipeline
- [x] Multi-model AI ensemble (Claude + GPT)
- [x] Order flow analysis and delta detection
- [x] Support/resistance level identification
- [x] Trade signal generation with confidence scores
- [x] Long-term memory system
- [x] JWT authentication
- [x] Rate limiting
- [x] Paper trading execution
- [x] Real-time dashboard
- [x] Position management
- [x] Performance statistics

### 🎨 Dashboard Features
- Real-time win rate, PnL, active positions
- Screenshot upload and analysis
- AI signal visualization
- Open position cards with live PnL
- Recent trade history
- Responsive design

### 🔐 Security Features
- JWT-based authentication
- Rate limiting (100 req/15min default)
- Token expiration (7 days)
- Request validation
- Error handling

## 🧪 Testing Locally

```bash
# Install dependencies
npm install

# Set environment variables
cp .env.example .env.local
# Edit .env.local with your API keys

# Run development server
npm run dev

# Open http://localhost:3000
```

### Demo Credentials:
- **Email**: `admin@trading.ai` or `trader@trading.ai`
- **Password**: Any password (demo mode)

## 📈 Usage Flow

1. **Login**: Use demo credentials or implement real auth
2. **Upload Screenshot**: Drag & drop order flow chart
3. **AI Analysis**: System processes with multi-LLM ensemble
4. **Review Signal**: Check entry, SL, TP, confidence
5. **Monitor**: Track open positions in real-time
6. **Close**: Manual or automatic position management

## 🔮 Future Enhancements

- [ ] NinjaTrader API integration (live execution)
- [ ] WebSocket real-time price updates
- [ ] PostgreSQL + TimescaleDB for persistence
- [ ] Qdrant/Weaviate vector database
- [ ] Advanced backtesting engine
- [ ] Multi-account management
- [ ] Custom alert system
- [ ] Mobile app

## 🆘 Troubleshooting

### Build Issues
```bash
npm install --legacy-peer-deps
npm run build
```

### Missing API Keys
The system requires at least one AI model API key (Claude or OpenAI). Without it, analysis will fail.

### Rate Limiting Not Working
Requires Vercel KV. Add it from Vercel dashboard → Storage → KV.

### OCR Accuracy Low
- Ensure screenshots are high resolution
- Use clean, contrasted order flow displays
- Preprocessing pipeline helps but may need tuning

## 📞 Support

This is an advanced institutional-grade system. For production deployment:
- Set up proper database (PostgreSQL)
- Implement real authentication
- Configure monitoring (Sentry, LogRocket)
- Set up CI/CD pipeline
- Add comprehensive testing

---

**Built with Next.js 15 + TypeScript + Tailwind CSS + Claude Sonnet 4 + GPT-4o**

Version: 2.5.0
License: MIT
