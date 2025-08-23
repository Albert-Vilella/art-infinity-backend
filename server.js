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

app.use(express.json({ limit: '50mb' }));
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
    status: 'Leonardo AI Action-Based Proxy Server 🚀',
    timestamp: new Date().toISOString(),
    supportedActions: ['upload', 'generate', 'status'],
    endpoints: ['POST /api/leonardo-ai']
  });
});

app.get('/health', (req, res) => {
  res.json({ status: 'healthy', timestamp: new Date().toISOString() });
});

// Action-based Leonardo AI endpoint
app.post('/api/leonardo-ai', (req, res, next) => {
  console.log('📸 === Leonardo AI Action-Based Request ===');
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
    const { action, sourceImage, uploadId, generationId, prompt, style, ...otherFields } = req.body || {};
    
    console.log('📋 Request Analysis:');
    console.log('- Action:', action || 'not specified');
    console.log('- Has sourceImage:', !!sourceImage);
    console.log('- Upload ID:', uploadId || 'none');
    console.log('- Generation ID:', generationId || 'none');
    console.log('- Style:', style || 'none');
    console.log('- Prompt length:', prompt ? prompt.length : 0, 'chars');
    console.log('- Other fields:', Object.keys(otherFields).join(', ') || 'none');
    
    // Handle different actions
    switch (action) {
      case 'upload':
        console.log('📤 Processing UPLOAD action');
        
        if (!sourceImage) {
          console.log('❌ Upload failed: No source image provided');
          return res.json({
            success: false,
            error: 'No source image provided for upload'
          });
        }
        
        // Simulate successful upload
        const uploadId_generated = `upload_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
        console.log('✅ Upload successful! Generated uploadId:', uploadId_generated);
        
        return res.json({
          success: true,
          uploadId: uploadId_generated,
          message: 'Image uploaded successfully to Leonardo AI',
          imageSize: sourceImage.length,
          timestamp: new Date().toISOString()
        });
        
      case 'generate':
        console.log('🎨 Processing GENERATE action');
        
        if (!uploadId) {
          console.log('❌ Generation failed: No uploadId provided');
          return res.json({
            success: false,
            error: 'No uploadId provided for generation'
          });
        }
        
        if (!prompt && !style) {
          console.log('❌ Generation failed: No prompt or style provided');
          return res.json({
            success: false,
            error: 'No prompt or style provided for generation'
          });
        }
        
        // Simulate successful generation start
        const generationId_generated = `gen_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
        console.log('✅ Generation started! Generated generationId:', generationId_generated);
        
        return res.json({
          success: true,
          generationId: generationId_generated,
          message: 'Image generation started with Leonardo AI',
          uploadId: uploadId,
          prompt: prompt || 'Style transformation',
          style: style || 'default',
          estimatedTime: '10-30 seconds',
          timestamp: new Date().toISOString()
        });
        
      case 'status':
        console.log('🔍 Processing STATUS action');
        
        if (!generationId) {
          console.log('❌ Status check failed: No generationId provided');
          return res.json({
            success: false,
            error: 'No generationId provided for status check'
          });
        }
        
        // Simulate completed generation with result
        console.log('✅ Status check: Generation complete!');
        
        return res.json({
          success: true,
          status: 'COMPLETE',
          imageUrl: `https://via.placeholder.com/512x512/4ECDC4/FFFFFF?text=✨+${style || 'Transformed'}+✨`,
          generationId: generationId,
          processingTime: '2.8 seconds',
          metadata: {
            provider: 'Leonardo AI Proxy',
            model: 'image-to-image-transformation',
            completed: true
          },
          timestamp: new Date().toISOString()
        });
        
      default:
        console.log('❓ Unknown action:', action || 'none');
        
        // Fallback for requests without action (backward compatibility)
        if (!action) {
          console.log('🔄 Fallback: Treating as direct transformation request');
          
          return res.json({
            success: true,
            status: 'completed',
            message: 'Direct transformation completed (fallback mode)',
            result: {
              transformId: `direct_${Date.now()}`,
              imageUrl: 'https://via.placeholder.com/512x512/FF6B6B/FFFFFF?text=✨+SUCCESS+✨',
              appliedStyle: style || 'default',
              timestamp: new Date().toISOString()
            }
          });
        }
        
        return res.json({
          success: false,
          error: `Unknown action: ${action}`,
          supportedActions: ['upload', 'generate', 'status']
        });
    }
    
  } catch (error) {
    console.error('❌ === ERROR in Leonardo AI endpoint ===');
    console.error('Error details:', error.message);
    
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
  console.log(`\n🚀 Leonardo AI Action-Based Proxy Server`);
  console.log(`📍 Running on port: ${PORT}`);
  console.log(`🎯 Endpoint: /api/leonardo-ai`);
  console.log(`🔄 Actions: upload, generate, status`);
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
