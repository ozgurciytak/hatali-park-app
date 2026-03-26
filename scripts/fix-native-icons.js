const fs = require('fs');
const path = require('path');

const logoPath = path.join(__dirname, '..', 'assets', 'logo.png');
const resDir = path.join(__dirname, '..', 'android', 'app', 'src', 'main', 'res');

const iconNames = ['ic_launcher.png', 'ic_launcher_round.png', 'ic_launcher_foreground.png'];
const folders = [
  'mipmap-hdpi', 'mipmap-mdpi', 'mipmap-xhdpi', 'mipmap-xxhdpi', 'mipmap-xxxhdpi',
  'drawable-hdpi', 'drawable-mdpi', 'drawable-xhdpi', 'drawable-xxhdpi', 'drawable-xxxhdpi'
];

if (!fs.existsSync(logoPath)) {
  console.error('❌ logo.png not found at ' + logoPath);
  process.exit(1);
}

folders.forEach(folder => {
  const folderPath = path.join(resDir, folder);
  if (fs.existsSync(folderPath)) {
    iconNames.forEach(icon => {
      const target = path.join(folderPath, icon);
      try {
        fs.copyFileSync(logoPath, target);
        console.log(`✅ Copied logo to ${folder}/${icon}`);
      } catch (err) {
        // Folder or file may not exist, skip
      }
    });
  }
});

console.log('✅ Native icons overwrite complete.');
