# 🧠 Trading AI Assistant v2.5

**Institutional-Grade Order Flow Analysis with Multi-LLM Intelligence**

An advanced trading AI system that analyzes order flow screenshots using OCR, processes them through multiple AI models (Claude Sonnet 4 + GPT-4o), and generates actionable trading signals with confidence scores, risk assessment, and position management.

## ✨ Key Features

### 🔍 Advanced OCR Engine
- Tesseract.js with Sharp preprocessing pipeline
- Automatic image enhancement (grayscale, normalize, sharpen, threshold)
- Order flow extraction with price/bid/ask/delta parsing
- Support/resistance level detection

### 🤖 Multi-LLM Intelligence
- **Ensemble Mode**: Claude Sonnet 4 + GPT-4o combined analysis
- **Single Model**: Choose Claude or GPT individually
- Context-aware prompts with market structure
- Long-term memory integration for pattern recognition
- JSON-structured responses with confidence scoring

### 🎯 Decision Agent
- Autonomous trading signal generation
- Entry, Stop-Loss, and Take-Profit level calculation
- Risk level assessment (LOW/MEDIUM/HIGH)
- Confidence filtering (configurable threshold)
- Session tracking and signal history

### 📊 Signal Generator
- Paper trading execution engine
- Position management (open/close/update)
- Real-time PnL tracking
- Performance statistics (win rate, total PnL, avg PnL)
- Trade history with detailed metrics

### 🔐 Security & Authentication
- JWT-based authentication system
- Role-based access control (admin/trader/viewer)
- Rate limiting with Vercel KV (100 req/15min default)
- Token expiration and refresh
- Request validation and error handling

### 📈 Real-time Dashboard
- Interactive position cards with live PnL
- Performance metrics (Win Rate, Total PnL, Active Positions)
- Screenshot upload and analysis interface
- AI signal visualization with key factors
- Recent trade history table
- Responsive design with Tailwind CSS

### 🧠 Memory System
- Vector store for trade memory
- Similarity-based context retrieval
- Historical pattern recognition
- Performance feedback loop
- Configurable memory size (default: 100 trades)

## 🚀 Quick Start

### Prerequisites
```bash
Node.js 18+ 
npm or yarn
API keys for Claude or OpenAI (at least one)
```

### Installation
```bash
# Clone the repository
git clone <your-repo-url>
cd trading-ai-assistant-v2

# Install dependencies
npm install --legacy-peer-deps

# Create environment file
cp .env.example .env.local

# Add your API keys to .env.local
# ANTHROPIC_API_KEY=sk-ant-...
# OPENAI_API_KEY=sk-...
# JWT_SECRET=$(openssl rand -base64 32)

# Run development server
npm run dev

# Open http://localhost:3000
```

### Demo Login
- **Email**: `admin@trading.ai` or `trader@trading.ai`
- **Password**: Any password (demo authentication)

## 📖 Usage

1. **Login** with demo credentials
2. **Upload** an order flow screenshot (drag & drop or click)
3. **Analyze** - AI processes the image and generates signals
4. **Review** the analysis:
   - Signal action (BUY/SELL/HOLD)
   - Confidence score (0-100%)
   - Entry/SL/TP levels
   - Risk assessment
   - Key factors
5. **Monitor** open positions with real-time PnL
6. **Close** positions manually or let them hit SL/TP

## 🏗️ Architecture

```
┌─────────────┐
│   Client    │ (React Dashboard)
└──────┬──────┘
       │ Upload Screenshot
       ▼
┌─────────────┐
│  Next.js    │ (API Routes + Auth)
│   Server    │
└──────┬──────┘
       │
       ▼
┌─────────────────────────────────────┐
│        Processing Pipeline          │
├─────────────────────────────────────┤
│ 1. OCR Engine (Tesseract + Sharp)   │
│    ├─ Image Preprocessing           │
│    ├─ Text Extraction               │
│    └─ Order Flow Parsing            │
│                                     │
│ 2. Decision Agent                   │
│    ├─ Market Context Builder        │
│    ├─ Multi-LLM Inference           │
│    │   ├─ Claude Sonnet 4           │
│    │   └─ GPT-4o                    │
│    └─ Signal Generation             │
│                                     │
│ 3. Memory System                    │
│    ├─ Vector Store                  │
│    ├─ Similarity Search             │
│    └─ Context Injection             │
│                                     │
│ 4. Signal Generator                 │
│    ├─ Position Management           │
│    ├─ PnL Calculation               │
│    └─ Execution Logic               │
└─────────────────────────────────────┘
```

## 🔧 Configuration

### Agent Configuration
```typescript
{
  minConfidence: 60,              // Minimum confidence to act
  maxRiskLevel: 'MEDIUM',         // Max acceptable risk
  enableAutoTrade: false,         // Auto-execute signals
  useEnsemble: true,              // Use multi-model
  timeframe: '5m'                 // Analysis timeframe
}
```

### Rate Limiting
```env
RATE_LIMIT_MAX_REQUESTS=100      # Max requests per window
RATE_LIMIT_WINDOW_MS=900000      # 15 minutes
```

## 📊 API Endpoints

### POST `/api/analyze`
Analyze order flow screenshot
```bash
curl -X POST https://your-app.vercel.app/api/analyze \
  -H "Authorization: Bearer YOUR_JWT_TOKEN" \
  -F "image=@screenshot.png" \
  -F "sessionId=session_123" \
  -F "symbol=ES" \
  -F "autoExecute=false"
```

### GET `/api/positions`
Get open positions
```bash
curl https://your-app.vercel.app/api/positions \
  -H "Authorization: Bearer YOUR_JWT_TOKEN"
```

### GET `/api/stats`
Get performance statistics
```bash
curl https://your-app.vercel.app/api/stats \
  -H "Authorization: Bearer YOUR_JWT_TOKEN"
```

## 🎨 Tech Stack

- **Framework**: Next.js 15 (App Router)
- **Language**: TypeScript
- **Styling**: Tailwind CSS
- **AI Models**: Claude Sonnet 4, GPT-4o
- **OCR**: Tesseract.js + Sharp
- **Authentication**: JWT + bcryptjs
- **Rate Limiting**: Vercel KV
- **Deployment**: Vercel
- **Icons**: Lucide React

## 🚀 Deployment

### Vercel (Recommended)
```bash
# Using Vercel CLI
vercel deploy --prod

# Or connect via GitHub
# Push to GitHub → Import to Vercel → Auto-deploy
```

### Environment Variables
Set these in Vercel dashboard:
- `ANTHROPIC_API_KEY` or `OPENAI_API_KEY` (required)
- `JWT_SECRET` (generate: `openssl rand -base64 32`)
- Add Vercel KV for rate limiting

### Post-Deployment
1. Add Vercel KV storage (for rate limiting)
2. Configure environment variables
3. Test authentication and analysis
4. Monitor logs and performance

## 📈 Roadmap

### v3.0 (Next)
- [ ] NinjaTrader API integration (live trading)
- [ ] WebSocket real-time price feeds
- [ ] PostgreSQL + TimescaleDB persistence
- [ ] Qdrant/Weaviate vector database
- [ ] Advanced backtesting engine

### Future
- [ ] Multi-account management
- [ ] Custom alert system (Telegram/Email/SMS)
- [ ] Mobile app (React Native)
- [ ] Advanced charting (TradingView integration)
- [ ] ML-based confidence calibration
- [ ] Risk management system

## 🐛 Known Limitations

- **OCR Accuracy**: Depends on screenshot quality and order flow display format
- **Memory**: In-memory storage only (resets on restart)
- **Authentication**: Demo mode - implement real user database for production
- **Rate Limiting**: Requires Vercel KV (gracefully degrades without it)
- **AI Costs**: Ensemble mode uses 2x API calls

## 🤝 Contributing

This is a demonstration project. For production use:
1. Implement real user authentication
2. Add PostgreSQL database
3. Set up proper error monitoring
4. Add comprehensive testing
5. Implement CI/CD pipeline

## 📄 License

MIT License - See LICENSE file

## 🆘 Support

For issues and questions:
- Check `DEPLOYMENT.md` for detailed setup
- Review API documentation in source files
- Test with demo credentials first

---

**Version**: 2.5.0  
**Author**: Trading AI Team  
**Built with**: Next.js + TypeScript + Claude + GPT-4o

*Institutional-grade AI trading analysis made accessible*
