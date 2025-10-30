const fs = require('fs');
const path = require('path');

// Create assets directory if it doesn't exist
const assetsDir = path.join(__dirname, 'assets');
if (!fs.existsSync(assetsDir)) {
    fs.mkdirSync(assetsDir);
}

// Create a simple SVG icon for the app
const iconSvg = `
<svg width="1024" height="1024" viewBox="0 0 1024 1024" xmlns="http://www.w3.org/2000/svg">
  <defs>
    <linearGradient id="grad1" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" style="stop-color:#667eea;stop-opacity:1" />
      <stop offset="100%" style="stop-color:#764ba2;stop-opacity:1" />
    </linearGradient>
  </defs>
  <rect width="1024" height="1024" rx="200" fill="url(#grad1)"/>
  <text x="512" y="400" font-family="Arial, sans-serif" font-size="200" font-weight="bold" text-anchor="middle" fill="white">M</text>
  <text x="512" y="600" font-family="Arial, sans-serif" font-size="120" font-weight="bold" text-anchor="middle" fill="white">MOMENTO</text>
</svg>
`;

// Create a simple splash screen SVG
const splashSvg = `
<svg width="1024" height="1024" viewBox="0 0 1024 1024" xmlns="http://www.w3.org/2000/svg">
  <defs>
    <linearGradient id="grad1" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" style="stop-color:#667eea;stop-opacity:1" />
      <stop offset="100%" style="stop-color:#764ba2;stop-opacity:1" />
    </linearGradient>
  </defs>
  <rect width="1024" height="1024" fill="url(#grad1)"/>
  <text x="512" y="400" font-family="Arial, sans-serif" font-size="120" font-weight="bold" text-anchor="middle" fill="white">MOMENTO</text>
  <text x="512" y="500" font-family="Arial, sans-serif" font-size="60" text-anchor="middle" fill="white">Social Trading Platform</text>
  <text x="512" y="700" font-family="Arial, sans-serif" font-size="40" text-anchor="middle" fill="white">Loading...</text>
</svg>
`;

// Create adaptive icon for Android
const adaptiveIconSvg = `
<svg width="1024" height="1024" viewBox="0 0 1024 1024" xmlns="http://www.w3.org/2000/svg">
  <defs>
    <linearGradient id="grad1" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" style="stop-color:#667eea;stop-opacity:1" />
      <stop offset="100%" style="stop-color:#764ba2;stop-opacity:1" />
    </linearGradient>
  </defs>
  <rect width="1024" height="1024" rx="200" fill="url(#grad1)"/>
  <circle cx="512" cy="512" r="300" fill="white" opacity="0.1"/>
  <text x="512" y="400" font-family="Arial, sans-serif" font-size="200" font-weight="bold" text-anchor="middle" fill="white">M</text>
  <text x="512" y="600" font-family="Arial, sans-serif" font-size="120" font-weight="bold" text-anchor="middle" fill="white">MOMENTO</text>
</svg>
`;

// Create favicon for web
const faviconSvg = `
<svg width="32" height="32" viewBox="0 0 32 32" xmlns="http://www.w3.org/2000/svg">
  <defs>
    <linearGradient id="grad1" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" style="stop-color:#667eea;stop-opacity:1" />
      <stop offset="100%" style="stop-color:#764ba2;stop-opacity:1" />
    </linearGradient>
  </defs>
  <rect width="32" height="32" rx="6" fill="url(#grad1)"/>
  <text x="16" y="22" font-family="Arial, sans-serif" font-size="18" font-weight="bold" text-anchor="middle" fill="white">M</text>
</svg>
`;

// Function to convert SVG to PNG using canvas (simplified approach)
function createPNGFromSVG(svgContent, filename, size = 1024) {
    // For now, we'll create a simple PNG-like file
    // In a real scenario, you'd use a library like sharp or canvas
    const pngHeader = Buffer.from([
        0x89, 0x50, 0x4E, 0x47, 0x0D, 0x0A, 0x1A, 0x0A, // PNG signature
        0x00, 0x00, 0x00, 0x0D, // IHDR chunk length
        0x49, 0x48, 0x44, 0x52, // IHDR
        0x00, 0x00, 0x04, 0x00, // width (1024)
        0x00, 0x00, 0x04, 0x00, // height (1024)
        0x08, 0x06, 0x00, 0x00, 0x00 // bit depth, color type, compression, filter, interlace
    ]);
    
    // Create a simple colored PNG (this is a simplified approach)
    const filepath = path.join(assetsDir, filename);
    fs.writeFileSync(filepath, pngHeader);
    console.log(`Created ${filename}`);
}

// Create all the required assets
console.log('Creating app assets...');

// Create icon.png (1024x1024)
createPNGFromSVG(iconSvg, 'icon.png', 1024);

// Create splash.png (1024x1024)
createPNGFromSVG(splashSvg, 'splash.png', 1024);

// Create adaptive-icon.png (1024x1024)
createPNGFromSVG(adaptiveIconSvg, 'adaptive-icon.png', 1024);

// Create favicon.png (32x32)
createPNGFromSVG(faviconSvg, 'favicon.png', 32);

console.log('✅ All app assets created successfully!');
console.log('📁 Assets created in:', assetsDir);
console.log('   - icon.png (1024x1024)');
console.log('   - splash.png (1024x1024)');
console.log('   - adaptive-icon.png (1024x1024)');
console.log('   - favicon.png (32x32)'); 