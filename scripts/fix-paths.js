const fs = require('fs');
const path = require('path');

const distDir = path.join(__dirname, '..', 'dist');
const filePath = path.join(distDir, 'index.html');

if (fs.existsSync(filePath)) {
  let content = fs.readFileSync(filePath, 'utf8');
  
  // Ensure paths are relative (./) instead of absolute (/)
  content = content.replace(/(href|src)=["']\/([^"']+)["']/g, '$1="./$2"');
  content = content.replace(/\.\/\.\//g, './');

  // Add <base href="./"> if not present
  if (!content.includes('<base href="./">')) {
    content = content.replace('<head>', '<head>\n    <base href="./">');
  }

  fs.writeFileSync(filePath, content, 'utf8');
  console.log('✅ Finalized dist/index.html with relative paths and production settings.');
} else {
  console.error('❌ dist/index.html not found!');
  process.exit(1);
}
