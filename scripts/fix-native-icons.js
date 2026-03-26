const fs = require('fs');
const path = require('path');

const logoPath = path.join(__dirname, '..', 'assets', 'logo.png');
const resDir = path.join(__dirname, '..', 'android', 'app', 'src', 'main', 'res');

const iconNames = ['ic_launcher.png', 'ic_launcher_round.png', 'ic_launcher_foreground.png', 'ic_launcher_background.png'];
const folders = [
  'mipmap-hdpi', 'mipmap-mdpi', 'mipmap-xhdpi', 'mipmap-xxhdpi', 'mipmap-xxxhdpi',
  'drawable-hdpi', 'drawable-mdpi', 'drawable-xhdpi', 'drawable-xxhdpi', 'drawable-xxxhdpi',
  'drawable'
];

if (!fs.existsSync(logoPath)) {
  console.error('❌ logo.png not found at ' + logoPath);
  process.exit(1);
}

folders.forEach(folder => {
  const folderPath = path.join(resDir, folder);
  if (fs.existsSync(folderPath)) {
    // Overwrite specific names
    iconNames.forEach(icon => {
      const target = path.join(folderPath, icon);
      try {
        if (fs.existsSync(target)) {
           fs.copyFileSync(logoPath, target);
           console.log(`✅ Forced overwrite of ${folder}/${icon}`);
        } else {
           fs.copyFileSync(logoPath, target);
           console.log(`✅ Created ${folder}/${icon}`);
        }
      } catch (err) {}
    });
    
    // Also overwrite anything that looks like a launcher icon
    fs.readdirSync(folderPath).forEach(file => {
      if (file.toLowerCase().includes('launcher') && file.endsWith('.png')) {
        const target = path.join(folderPath, file);
        fs.copyFileSync(logoPath, target);
        console.log(`✅ Overwrote legacy launcher: ${folder}/${file}`);
      }
    });
  }
});

console.log('✅ Native icons overwrite complete.');
