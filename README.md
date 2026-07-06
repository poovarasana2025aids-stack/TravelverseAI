# Tourism Data Intelligence System

A full-stack data analytics platform for the Ministry of Tourism — featuring real-time dashboards, AI chatbot, ML forecasting, and Google Maps integration.

## Project Structure

```
Tourism Updated/
├── frontend/          # React.js app (Recharts, Google Maps)
├── backend/           # Node.js + Express REST API
└── ml-service/        # Python Flask + Prophet forecasting
```

## Quick Start

### 1. Backend Setup

```bash
cd backend
cp .env.example .env        # Fill in your API keys
npm install
npm run dev                 # Runs on http://localhost:5000
```

### 2. ML Service Setup

```bash
cd ml-service
pip install -r requirements.txt
python app.py               # Runs on http://localhost:8000
```

### 3. Frontend Setup

```bash
cd frontend
cp .env.example .env        # Fill in your Google Maps key
npm install
npm start                   # Runs on http://localhost:3000
```

## Required API Keys

| Key | Where to Get |
|-----|-------------|
| `MONGODB_URI` | [MongoDB Atlas](https://cloud.mongodb.com) |
| `JWT_SECRET` | Any random string (32+ chars) |
| `OPENAI_API_KEY` | [OpenAI Platform](https://platform.openai.com) |
| `GOOGLE_PLACES_API_KEY` | [Google Cloud Console](https://console.cloud.google.com) |
| `REACT_APP_GOOGLE_MAPS_KEY` | Same Google Cloud project, Maps JS API enabled |

## Features

- **Dashboard** — KPI cards, area/bar/pie charts, top destinations
- **Destinations** — Search via Google Places API + dataset filtering
- **Analytics** — Trend lines, seasonal patterns, country comparison, radar chart
- **Forecast** — Prophet ML model with confidence intervals and peak detection
- **Map** — Interactive Google Maps with pinned destinations and search
- **AI Chatbot** — GPT-3.5 powered TourBot for travel Q&A
- **Auth** — JWT login/signup with saved favorites

## Deployment

- **Frontend** → Vercel: `vercel --prod` from `/frontend`
- **Backend** → AWS EC2 or Railway: set env vars, run `npm start`
- **ML Service** → AWS EC2: `gunicorn app:app -b 0.0.0.0:8000`
- **Database** → MongoDB Atlas (free tier available)
