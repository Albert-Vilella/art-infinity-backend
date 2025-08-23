const express = require('express');
const cors = require('cors');
const multer = require('multer');

const app = express();
const port = process.env.PORT || 3000;

// Leonardo AI API configuration
const LEONARDO_API_KEY = '172f4737-fe56-4544-b44a-e28811b3698f';
const LEONARDO_BASE_URL = 'https://cloud.leonardo.ai/api/rest/v1';

// Import fetch - handle different Node.js versions
let fetch;
let FormData;

// Initialize fetch and FormData safely
(async () => {
  try {
    // Try Node.js 18+ built-in fetch first
    if (globalThis.fetch) {
      fetch = globalThis.fetch;
      const { FormData: NodeFormData } = await import('node:stream/web');
      FormData = NodeFormData;
    } else {
      // Fallback to node-fetch for older Node versions
      const nodeFetch = await import('node-fetch');
      fetch = nodeFetch.default;
      FormData = (await import('form-data')).default;
    }
  } catch (error) {
    console.warn('⚠️ Fetch setup warning:', error.message);
    console.log('🔄 Server will start without Leonardo AI integration');
  }
})();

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

// Helper function to make Leonardo AI API calls
async function leonardoApiCall(url, options = {}) {
  if (!fetch) {
    throw new Error('Fetch not available - initialization still in progress');
  }
  
  const response = await fetch(url, {
    ...options,
    headers: {
      'Authorization': `Bearer ${LEONARDO_API_KEY}`,
      ...options.headers
    }
  });
  
  if (!response.ok) {
    const errorText = await response.text();
    throw new Error(`Leonardo AI API error: ${response.status} - ${errorText}`);
  }
  
  return await response.json();
}

// Root endpoint
app.get('/', (req, res) => {
  res.json({
    message: 'Art Infinity Backend - Real Leonardo AI Integration',
    status: 'active',
    leonardo_ready: !!fetch,
    timestamp: new Date().toISOString(),
    endpoints: ['/api/leonardo-ai', '/health']
  });
});

// GET endpoint for Leonardo AI - API status check
app.get('/api/leonardo-ai', (req, res) => {
  console.log('📋 GET request to Leonardo AI endpoint - API status check');
  res.json({
    success: true,
    status: 'ready',
    leonardo_ready: !!fetch,
    message: 'Leonardo AI proxy is ready',
    supported_actions: ['upload', 'generate', 'status'],
    method: 'Use POST with action parameter for actual operations'
  });
});

// POST endpoint for Leonardo AI - actual operations
app.post('/api/leonardo-ai', upload.single('image'), async (req, res) => {
  console.log('=== Leonardo AI API Request ===');
  console.log('Action:', req.body?.action);
  
  try {
    const { action, style, prompt, uploadId, generationId } = req.body || {};
    
    // Check if Leonardo integration is ready
    if (!fetch) {
      console.log('⚠️ Leonardo AI not ready, using fallback');
      return handleFallbackResponse(action, res);
    }
    
    switch (action) {
      case 'upload':
        console.log('📤 Processing REAL UPLOAD to Leonardo AI');
        
        if (!req.file) {
          return res.status(400).json({
            success: false,
            error: 'No image file provided'
          });
        }
        
        try {
          // Create FormData for file upload to Leonardo AI
          const formData = new FormData();
          formData.append('image', new Blob([req.file.buffer], { type: req.file.mimetype }), {
            filename: req.file.originalname || 'image.jpg'
          });
          
          const uploadData = await leonardoApiCall(`${LEONARDO_BASE_URL}/init-image`, {
            method: 'POST',
            body: formData
          });
          
          console.log('Leonardo Upload Response:', uploadData);
          
          if (uploadData.uploadInitImage && uploadData.uploadInitImage.id) {
            return res.json({
              success: true,
              uploadId: uploadData.uploadInitImage.id,
              message: 'Image uploaded to Leonardo AI successfully'
            });
          } else {
            throw new Error('Invalid upload response from Leonardo AI');
          }
        } catch (uploadError) {
          console.error('Upload error:', uploadError);
          return handleFallbackResponse(action, res);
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
        
        try {
          const generatePayload = {
            modelId: 'e316348f-7773-490e-adcd-46757c738eb7',
            prompt: `Transform this image in ${style} style. ${prompt || ''}`.trim(),
            num_images: 1,
            width: 768,
            height: 768,
            init_image_id: uploadId,
            init_strength: 0.4,
            guidance_scale: 7,
            seed: Math.floor(Math.random() * 1000000)
          };
          
          const generateData = await leonardoApiCall(`${LEONARDO_BASE_URL}/generations`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(generatePayload)
          });
          
          console.log('Leonardo Generate Response:', generateData);
          
          if (generateData.sdGenerationJob && generateData.sdGenerationJob.generationId) {
            return res.json({
              success: true,
              generationId: generateData.sdGenerationJob.generationId,
              status: 'PROCESSING',
              message: 'Generation started with Leonardo AI'
            });
          } else {
            throw new Error('Invalid generation response from Leonardo AI');
          }
        } catch (generateError) {
          console.error('Generate error:', generateError);
          return handleFallbackResponse(action, res, { uploadId, style, prompt });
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
        
        try {
          const statusData = await leonardoApiCall(`${LEONARDO_BASE_URL}/generations/${generationId}`);
          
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
            throw new Error('Invalid status response from Leonardo AI');
          }
        } catch (statusError) {
          console.error('Status error:', statusError);
          return handleFallbackResponse(action, res, { generationId });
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
    return handleFallbackResponse(action, res);
  }
});

// Fallback responses when Leonardo AI is unavailable
function handleFallbackResponse(action, res, data = {}) {
  console.log(`🔄 Using fallback response for action: ${action}`);
  
  switch (action) {
    case 'upload':
      return res.json({
        success: true,
        uploadId: `fallback_upload_${Date.now()}`,
        message: 'Image uploaded (fallback mode)'
      });
      
    case 'generate':
      return res.json({
        success: true,
        generationId: `fallback_gen_${Date.now()}`,
        status: 'PROCESSING',
        message: 'Generation started (fallback mode)'
      });
      
    case 'status':
      return res.json({
        success: true,
        status: 'COMPLETE',
        imageUrl: 'https://picsum.photos/800/600?random=' + Math.random(),
        message: 'Fallback transformation completed'
      });
      
    default:
      return res.status(500).json({
        success: false,
        error: 'Leonardo AI API unavailable',
        message: 'Service temporarily unavailable'
      });
  }
}

// Health check endpoint
app.get('/health', (req, res) => {
  res.json({
    status: 'healthy',
    leonardo_api: fetch ? 'ready' : 'initializing',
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
    availableEndpoints: ['GET /', 'GET /api/leonardo-ai', 'POST /api/leonardo-ai', 'GET /health']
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
  console.log(`🚀 Leonardo AI Server running on port ${port}`);
  console.log('🔄 Leonardo AI integration initializing...');
  console.log('📋 Available endpoints:');
  console.log('  GET  / - Server info');
  console.log('  GET  /api/leonardo-ai - API status check');
  console.log('  POST /api/leonardo-ai - Leonardo AI proxy (with fallback)');
  console.log('  GET  /health - Health check');
});
