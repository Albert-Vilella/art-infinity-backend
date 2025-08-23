const express = require('express');
const cors = require('cors');
const multer = require('multer');
const FormData = require('form-data');
const fetch = require('node-fetch');

const app = express();
const port = process.env.PORT || 3000;

// Leonardo AI API configuration
const LEONARDO_API_KEY = '172f4737-fe56-4544-b44a-e28811b3698f';
const LEONARDO_BASE_URL = 'https://cloud.leonardo.ai/api/rest/v1';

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
    message: 'Art Infinity Backend - Real Leonardo AI Integration',
    status: 'active',
    timestamp: new Date().toISOString(),
    endpoints: ['/api/leonardo-ai']
  });
});

// Real Leonardo AI endpoint with actual API integration
app.post('/api/leonardo-ai', upload.single('image'), async (req, res) => {
  console.log('=== Real Leonardo AI API Request ===');
  console.log('Action:', req.body?.action);
  
  try {
    const { action, style, prompt, uploadId, generationId } = req.body || {};
    
    switch (action) {
      case 'upload':
        console.log('📤 Processing REAL UPLOAD to Leonardo AI');
        
        if (!req.file) {
          return res.status(400).json({
            success: false,
            error: 'No image file provided'
          });
        }
        
        // Create FormData for file upload to Leonardo AI
        const formData = new FormData();
        formData.append('image', req.file.buffer, {
          filename: req.file.originalname || 'image.jpg',
          contentType: req.file.mimetype || 'image/jpeg'
        });
        
        const uploadResponse = await fetch(`${LEONARDO_BASE_URL}/init-image`, {
          method: 'POST',
          headers: {
            'Authorization': `Bearer ${LEONARDO_API_KEY}`,
            ...formData.getHeaders()
          },
          body: formData
        });
        
        const uploadData = await uploadResponse.json();
        console.log('Leonardo Upload Response:', uploadData);
        
        if (uploadData.uploadInitImage && uploadData.uploadInitImage.id) {
          return res.json({
            success: true,
            uploadId: uploadData.uploadInitImage.id,
            message: 'Image uploaded to Leonardo AI successfully'
          });
        } else {
          throw new Error('Failed to upload image to Leonardo AI');
        }
        
      case 'generate':
        console.log('🎨 Processing REAL GENERATION with Leonardo AI');
        console.log('Style:', style, 'Prompt:', prompt, 'UploadId:', uploadId);
        
        if (!uploadId) {
          return res.status(400).json({
            success: false,
            error: 'Upload ID is required for generation'
          });
        }
        
        // Map frontend styles to Leonardo AI model IDs
        const styleToModelMap = {
          'Cubism': 'e316348f-7773-490e-adcd-46757c738eb7', // Leonardo Artistic
          'Abstract': 'e316348f-7773-490e-adcd-46757c738eb7',
          'Impressionism': 'e316348f-7773-490e-adcd-46757c738eb7',
          'Surrealism': 'e316348f-7773-490e-adcd-46757c738eb7'
        };
        
        const modelId = styleToModelMap[style] || 'e316348f-7773-490e-adcd-46757c738eb7';
        
        const generatePayload = {
          modelId: modelId,
          prompt: `Transform this image in ${style} style. ${prompt || ''}`.trim(),
          num_images: 1,
          width: 768,
          height: 768,
          init_image_id: uploadId,
          init_strength: 0.4,
          guidance_scale: 7,
          seed: Math.floor(Math.random() * 1000000)
        };
        
        console.log('Generate Payload:', generatePayload);
        
        const generateResponse = await fetch(`${LEONARDO_BASE_URL}/generations`, {
          method: 'POST',
          headers: {
            'Authorization': `Bearer ${LEONARDO_API_KEY}`,
            'Content-Type': 'application/json'
          },
          body: JSON.stringify(generatePayload)
        });
        
        const generateData = await generateResponse.json();
        console.log('Leonardo Generate Response:', generateData);
        
        if (generateData.sdGenerationJob && generateData.sdGenerationJob.generationId) {
          return res.json({
            success: true,
            generationId: generateData.sdGenerationJob.generationId,
            status: 'PROCESSING',
            message: 'Generation started with Leonardo AI'
          });
        } else {
          throw new Error('Failed to start generation with Leonardo AI');
        }
        
      case 'status':
        console.log('📋 Checking REAL STATUS with Leonardo AI');
        console.log('GenerationId:', generationId);
        
        if (!generationId) {
          return res.status(400).json({
            success: false,
            error: 'Generation ID is required for status check'
          });
        }
        
        const statusResponse = await fetch(`${LEONARDO_BASE_URL}/generations/${generationId}`, {
          method: 'GET',
          headers: {
            'Authorization': `Bearer ${LEONARDO_API_KEY}`,
            'Content-Type': 'application/json'
          }
        });
        
        const statusData = await statusResponse.json();
        console.log('Leonardo Status Response:', statusData);
        
        if (statusData.generations_by_pk) {
          const generation = statusData.generations_by_pk;
          
          if (generation.status === 'COMPLETE' && generation.generated_images && generation.generated_images.length > 0) {
            const imageUrl = generation.generated_images[0].url;
            return res.json({
              success: true,
              status: 'COMPLETE',
              imageUrl: imageUrl,
              message: 'Real Leonardo AI transformation completed!'
            });
          } else {
            return res.json({
              success: true,
              status: generation.status || 'PROCESSING',
              message: `Generation is ${generation.status || 'processing'}...`
            });
          }
        } else {
          throw new Error('Failed to get status from Leonardo AI');
        }
        
      default:
        console.log('❌ Unknown action:', action);
        return res.status(400).json({
          success: false,
          error: 'Unknown action',
          message: `Action '${action}' is not supported. Use: upload, generate, or status`
        });
    }
    
  } catch (error) {
    console.error('❌ Error with Leonardo AI API:', error);
    res.status(500).json({
      success: false,
      error: 'Leonardo AI API error',
      message: error.message
    });
  }
});

// Health check endpoint
app.get('/health', (req, res) => {
  res.json({
    status: 'healthy',
    leonardo_api: 'integrated',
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
  console.log(`🚀 Real Leonardo AI Server running on port ${port}`);
  console.log('🎨 Leonardo AI API integration active');
  console.log('📋 Available endpoints:');
  console.log('  GET  / - Server info');
  console.log('  POST /api/leonardo-ai - Real Leonardo AI proxy');
  console.log('  GET  /health - Health check');
});
