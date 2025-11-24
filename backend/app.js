const express = require('express');
const cors = require('cors');
const dotenv = require('dotenv');
const swaggerJsdoc = require('swagger-jsdoc');
const swaggerUi = require('swagger-ui-express');
const rateLimit = require('express-rate-limit');
const helmet = require('helmet');
const { connectDB } = require('./config/database');

dotenv.config({ path: './config.env' });

const authRoutes = require('./routes/auth');
const testRoutes = require('./routes/test');
const resultsRoutes = require('./routes/results');
const userRoutes = require('./routes/users');
const jobRoutes = require('./controllers/jobController');
const notificationRoutes = require('./controllers/notificationController');
const aiRoutes = require('./routes/ai');
const adminRoutes = require('./routes/admin');

const swaggerDefinition = {
  openapi: '3.0.0',
  info: {
    title: 'OrienTrack API',
    version: '1.0.0',
    description: 'Documentation de l\'API OrienTrack (orientation professionnelle avec IA)'
  },
  servers: [
    { url: 'http://localhost:5000', description: 'Développement local' }
  ],
  components: {
    securitySchemes: {
      bearerAuth: {
        type: 'http',
        scheme: 'bearer',
        bearerFormat: 'JWT'
      }
    }
  },
  security: [{ bearerAuth: [] }]
};

const options = {
  swaggerDefinition,
  apis: ['./controllers/*.js'],
};

const swaggerSpec = swaggerJsdoc(options);

const app = express();

// Sécurité (headers)
if (process.env.SECURITY_HEADERS === 'true') {
  app.use(helmet());
}

// Limitation du nombre de requêtes
if (process.env.RATE_LIMITING === 'true') {
  const limiter = rateLimit({
    windowMs: parseInt(process.env.RATE_LIMIT_WINDOW || 15) * 60 * 1000,
    max: parseInt(process.env.RATE_LIMIT_MAX || 100),
    message: {
      error: 'Too many requests',
      message: 'Too many requests created from this IP, please try again later.'
    },
    standardHeaders: true,
    legacyHeaders: false,
  });
  app.use('/api/', limiter);
}

// Configuration CORS pour Flutter/mobile et web local
const corsOptions = {
  origin: function (origin, callback) {
    // En développement, autoriser toutes les origines
    if (process.env.NODE_ENV === 'development' || !origin) {
      return callback(null, true);
    }
    
    const allowedOrigins = [
      'http://localhost:3000',
      'http://localhost:8080',
      'http://localhost:8081',
      'http://127.0.0.1:8080',
      'http://127.0.0.1:8081',
      'http://localhost:54628', // Port Flutter web
      'http://localhost:54629', // Port Flutter web alternatif
      'http://localhost:54630', // Port Flutter web alternatif
      'http://localhost:54631', // Port Flutter web alternatif
      'http://localhost:54632', // Port Flutter web alternatif
      'http://localhost:54633', // Port Flutter web alternatif
      'http://localhost:54634', // Port Flutter web alternatif
      'http://localhost:54635', // Port Flutter web alternatif
      'http://localhost:54636', // Port Flutter web alternatif
      'http://localhost:54637', // Port Flutter web alternatif
      'http://localhost:54638', // Port Flutter web alternatif
      'http://localhost:54639', // Port Flutter web alternatif
      'http://localhost:54640', // Port Flutter web alternatif
    ];
    
    if (allowedOrigins.indexOf(origin) !== -1) {
      callback(null, true);
    } else {
      callback(new Error('Not allowed by CORS'));
    }
  },
  credentials: true,
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization', 'Accept']
};

// Appliquer la configuration CORS
app.use(cors(corsOptions));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Connexion MongoDB
connectDB();

// Middleware de logging des requêtes
app.use((req, res, next) => {
  console.log('🌐 Requête reçue:', {
    method: req.method,
    url: req.url,
    origin: req.headers.origin,
    userAgent: req.headers['user-agent']?.substring(0, 50) + '...',
    timestamp: new Date().toISOString()
  });
  next();
});

// Routes API
app.use('/api/auth', authRoutes);
app.use('/api/test', testRoutes);
app.use('/api/results', resultsRoutes);
app.use('/api/users', userRoutes);
app.use('/api/jobs', jobRoutes);
app.use('/api/notifications', notificationRoutes);
app.use('/api/ai', aiRoutes);
app.use('/api/admin', adminRoutes);
app.use('/api/docs', swaggerUi.serve, swaggerUi.setup(swaggerSpec));

// Route de santé
app.get('/api/health', (req, res) => {
  const mongoose = require('mongoose');
  res.json({
    status: 'OK',
    message: 'OrienTrack API is running',
    timestamp: new Date().toISOString(),
    environment: process.env.NODE_ENV,
    database: mongoose.connection.readyState === 1 ? 'Connected' : 'Disconnected',
    version: '1.0.0'
  });
});

// Middleware de gestion d'erreur
app.use((err, req, res, next) => {
  console.error('❌ Error:', err.stack);
  res.status(500).json({
    error: 'Something went wrong!',
    message: process.env.NODE_ENV === 'development' ? err.message : 'Internal server error'
  });
});

// Route 404
app.use('*', (req, res) => {
  res.status(404).json({ error: 'Route not found' });
});

module.exports = app;