require('dotenv').config();
const express = require('express');
const cors = require('cors');

const app = express();
const corsOptions = {
  origin: (origin, cb) => cb(null, !origin || origin.startsWith('http://localhost') || origin.startsWith('http://127.0.0.1')),
  credentials: true,
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization'],
};
app.options('*', cors(corsOptions));
app.use(cors(corsOptions));
app.use(express.json({ limit: '10mb' }));

// Routes
const tourismRoutes  = require('./routes/tourism');
const placesRoutes   = require('./routes/places');
const chatRoutes     = require('./routes/chat');
const forecastRoutes = require('./routes/forecast');
const authRoutes     = require('./routes/auth');
const analyzeRoutes    = require('./routes/analyze');
const itineraryRoutes  = require('./routes/itinerary');
const crowdRoutes      = require('./routes/crowd');

app.use('/api/tourism',   tourismRoutes);
app.use('/api/places',    placesRoutes);
app.use('/api/chat',      chatRoutes);
app.use('/api/forecast',  forecastRoutes);
app.use('/api/auth',      authRoutes);
app.use('/api/analyze',   analyzeRoutes);
app.use('/api/itinerary', itineraryRoutes);
app.use('/api/crowd',     crowdRoutes);

app.get('/api/health', (req, res) => {
  const mongoose = require('mongoose');
  res.json({
    status: 'ok',
    db: mongoose.connection.readyState === 1 ? 'connected' : 'disconnected',
    timestamp: new Date().toISOString(),
  });
});

function startServer(port) {
  const server = app.listen(port);

  server.on('listening', () => {
    console.log(`\n✅ Backend running → http://localhost:${port}`);
    console.log(`   API Health    → http://localhost:${port}/api/health`);
    console.log(`   Tourism Stats → http://localhost:${port}/api/tourism/stats\n`);
  });

  server.on('error', (err) => {
    if (err.code === 'EADDRINUSE') {
      console.warn(`⚠️  Port ${port} in use — trying port ${port + 1}...`);
      server.close();
      startServer(port + 1);
    } else {
      console.error('❌ Server error:', err.message);
      process.exit(1);
    }
  });
}

const MONGO_URI = process.env.MONGODB_URI || '';
const hasValidMongo = MONGO_URI && !MONGO_URI.includes('YOUR_USERNAME') && !MONGO_URI.includes('<');
const PORT = parseInt(process.env.PORT, 10) || 5001;

if (hasValidMongo) {
  const mongoose = require('mongoose');
  mongoose
    .connect(MONGO_URI)
    .then(async () => {
      console.log('✅ MongoDB connected');
      try {
        const TourismRecord = require('./models/TourismRecord');
        const count = await TourismRecord.countDocuments();
        if (count === 0) {
          const data = require('./data/tourismData');
          await TourismRecord.insertMany(data);
          console.log(`✅ Seeded ${data.length} tourism records into MongoDB`);
        }
      } catch (e) {
        console.warn('⚠️  Seeding skipped:', e.message);
      }
      startServer(PORT);
    })
    .catch((err) => {
      console.error('❌ MongoDB connection failed:', err.message);
      console.warn('⚠️  Falling back to static dataset mode\n');
      startServer(PORT);
    });
} else {
  console.log('ℹ️  Running in static dataset mode (80+ destinations, 25+ countries)');
  startServer(PORT);
}
