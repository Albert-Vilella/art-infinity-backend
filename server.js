const express = require('express');
const cors = require('cors');
const multer = require('multer');
const app = express();
const PORT = process.env.PORT || 3001;

// Configure multer for file uploads (in memory storage)
const upload = multer({
  storage: multer.memoryStorage(),
  limits: {
    fileSize: 10 * 1024 * 1024, // 10MB limit
  },
  fileFilter: (req, file, cb) => {
    if (file.mimetype.startsWith('image/')) {
      cb(null, true);
    } else {
      cb(new Error('Only image files are allowed!'), false);
    }
  }
});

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

// Leonardo AI endpoint - handles both JSON and file uploads
app.post('/api/leonardo-ai', upload.single('image'), (req, res) => {
  console.log('📸 Leonardo AI transformation request received!');
  console.log('Request body:', req.body);
  console.log('Uploaded file:', req.file ? 'Yes (file uploaded)' : 'No file');
  
  try {
    // Extract data from request
    const { style, prompt, imageData } = req.body;
    const uploadedFile = req.file;
    
    // Simulate processing delay
    setTimeout(() => {
      // Log successful processing
      console.log('✅ Successfully processed Leonardo AI request');
      console.log('- Style:', style || 'default');
      console.log('- Prompt:', prompt || 'none');
      console.log('- File size:', uploadedFile ? uploadedFile.size + ' bytes' : 'no file');
    }, 100);
    
    // Simulate successful Leonardo AI response
    const response = {
      success: true,
      status: 'completed',
      message: 'Image transformation completed successfully',
      result: {
        transformId: `leo_${Date.now()}`,
        originalPrompt: prompt || 'Image transformation',
        appliedStyle: style || 'abstract',
        imageUrl: 'https://via.placeholder.com/512x512/4ECDC4/FFFFFF?text=✨+Transformed+Image',
        thumbnailUrl: 'https://via.placeholder.com/256x256/4ECDC4/FFFFFF?text=📸+Abstract',
        processingTime: '2.8s',
        timestamp: new Date().toISOString(),
        originalFileSize: uploadedFile ? uploadedFile.size : null
      },
      metadata: {
        model: 'Leonardo AI Proxy',
        version: '1.0',
        credits_used: 1,
        uploadHandled: !!uploadedFile
      }
    };
    
    console.log('✅ Sending successful response with transformed image');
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
  
  // Handle multer errors specifically
  if (err instanceof multer.MulterError) {
    return res.status(400).json({
      success: false,
      error: 'File upload error',
      message: err.message
    });
  }
  
  res.status(500).json({
    error: 'Internal server error',
    message: err.message || 'Something went wrong'
  });
});

// Start server
app.listen(PORT, '0.0.0.0', () => {
  console.log(`\n🚀 Leonardo AI Proxy Server with File Upload running on port ${PORT}`);
  console.log(`📍 Health check: http://localhost:${PORT}/health`);
  console.log(`🎨 Leonardo endpoint: http://localhost:${PORT}/api/leonardo-ai`);
  console.log(`📁 File upload support: ENABLED`);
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
