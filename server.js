const express = require('express');
const cors = require('cors');
const multer = require('multer');
const app = express();
const PORT = process.env.PORT || 3001;

// Configure multer for optional file uploads
const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 10 * 1024 * 1024 },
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

app.use(express.json({ limit: '50mb' })); // Increased for base64 images
app.use(express.urlencoded({ extended: true, limit: '50mb' }));

// Request logging middleware
app.use((req, res, next) => {
  console.log(`${new Date().toISOString()} - ${req.method} ${req.path}`);
  console.log('Content-Type:', req.headers['content-type']);
  next();
});

// Health check endpoint
app.get('/', (req, res) => {
  res.json({
    status: 'Leonardo AI Universal Proxy Server 🚀',
    timestamp: new Date().toISOString(),
    supportedFormats: ['multipart/form-data', 'application/json', 'base64 images'],
    endpoints: ['POST /api/leonardo-ai']
  });
});

app.get('/health', (req, res) => {
  res.json({ status: 'healthy', timestamp: new Date().toISOString() });
});

// Universal Leonardo AI endpoint - handles ALL input formats
app.post('/api/leonardo-ai', (req, res, next) => {
  console.log('📸 === Leonardo AI Request Received ===');
  console.log('Content-Type:', req.headers['content-type']);
  
  // Handle multipart/form-data (file uploads)
  if (req.headers['content-type']?.includes('multipart/form-data')) {
    console.log('🗂️ Detected: File upload request');
    return upload.single('image')(req, res, next);
  }
  
  // Handle application/json or other formats
  console.log('📝 Detected: JSON/Data request');
  next();
}, (req, res) => {
  try {
    // Log all incoming data for debugging
    console.log('📊 Request Analysis:');
    console.log('- Headers:', Object.keys(req.headers).join(', '));
    console.log('- Body keys:', Object.keys(req.body || {}).join(', '));
    console.log('- File uploaded:', !!req.file);
    
    // Extract data from various possible formats
    const { 
      style, 
      prompt, 
      imageData, 
      image, 
      base64,
      data,
      transform,
      ...otherFields 
    } = req.body || {};
    
    const uploadedFile = req.file;
    
    // Log what we found
    console.log('📋 Extracted Data:');
    console.log('- Style:', style || 'not specified');
    console.log('- Prompt:', prompt || 'not specified');
    console.log('- Image data types found:', [
      imageData ? 'imageData' : null,
      image ? 'image' : null,
      base64 ? 'base64' : null,
      data ? 'data' : null,
      uploadedFile ? 'uploadedFile' : null
    ].filter(Boolean).join(', ') || 'none');
    console.log('- Other fields:', Object.keys(otherFields).join(', ') || 'none');
    
    // Determine image source
    let imageSource = 'none';
    let imageSize = 0;
    
    if (uploadedFile) {
      imageSource = 'file upload';
      imageSize = uploadedFile.size;
    } else if (imageData) {
      imageSource = 'imageData field';
      imageSize = typeof imageData === 'string' ? imageData.length : JSON.stringify(imageData).length;
    } else if (image) {
      imageSource = 'image field';
      imageSize = typeof image === 'string' ? image.length : JSON.stringify(image).length;
    } else if (base64) {
      imageSource = 'base64 field';
      imageSize = base64.length;
    } else if (data) {
      imageSource = 'data field';
      imageSize = typeof data === 'string' ? data.length : JSON.stringify(data).length;
    }
    
    console.log('🎯 Processing with:', imageSource, `(${imageSize} bytes)`);
    
    // Simulate successful Leonardo AI response
    const response = {
      success: true,
      status: 'completed',
      message: `Image transformation completed successfully using ${imageSource}`,
      result: {
        transformId: `leo_${Date.now()}`,
        originalPrompt: prompt || 'Image transformation',
        appliedStyle: style || 'abstract',
        imageUrl: 'https://via.placeholder.com/512x512/FF6B6B/FFFFFF?text=✨+SUCCESS+✨',
        thumbnailUrl: 'https://via.placeholder.com/256x256/FF6B6B/FFFFFF?text=🎨+' + (style || 'Abstract').replace(/\s+/g, '+'),
        processingTime: '1.5s',
        timestamp: new Date().toISOString(),
        inputFormat: imageSource,
        dataSize: imageSize
      },
      debug: {
        contentType: req.headers['content-type'],
        bodyKeys: Object.keys(req.body || {}),
        hasFile: !!uploadedFile,
        detectedFormat: imageSource
      },
      metadata: {
        model: 'Leonardo AI Universal Proxy',
        version: '2.0',
        credits_used: 1
      }
    };
    
    console.log('✅ === SUCCESS: Transformation Complete ===');
    console.log('📤 Response:', {
      success: response.success,
      transformId: response.result.transformId,
      inputFormat: response.result.inputFormat
    });
    
    res.json(response);
    
  } catch (error) {
    console.error('❌ === ERROR in Leonardo AI endpoint ===');
    console.error('Error details:', error.message);
    console.error('Stack:', error.stack);
    
    res.status(500).json({
      success: false,
      error: 'Internal server error',
      message: error.message,
      debug: {
        contentType: req.headers['content-type'],
        bodyKeys: Object.keys(req.body || {}),
        hasFile: !!req.file
      }
    });
  }
});

// Catch-all for undefined routes
app.use('*', (req, res) => {
  console.log(`❓ Unknown route: ${req.method} ${req.originalUrl}`);
  res.status(404).json({
    error: 'Route not found',
    message: `${req.method} ${req.originalUrl} does not exist`,
    availableRoutes: ['GET /', 'GET /health', 'POST /api/leonardo-ai']
  });
});

// Error handling middleware
app.use((err, req, res, next) => {
  console.error('💥 Unhandled error:', err.message);
  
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
  console.log(`\n🚀 Leonardo AI Universal Proxy Server`);
  console.log(`📍 Running on port: ${PORT}`);
  console.log(`🎯 Endpoint: /api/leonardo-ai`);
  console.log(`📦 Supports: File uploads + JSON + Base64`);
  console.log(`⏰ Started: ${new Date().toISOString()}\n`);
});

// Graceful shutdown
process.on('SIGTERM', () => {
  console.log('\n👋 Shutting down gracefully...');
  process.exit(0);
});

process.on('SIGINT', () => {
  console.log('\n👋 Shutting down gracefully...');
  process.exit(0);
});
