const fs = require('fs');
const path = require('path');

const logoPath = path.join(__dirname, '..', 'assets', 'logo.png');
const resDir = path.join(__dirname, '..', 'android', 'app', 'src', 'main', 'res');

// Remove modern anydpi XML definitions that override our PNG icons
['mipmap-anydpi-v26', 'mipmap-anydpi-v33', 'mipmap-anydpi'].forEach(dirName => {
  const dirPath = path.join(resDir, dirName);
  if (fs.existsSync(dirPath)) {
    fs.rmSync(dirPath, { recursive: true, force: true });
    console.log(`🗑️ Deleted ${dirName} to prevent adaptive icon override`);
  }
});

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
      // FIRST: Check if an XML version exists and delete it to prevent "Duplicate resources" error
      const xmlTarget = target.replace('.png', '.xml');
      if (fs.existsSync(xmlTarget)) {
        try {
          fs.unlinkSync(xmlTarget);
          console.log(`🗑️ Deleted duplicate XML: ${folder}/${path.basename(xmlTarget)}`);
        } catch (err) {}
      }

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
        // Clean up XML counterpart here too
        const xmlFile = file.replace('.png', '.xml');
        const xmlTarget = path.join(folderPath, xmlFile);
        if (fs.existsSync(xmlTarget)) {
           try { fs.unlinkSync(xmlTarget); } catch(e) {}
        }
        
        fs.copyFileSync(logoPath, target);
        console.log(`✅ Overwrote legacy launcher: ${folder}/${file}`);
      }
    });
  }
});

console.log('✅ Native icons overwrite complete.');
