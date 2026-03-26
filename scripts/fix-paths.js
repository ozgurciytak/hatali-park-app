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

  // Add Global Error Logger to catch early JS crashes
  const errorLogger = `
    <script>
      window.onerror = function(msg, url, line, col, error) {
        var div = document.createElement('div');
        div.style.cssText = 'position:fixed;top:0;left:0;width:100%;height:100%;background:white;color:red;z-index:99999;padding:20px;overflow:auto;word-break:break-all;';
        div.innerHTML = '<h3>JS CRASH DETECTED:</h3><p>' + msg + '</p><p>URL: ' + url + '</p><p>Line: ' + line + ' Col: ' + col + '</p>';
        document.body.appendChild(div);
        return false;
      };
      console.log('Global Error Logger attached');
    </script>
  `;
  if (!content.includes('JS CRASH DETECTED')) {
    content = content.replace('</head>', errorLogger + '</head>');
  }

  fs.writeFileSync(filePath, content, 'utf8');
  console.log('✅ Finalized dist/index.html with relative paths and error logger.');
} else {
  console.error('❌ dist/index.html not found!');
  process.exit(1);
}
