// Art-Infinity Proxy Script for Railway Backend
// This script redirects API calls from your Art-Infinity website to the Railway backend

(function() {
    'use strict';
    
    // IMPORTANT: Replace 'YOUR-RAILWAY-URL' with your actual Railway deployment URL
    // Example: 'https://your-app-name-production.up.railway.app'
    const RAILWAY_BACKEND_URL = 'YOUR-RAILWAY-URL';
    
    console.log('🎨 Art-Infinity Railway Proxy Script Loaded');
    console.log('🚄 Backend URL:', RAILWAY_BACKEND_URL);
    
    // Store the original fetch function
    const originalFetch = window.fetch;
    
    // Track current session
    let currentSessionId = null;
    
    // Override the fetch function to intercept API calls
    window.fetch = function(url, options = {}) {
        // Check if this is an API call that should be redirected
        if (typeof url === 'string' && shouldRedirectCall(url)) {
            console.log('🔄 Redirecting API call:', url);
            
            // Modify the URL to point to Railway backend
            const newUrl = redirectUrl(url);
            console.log('➡️  New URL:', newUrl);
            
            // Ensure proper headers
            const newOptions = {
                ...options,
                headers: {
                    ...options.headers,
                    'Content-Type': 'application/json'
                }
            };
            
            // For form data uploads, handle differently
            if (options.body instanceof FormData) {
                // Don't set Content-Type for FormData, let browser handle it
                delete newOptions.headers['Content-Type'];
            }
            
            return originalFetch(newUrl, newOptions)
                .then(response => {
                    console.log('✅ Railway response:', response.status, response.statusText);
                    return response;
                })
                .catch(error => {
                    console.error('❌ Railway request failed:', error);
                    throw error;
                });
        }
        
        // For non-API calls, use original fetch
        return originalFetch(url, options);
    };
    
    // Function to determine if a URL should be redirected
    function shouldRedirectCall(url) {
        // Redirect API endpoints that match Art-Infinity functionality
        const apiPatterns = [
            '/api/upload',
            '/api/style/',
            '/api/transform/',
            '/api/generate',
            '/api/session/',
            '/api/styles'
        ];
        
        return apiPatterns.some(pattern => url.includes(pattern));
    }
    
    // Function to redirect URL to Railway backend
    function redirectUrl(originalUrl) {
        // Handle different URL formats
        if (originalUrl.startsWith('http')) {
            // Full URL - replace the domain
            const urlObj = new URL(originalUrl);
            const railwayUrl = new URL(RAILWAY_BACKEND_URL);
            urlObj.hostname = railwayUrl.hostname;
            urlObj.port = railwayUrl.port;
            urlObj.protocol = railwayUrl.protocol;
            return urlObj.toString();
        } else {
            // Relative URL - prepend Railway domain
            return RAILWAY_BACKEND_URL + originalUrl;
        }
    }
    
    // Helper functions for Art-Infinity specific operations
    window.ArtInfinityProxy = {
        // Upload image to Railway backend
        uploadImage: async function(imageFile) {
            const formData = new FormData();
            formData.append('image', imageFile);
            
            try {
                const response = await fetch('/api/upload', {
                    method: 'POST',
                    body: formData
                });
                
                const result = await response.json();
                if (result.success) {
                    currentSessionId = result.sessionId;
                    console.log('🖼️  Image uploaded, session ID:', currentSessionId);
                }
                return result;
            } catch (error) {
                console.error('❌ Upload failed:', error);
                throw error;
            }
        },
        
        // Apply artistic style
        applyStyle: async function(style) {
            if (!currentSessionId) {
                throw new Error('No active session. Please upload an image first.');
            }
            
            try {
                const response = await fetch('/api/style/apply', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({
                        sessionId: currentSessionId,
                        style: style
                    })
                });
                
                return await response.json();
            } catch (error) {
                console.error('❌ Style application failed:', error);
                throw error;
            }
        },
        
        // Apply transformation control
        applyTransformControl: async function(controlName, value) {
            if (!currentSessionId) {
                throw new Error('No active session. Please upload an image first.');
            }
            
            try {
                const response = await fetch(`/api/transform/apply/${controlName}`, {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({
                        sessionId: currentSessionId,
                        value: value
                    })
                });
                
                return await response.json();
            } catch (error) {
                console.error('❌ Transform control failed:', error);
                throw error;
            }
        },
        
        // Reset transformation control
        resetTransformControl: async function(controlName) {
            if (!currentSessionId) {
                throw new Error('No active session. Please upload an image first.');
            }
            
            try {
                const response = await fetch(`/api/transform/reset/${controlName}`, {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({
                        sessionId: currentSessionId
                    })
                });
                
                return await response.json();
            } catch (error) {
                console.error('❌ Transform reset failed:', error);
                throw error;
            }
        },
        
        // Generate final artwork
        generateArtwork: async function(type = 'museum') {
            if (!currentSessionId) {
                throw new Error('No active session. Please upload an image first.');
            }
            
            try {
                const response = await fetch('/api/generate', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({
                        sessionId: currentSessionId,
                        type: type // 'museum' or 'unique'
                    })
                });
                
                return await response.json();
            } catch (error) {
                console.error('❌ Generation failed:', error);
                throw error;
            }
        },
        
        // Get current session info
        getSessionInfo: async function() {
            if (!currentSessionId) {
                return null;
            }
            
            try {
                const response = await fetch(`/api/session/${currentSessionId}`);
                return await response.json();
            } catch (error) {
                console.error('❌ Session info failed:', error);
                throw error;
            }
        },
        
        // Get available styles
        getAvailableStyles: async function() {
            try {
                const response = await fetch('/api/styles');
                return await response.json();
            } catch (error) {
                console.error('❌ Get styles failed:', error);
                throw error;
            }
        },
        
        // Get current session ID
        getCurrentSessionId: function() {
            return currentSessionId;
        },
        
        // Set session ID (useful for resuming sessions)
        setCurrentSessionId: function(sessionId) {
            currentSessionId = sessionId;
            console.log('🔄 Session ID updated:', sessionId);
        }
    };
    
    console.log('✅ Art-Infinity Railway Proxy initialized successfully!');
    console.log('🎯 Available functions: window.ArtInfinityProxy');
    console.log('📝 Remember to replace YOUR-RAILWAY-URL with your actual Railway URL');
    
})();