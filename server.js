const express = require('express');
const cors = require('cors');
const app = express();
const PORT = process.env.PORT || 3001;

// Middleware
app.use(cors({
  origin: '*',
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization', 'X-Requested-With']
}));

app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));

// Request logging middleware
app.use((req, res, next) => {
  console.log(`${new Date().toISOString()} - ${req.method} ${req.path}`);
  if (req.body && Object.keys(req.body).length > 0) {
    console.log('Request body:', JSON.stringify(req.body, null, 2));
  }
  next();
});

// Health check endpoint
app.get('/', (req, res) => {
  res.json({
    status: 'Leonardo AI Proxy Server is running! 🚀',
    timestamp: new Date().toISOString(),
    endpoints: [
      'POST /api/leonardo-ai - Leonardo AI transformation endpoint'
    ]
  });
});

app.get('/health', (req, res) => {
  res.json({ status: 'healthy', timestamp: new Date().toISOString() });
});

// Leonardo AI endpoint (matches your frontend calls exactly)
app.post('/api/leonardo-ai', (req, res) => {
  console.log('📸 Leonardo AI transformation request received!');
  console.log('Request data:', req.body);
  
  try {
    // Extract data from request
    const { style, prompt, imageData } = req.body;
    
    // Simulate successful Leonardo AI response
    const response = {
      success: true,
      status: 'completed',
      message: 'Image transformation completed successfully',
      result: {
        transformId: `leo_${Date.now()}`,
        originalPrompt: prompt || 'Image transformation',
        appliedStyle: style || 'abstract',
        imageUrl: 'https://via.placeholder.com/512x512/4ECDC4/FFFFFF?text=Transformed+Image',
        thumbnailUrl: 'https://via.placeholder.com/256x256/4ECDC4/FFFFFF?text=Thumbnail',
        processingTime: '2.3s',
        timestamp: new Date().toISOString()
      },
      metadata: {
        model: 'Leonardo AI',
        version: '1.0',
        credits_used: 1
      }
    };
    
    console.log('✅ Sending successful response:', response);
    res.json(response);
    
  } catch (error) {
    console.error('❌ Error in Leonardo AI endpoint:', error);
    res.status(500).json({
      success: false,
      error: 'Internal server error',
      message: error.message
    });
  }
});

// Catch-all for undefined routes
app.use('*', (req, res) => {
  console.log(`❓ Unknown route accessed: ${req.method} ${req.originalUrl}`);
  res.status(404).json({
    error: 'Route not found',
    message: `The route ${req.method} ${req.originalUrl} does not exist`,
    availableRoutes: [
      'GET /',
      'GET /health',
      'POST /api/leonardo-ai'
    ]
  });
});

// Error handling middleware
app.use((err, req, res, next) => {
  console.error('💥 Unhandled error:', err);
  res.status(500).json({
    error: 'Internal server error',
    message: err.message || 'Something went wrong'
  });
});

// Start server
app.listen(PORT, '0.0.0.0', () => {
  console.log(`\n🚀 Leonardo AI Proxy Server running on port ${PORT}`);
  console.log(`📍 Health check: http://localhost:${PORT}/health`);
  console.log(`🎨 Leonardo endpoint: http://localhost:${PORT}/api/leonardo-ai`);
  console.log(`⏰ Started at: ${new Date().toISOString()}\n`);
});

// Graceful shutdown
process.on('SIGTERM', () => {
  console.log('\n👋 Received SIGTERM, shutting down gracefully...');
  process.exit(0);
});

process.on('SIGINT', () => {
  console.log('\n👋 Received SIGINT, shutting down gracefully...');
  process.exit(0);
});
