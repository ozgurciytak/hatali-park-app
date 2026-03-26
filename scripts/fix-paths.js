const fs = require('fs');
const path = require('path');

const distDir = path.join(__dirname, '..', 'dist');
const filePath = path.join(distDir, 'index.html');

if (fs.existsSync(filePath)) {
  let content = fs.readFileSync(filePath, 'utf8');
  
  // Replace absolute leading slashes in href and src with relative ones
  // Handles href="/..." and src="/..." with either single or double quotes
  content = content.replace(/(href|src)=["']\/([^"']+)["']/g, '$1="./$2"');
  
  // Add <base href="./"> to head if not present
  if (!content.includes('<base href="./">')) {
    content = content.replace('<head>', '<head>\n    <base href="./">');
  }

  // Fix potential double relative paths if script is run twice
  content = content.replace(/\.\/\.\//g, './');
  
  fs.writeFileSync(filePath, content, 'utf8');
  console.log('✅ Adjusted paths in dist/index.html to be relative (./) for Capacitor/Android.');
} else {
  console.error('❌ dist/index.html was not found in: ' + filePath);
  process.exit(1);
}
