const express = require('express');
const cors = require('cors');
const multer = require('multer');

const app = express();
const port = process.env.PORT || 3000;

// Middleware
app.use(cors());
app.use(express.json({ limit: '50mb' }));
app.use(express.urlencoded({ extended: true, limit: '50mb' }));

// Configure multer for handling file uploads
const upload = multer({
  storage: multer.memoryStorage(),
  limits: {
    fileSize: 50 * 1024 * 1024 // 50MB limit
  }
});

// Root endpoint
app.get('/', (req, res) => {
  res.json({
    message: 'Art Infinity Backend - Leonardo AI Proxy Server',
    status: 'active',
    timestamp: new Date().toISOString(),
    endpoints: ['/api/leonardo-ai']
  });
});

// Action-based Leonardo AI endpoint
app.post('/api/leonardo-ai', upload.single('image'), (req, res) => {
  console.log('=== Leonardo AI API Request ===');
  console.log('Headers:', req.headers);
  console.log('Body:', req.body);
  console.log('File:', req.file ? 'Present' : 'Not present');
  
  try {
    const { action, style, prompt, uploadId, generationId } = req.body || {};
    console.log(`Action: ${action}`);
    
    switch (action) {
      case 'upload':
        console.log('📤 Processing UPLOAD action');
        const mockUploadId = `upload_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
        const uploadResponse = {
          success: true,
          uploadId: mockUploadId,
          message: 'Image uploaded successfully'
        };
        console.log('Upload response:', uploadResponse);
        return res.json(uploadResponse);
        
      case 'generate':
        console.log('🎨 Processing GENERATE action');
        console.log('Style:', style);
        console.log('Prompt:', prompt);
        const mockGenerationId = `gen_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
        const generateResponse = {
          success: true,
          generationId: mockGenerationId,
          status: 'PROCESSING',
          message: 'Generation started successfully'
        };
        console.log('Generate response:', generateResponse);
        return res.json(generateResponse);
        
      case 'status':
        console.log('📋 Processing STATUS action');
        console.log('GenerationId:', generationId);
        // Return a real, working image URL for demonstration
        const statusResponse = {
          success: true,
          status: 'COMPLETE',
          imageUrl: 'https://picsum.photos/800/600?random=' + Math.random(),
          message: 'Transformation completed successfully'
        };
        console.log('Status response:', statusResponse);
        return res.json(statusResponse);
        
      default:
        console.log('❌ Unknown action:', action);
        return res.status(400).json({
          success: false,
          error: 'Unknown action',
          message: `Action '${action}' is not supported. Use: upload, generate, or status`
        });
    }
    
  } catch (error) {
    console.error('❌ Error processing request:', error);
    res.status(500).json({
      success: false,
      error: 'Internal server error',
      message: error.message
    });
  }
});

// Health check endpoint
app.get('/health', (req, res) => {
  res.json({
    status: 'healthy',
    timestamp: new Date().toISOString(),
    uptime: process.uptime()
  });
});

// 404 handler
app.use('*', (req, res) => {
  console.log(`404 - Route not found: ${req.method} ${req.originalUrl}`);
  res.status(404).json({
    error: 'Route not found',
    method: req.method,
    path: req.originalUrl,
    availableEndpoints: ['GET /', 'POST /api/leonardo-ai', 'GET /health']
  });
});

// Error handler
app.use((error, req, res, next) => {
  console.error('Global error handler:', error);
  res.status(500).json({
    error: 'Internal server error',
    message: process.env.NODE_ENV === 'development' ? error.message : 'Something went wrong'
  });
});

app.listen(port, '0.0.0.0', () => {
  console.log(`🚀 Leonardo AI Proxy Server running on port ${port}`);
  console.log('📋 Available endpoints:');
  console.log('  GET  / - Server info');
  console.log('  POST /api/leonardo-ai - Action-based Leonardo AI proxy');
  console.log('  GET  /health - Health check');
});
