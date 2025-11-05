const fs = require('fs');
const path = require('path');

// Directorio de imágenes optimizadas
const OPTIMIZED_DIR = path.join(__dirname, '../public/optimized');

// Lista de imágenes que deberían existir
const REQUIRED_IMAGES = [
  'adminProduct_md.webp',
  'contproduct_md.webp',
  'almacenProduct_md.webp',
  'restProduct_md.webp',
  'ComanderoProduct_md.webp',
  'hostalProduct_md.webp',
  'publicidad1_md.webp',
  'publicidad2_md.webp',
  'estrella_sm.webp',
  'diamondPlus_sm.webp',
  'msdosSF_sm.webp',
  'clipperL_sm.webp',
  'windows_sm.webp',
  'windows12_sm.webp',
  'AmaLogo_sm.webp',
  'estrella_sm.webp',
  'diamondPlus_sm.webp'
];

function verifyOptimizedImages() {
  console.log('🔍 Verificando imágenes optimizadas...\n');
  
  let found = 0;
  let missing = 0;
  const missingImages = [];
  
  for (const image of REQUIRED_IMAGES) {
    const imagePath = path.join(OPTIMIZED_DIR, image);
    
    if (fs.existsSync(imagePath)) {
      found++;
      console.log(`✅ ${image}`);
    } else {
      missing++;
      missingImages.push(image);
      console.log(`❌ ${image}`);
    }
  }
  
  console.log(`\n📊 RESUMEN:`);
  console.log(`✅ Encontradas: ${found}`);
  console.log(`❌ Faltantes: ${missing}`);
  
  if (missing > 0) {
    console.log(`\n🔧 IMÁGENES FALTANTES:`);
    missingImages.forEach(img => console.log(`   - ${img}`));
    console.log(`\n💡 SOLUCIÓN:`);
    console.log(`   Ejecutar: npm run optimize:images`);
  } else {
    console.log(`\n🎉 ¡Todas las imágenes optimizadas están disponibles!`);
  }
  
  return missing === 0;
}

// Ejecutar si se llama directamente
if (require.main === module) {
  verifyOptimizedImages();
}

module.exports = { verifyOptimizedImages, REQUIRED_IMAGES };
