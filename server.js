## File: art-infinity-railway/server.js

- Offset: 0
- Length: 14261
- Total Length: 14261

### Content:

```
const express = require('express');
const cors = require('cors');
const multer = require('multer');
const axios = require('axios');
const FormData = require('form-data');
const { v4: uuidv4 } = require('uuid');
require('dotenv').config();

const app = express();

// CORS configuration for Art-Infinity frontend
const corsOptions = {
  origin: [
    'https://mcdtb8oq4bys.space.minimax.io',
    'http://localhost:3000',
    'http://localhost:5173'
  ],
  credentials: true,
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization']
};

app.use(cors(corsOptions));
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));

// Configure multer for file uploads
const upload = multer({
  storage: multer.memoryStorage(),
  limits: {
    fileSize: 8 * 1024 * 1024 // 8MB limit to match frontend
  },
  fileFilter: (req, file, cb) => {
    // Accept only image files that match frontend requirements
    const allowedTypes = ['image/jpeg', 'image/jpg', 'image/png', 'image/webp'];
    if (allowedTypes.includes(file.mimetype)) {
      cb(null, true);
    } else {
      cb(new Error('Only .jpg, .jpeg, .png, .webp files are allowed'), false);
    }
  }
});

// Health check endpoint for Railway
app.get('/health', (req, res) => {
  res.status(200).json({ 
    status: 'OK', 
    timestamp: new Date().toISOString(),
    service: 'Art-Infinity Leonardo AI Backend'
  });
});

// Leonardo AI configuration
const LEONARDO_API_KEY = process.env.LEONARDO_AI_API_KEY;
const LEONARDO_BASE_URL = 'https://cloud.leonardo.ai/api/rest/v1';

if (!LEONARDO_API_KEY) {
  console.warn('⚠️  LEONARDO_AI_API_KEY environment variable not set');
}

// Helper function to make Leonardo AI API calls
const leonardoRequest = async (endpoint, method = 'GET', data = null, headers = {}) => {
  try {
    const config = {
      method,
      url: `${LEONARDO_BASE_URL}${endpoint}`,
      headers: {
        'Authorization': `Bearer ${LEONARDO_API_KEY}`,
        'Content-Type': 'application/json',
        ...headers
      }
    };

    if (data) {
      config.data = data;
    }

    const response = await axios(config);
    return response.data;
  } catch (error) {
    console.error('Leonardo AI API Error:', error.response?.data || error.message);
    throw new Error(error.response?.data?.error || 'Leonardo AI API error');
  }
};

// Store for managing transformation sessions
const transformationSessions = new Map();

// API Routes

// 1. Image Upload Endpoint
app.post('/api/upload', upload.single('image'), async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ error: 'No image file provided' });
    }

    // Create session ID for this transformation
    const sessionId = uuidv4();
    
    // Store the uploaded image in session
    transformationSessions.set(sessionId, {
      originalImage: {
        buffer: req.file.buffer,
        mimetype: req.file.mimetype,
        originalname: req.file.originalname
      },
      transformationControls: {
        expressiveness: 3,
        abstraction: 0,
        detailSharpness: 0,
        colorHarmony: 0,
        beauty: 0,
        revelationOfSecrets: 0
      },
      selectedStyle: null,
      status: 'uploaded',
      createdAt: new Date()
    });

    // Convert to base64 for frontend display
    const base64Image = `data:${req.file.mimetype};base64,${req.file.buffer.toString('base64')}`;

    res.json({
      success: true,
      sessionId,
      originalImage: base64Image,
      message: 'Image uploaded successfully'
    });

  } catch (error) {
    console.error('Upload error:', error);
    res.status(500).json({ error: 'Failed to upload image' });
  }
});

// 2. Style Selection Endpoint
app.post('/api/style/apply', async (req, res) => {
  try {
    const { sessionId, style } = req.body;
    
    if (!sessionId || !transformationSessions.has(sessionId)) {
      return res.status(400).json({ error: 'Invalid session ID' });
    }

    // Update session with selected style
    const session = transformationSessions.get(sessionId);
    session.selectedStyle = style;
    session.status = 'style_applied';
    transformationSessions.set(sessionId, session);

    // For now, return success - actual Leonardo AI integration would happen here
    res.json({
      success: true,
      message: `Style '${style}' applied successfully`,
      sessionId
    });

  } catch (error) {
    console.error('Style application error:', error);
    res.status(500).json({ error: 'Failed to apply style' });
  }
});

// 3. Individual Transformation Control Endpoints

// Apply transformation control
app.post('/api/transform/apply/:controlName', async (req, res) => {
  try {
    const { sessionId, value } = req.body;
    const { controlName } = req.params;
    
    if (!sessionId || !transformationSessions.has(sessionId)) {
      return res.status(400).json({ error: 'Invalid session ID' });
    }

    const session = transformationSessions.get(sessionId);
    
    // Validate control name and value
    const validControls = {
      'expressiveness': 'expressiveness',
      'abstraction': 'abstraction', 
      'detailSharpness': 'detailSharpness',
      'colorHarmony': 'colorHarmony',
      'beauty': 'beauty',
      'revelationOfSecrets': 'revelationOfSecrets'
    };

    if (!validControls[controlName]) {
      return res.status(400).json({ error: 'Invalid control name' });
    }

    if (typeof value !== 'number' || value < 0 || value > 10) {
      return res.status(400).json({ error: 'Value must be a number between 0 and 10' });
    }

    // Update the control value
    session.transformationControls[validControls[controlName]] = value;
    session.status = 'controls_updated';
    transformationSessions.set(sessionId, session);

    res.json({
      success: true,
      message: `${controlName} set to ${value}`,
      sessionId,
      updatedControls: session.transformationControls
    });

  } catch (error) {
    console.error('Transform apply error:', error);
    res.status(500).json({ error: 'Failed to apply transformation' });
  }
});

// Reset transformation control
app.post('/api/transform/reset/:controlName', async (req, res) => {
  try {
    const { sessionId } = req.body;
    const { controlName } = req.params;
    
    if (!sessionId || !transformationSessions.has(sessionId)) {
      return res.status(400).json({ error: 'Invalid session ID' });
    }

    const session = transformationSessions.get(sessionId);
    
    // Validate control name
    const validControls = {
      'expressiveness': 'expressiveness',
      'abstraction': 'abstraction',
      'detailSharpness': 'detailSharpness', 
      'colorHarmony': 'colorHarmony',
      'beauty': 'beauty',
      'revelationOfSecrets': 'revelationOfSecrets'
    };

    if (!validControls[controlName]) {
      return res.status(400).json({ error: 'Invalid control name' });
    }

    // Reset to default value (expressiveness starts at 3, others at 0)
    const defaultValue = controlName === 'expressiveness' ? 3 : 0;
    session.transformationControls[validControls[controlName]] = defaultValue;
    session.status = 'controls_reset';
    transformationSessions.set(sessionId, session);

    res.json({
      success: true,
      message: `${controlName} reset to default`,
      sessionId,
      updatedControls: session.transformationControls
    });

  } catch (error) {
    console.error('Transform reset error:', error);
    res.status(500).json({ error: 'Failed to reset transformation' });
  }
});

// 4. Generate Final Transformation
app.post('/api/generate', async (req, res) => {
  try {
    const { sessionId, type } = req.body; // type: 'museum' or 'unique'
    
    if (!sessionId || !transformationSessions.has(sessionId)) {
      return res.status(400).json({ error: 'Invalid session ID' });
    }

    const session = transformationSessions.get(sessionId);
    
    if (!session.originalImage) {
      return res.status(400).json({ error: 'No original image found' });
    }

    // Update session status
    session.status = 'generating';
    transformationSessions.set(sessionId, session);

    try {
      // Here would be the actual Leonardo AI integration
      // For now, we'll simulate the process and return the original image as transformed
      
      // Simulate processing time
      await new Promise(resolve => setTimeout(resolve, 2000));
      
      // Convert original image to base64 for response (placeholder)
      const transformedImage = `data:${session.originalImage.mimetype};base64,${session.originalImage.buffer.toString('base64')}`;
      
      // Update session with result
      session.transformedImage = transformedImage;
      session.status = 'completed';
      session.generationType = type;
      transformationSessions.set(sessionId, session);

      res.json({
        success: true,
        sessionId,
        transformedImage,
        generationType: type,
        message: `${type === 'museum' ? 'Museum creation' : 'Unique creation'} completed successfully`,
        appliedControls: session.transformationControls,
        appliedStyle: session.selectedStyle
      });

    } catch (leonardoError) {
      console.error('Leonardo AI generation error:', leonardoError);
      session.status = 'error';
      session.error = leonardoError.message;
      transformationSessions.set(sessionId, session);
      
      res.status(500).json({ 
        error: 'Failed to generate transformation', 
        details: leonardoError.message 
      });
    }

  } catch (error) {
    console.error('Generation error:', error);
    res.status(500).json({ error: 'Failed to generate transformation' });
  }
});

// 5. Get Session Status
app.get('/api/session/:sessionId', (req, res) => {
  try {
    const { sessionId } = req.params;
    
    if (!transformationSessions.has(sessionId)) {
      return res.status(404).json({ error: 'Session not found' });
    }

    const session = transformationSessions.get(sessionId);
    
    // Return session data without the buffer
    const responseData = {
      sessionId,
      status: session.status,
      transformationControls: session.transformationControls,
      selectedStyle: session.selectedStyle,
      generationType: session.generationType,
      createdAt: session.createdAt,
      hasOriginalImage: !!session.originalImage,
      hasTransformedImage: !!session.transformedImage
    };

    if (session.transformedImage) {
      responseData.transformedImage = session.transformedImage;
    }

    if (session.error) {
      responseData.error = session.error;
    }

    res.json(responseData);

  } catch (error) {
    console.error('Session status error:', error);
    res.status(500).json({ error: 'Failed to get session status' });
  }
});

// Leonardo AI Transform Endpoint - Compatibility with existing frontend
app.post('/api/leonardo/transform', async (req, res) => {
  try {
    console.log('Transform request received:', req.body);
    
    // For now, return a success response with placeholder data
    // This matches what the frontend expects
    const transformId = uuidv4();
    
    res.json({
      success: true,
      transformId,
      status: 'processing',
      message: 'Transform request accepted'
    });
    
  } catch (error) {
    console.error('Transform error:', error);
    res.status(500).json({ error: 'Transform failed', details: error.message });
  }
});

// Leonardo AI Status Check Endpoint
app.get('/api/leonardo/status/:id', async (req, res) => {
  try {
    const { id } = req.params;
    console.log('Status check for:', id);
    
    // For now, return completed status with placeholder data
    res.json({
      success: true,
      status: 'completed',
      transformId: id,
      result: {
        // Placeholder result
        imageUrl: 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNkYPhfDwAChwGA60e6kgAAAABJRU5ErkJggg=='
      }
    });
    
  } catch (error) {
    console.error('Status check error:', error);
    res.status(500).json({ error: 'Status check failed', details: error.message });
  }
});

// 6. Get Available Styles (placeholder)
app.get('/api/styles', (req, res) => {
  // Placeholder style list - replace with actual Leonardo AI styles
  const styles = [
    { id: 'leonardo', name: 'Leonardo da Vinci', description: 'Renaissance classical style' },
    { id: 'impressionist', name: 'Impressionist', description: 'Soft, light-focused style' },
    { id: 'abstract', name: 'Abstract', description: 'Modern abstract interpretation' },
    { id: 'photorealistic', name: 'Photorealistic', description: 'Enhanced photographic style' },
    { id: 'anime', name: 'Anime', description: 'Japanese animation style' },
    { id: 'oil_painting', name: 'Oil Painting', description: 'Classical oil painting technique' },
    { id: 'watercolor', name: 'Watercolor', description: 'Soft watercolor painting style' },
    { id: 'cyberpunk', name: 'Cyberpunk', description: 'Futuristic digital art style' }
  ];

  res.json({ styles });
});

// Error handling middleware
app.use((error, req, res, next) => {
  console.error('Unhandled error:', error);
  res.status(500).json({ 
    error: 'Internal server error',
    message: error.message 
  });
});

// 404 handler
app.use((req, res) => {
  res.status(404).json({ error: 'Endpoint not found' });
});

// Clean up old sessions (run every hour)
setInterval(() => {
  const now = new Date();
  const oneHourAgo = new Date(now.getTime() - 60 * 60 * 1000);
  
  for (const [sessionId, session] of transformationSessions.entries()) {
    if (session.createdAt < oneHourAgo) {
      transformationSessions.delete(sessionId);
      console.log(`Cleaned up expired session: ${sessionId}`);
    }
  }
}, 60 * 60 * 1000);

// Essential Railway port configuration
const PORT = process.env.PORT || 5000;
app.listen(PORT, '0.0.0.0', () => {
  console.log(`🚀 Art-Infinity Leonardo AI Backend running on port ${PORT}`);
  console.log(`📍 Environment: ${process.env.NODE_ENV || 'development'}`);
  console.log(`🎨 CORS enabled for: https://mcdtb8oq4bys.space.minimax.io`);
  console.log(`🔑 Leonardo AI Key: ${LEONARDO_API_KEY ? 'Configured' : 'Missing'}`);
});
```
