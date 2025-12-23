const sharp = require('sharp');
const fs = require('fs');
const path = require('path');

async function createFavicons() {
  const inputPath = path.join(__dirname, '..', 'public', 'LOGOAMAXOFT.png');
  const publicDir = path.join(__dirname, '..', 'public');

  console.log('Generando favicons desde:', inputPath);

  try {
    // Favicon 16x16
    await sharp(inputPath)
      .resize(16, 16, { fit: 'contain', background: { r: 255, g: 255, b: 255, alpha: 0 } })
      .png()
      .toFile(path.join(publicDir, 'favicon-16x16.png'));
    console.log('✓ favicon-16x16.png creado');

    // Favicon 32x32
    await sharp(inputPath)
      .resize(32, 32, { fit: 'contain', background: { r: 255, g: 255, b: 255, alpha: 0 } })
      .png()
      .toFile(path.join(publicDir, 'favicon-32x32.png'));
    console.log('✓ favicon-32x32.png creado');

    // Icon para Next.js (32x32 es el tamaño por defecto)
    await sharp(inputPath)
      .resize(32, 32, { fit: 'contain', background: { r: 255, g: 255, b: 255, alpha: 0 } })
      .png()
      .toFile(path.join(publicDir, 'icon.png'));
    console.log('✓ icon.png creado');

    // Apple touch icon (180x180)
    await sharp(inputPath)
      .resize(180, 180, { fit: 'contain', background: { r: 255, g: 255, b: 255, alpha: 0 } })
      .png()
      .toFile(path.join(publicDir, 'apple-icon.png'));
    console.log('✓ apple-icon.png creado');

    console.log('\n✅ Todos los favicons creados exitosamente');
  } catch (error) {
    console.error('❌ Error creando favicons:', error);
    process.exit(1);
  }
}

createFavicons();
