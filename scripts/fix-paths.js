const fs = require('fs');
const path = require('path');

const filePath = path.join(__dirname, '..', 'dist', 'index.html');

if (fs.existsSync(filePath)) {
  let content = fs.readFileSync(filePath, 'utf8');
  
  // Replace href="/..." with href="./..."
  content = content.replace(/href="\//g, 'href="./');
  
  // Replace src="/..." with src="./..."
  content = content.replace(/src="\//g, 'src="./');
  
  fs.writeFileSync(filePath, content, 'utf8');
  console.log('✅ Fixed paths in dist/index.html to be relative for Capacitor.');
} else {
  console.error('❌ dist/index.html not found! Run npm run build first.');
}
