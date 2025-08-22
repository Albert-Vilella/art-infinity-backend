# Art-Infinity Railway Backend

This is the Railway-optimized backend for the Art-Infinity Leonardo AI style transfer platform.

## Features

- 🖼️ **Image Upload**: Support for .jpg, .jpeg, .png, .webp files up to 8MB
- 🎨 **Style Selection**: Multiple artistic styles for transformation
- 🎛️ **Transformation Controls**: 6 granular controls (Expressiveness, Abstraction, Detail & Sharpness, Color Harmony, Beauty, Revelation of Secrets)
- ⚡ **Individual Controls**: Separate APPLY and RESET endpoints for each control
- 🔄 **Session Management**: Stateful transformation sessions
- 🌐 **CORS Ready**: Pre-configured for https://mcdtb8oq4bys.space.minimax.io
- 🚄 **Railway Optimized**: Perfect Railway deployment configuration

## API Endpoints

### Image Upload
```
POST /api/upload
Content-Type: multipart/form-data
Body: { image: File }
```

### Style Application
```
POST /api/style/apply
Content-Type: application/json
Body: { sessionId: string, style: string }
```

### Transformation Controls
```
POST /api/transform/apply/:controlName
Content-Type: application/json
Body: { sessionId: string, value: number }

POST /api/transform/reset/:controlName
Content-Type: application/json
Body: { sessionId: string }
```

Control names:
- `expressiveness`
- `abstraction`
- `detailSharpness`
- `colorHarmony`
- `beauty`
- `revelationOfSecrets`

### Generate Artwork
```
POST /api/generate
Content-Type: application/json
Body: { sessionId: string, type: 'museum' | 'unique' }
```

### Session Management
```
GET /api/session/:sessionId
```

### Available Styles
```
GET /api/styles
```

### Health Check
```
GET /health
```

## Environment Variables

Required environment variable:
- `LEONARDO_AI_API_KEY` - Your Leonardo AI API key

## Local Development

```bash
npm install
npm run dev
```

## Railway Deployment

This project is optimized for Railway deployment with:
- `railway.json` configuration
- Proper port binding (`0.0.0.0:$PORT`)
- Health check endpoint
- CORS configuration for production

## Frontend Integration

Use the provided `proxy-script.js` to connect your Art-Infinity frontend to this Railway backend.

1. Update the `RAILWAY_BACKEND_URL` in `proxy-script.js`
2. Run the script in your browser console on https://mcdtb8oq4bys.space.minimax.io
3. The script will automatically redirect API calls to your Railway backend

## Session Management

- Sessions automatically expire after 1 hour
- Each session maintains transformation state
- Session cleanup runs automatically every hour