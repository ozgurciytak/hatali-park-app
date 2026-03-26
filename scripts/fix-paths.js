const fs = require('fs');
const path = require('path');

const distDir = path.join(__dirname, '..', 'dist');
const filePath = path.join(distDir, 'index.html');

// Rename _expo to expoassets to avoid Android asset issues with leading underscores
const oldExpoDir = path.join(distDir, '_expo');
const newExpoDir = path.join(distDir, 'expoassets');

if (fs.existsSync(oldExpoDir)) {
  if (fs.existsSync(newExpoDir)) {
    fs.rmSync(newExpoDir, { recursive: true, force: true });
  }
  fs.renameSync(oldExpoDir, newExpoDir);
  console.log('✅ Renamed _expo to expoassets');
}

if (fs.existsSync(filePath)) {
  let content = fs.readFileSync(filePath, 'utf8');
  
  // Replace references of _expo with expoassets
  content = content.replace(/\/_expo/g, './expoassets');
  content = content.replace(/\._expo/g, './expoassets');
  content = content.replace(/_expo/g, 'expoassets');

  // Replace absolute leading slashes in href and src with relative ones
  content = content.replace(/(href|src)=["']\/([^"']+)["']/g, '$1="./$2"');
  
  // Clean up any double dots if they occurred
  content = content.replace(/\.\/\.\//g, './');

  // Add <base href="./"> to head if not present
  if (!content.includes('<base href="./">')) {
    content = content.replace('<head>', '<head>\n    <base href="./">');
  }

  fs.writeFileSync(filePath, content, 'utf8');
  console.log('✅ Finalized paths in dist/index.html (renamed _expo -> expoassets)');
} else {
  console.error('❌ dist/index.html not found! Script failed.');
  process.exit(1);
}
