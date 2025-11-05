const sharp = require('sharp');
const fs = require('fs');
const path = require('path');

// Configuración de optimización
const OPTIMIZATION_CONFIG = {
  webp: {
    quality: 85,
    effort: 6,
  },
  avif: {
    quality: 80,
    effort: 6,
  },
  jpeg: {
    quality: 90,
    progressive: true,
  },
  png: {
    compressionLevel: 9,
    adaptiveFiltering: true,
  }
};

// Tamaños de imagen para generar
const IMAGE_SIZES = [
  { suffix: '_sm', width: 400, height: 300 },
  { suffix: '_md', width: 800, height: 600 },
  { suffix: '_lg', width: 1200, height: 900 },
  { suffix: '_xl', width: 1920, height: 1440 },
];

// Directorios
const INPUT_DIR = path.join(__dirname, '../public');
const OUTPUT_DIR = path.join(__dirname, '../public/optimized');

// Lista específica de imágenes a optimizar
const IMAGES_TO_OPTIMIZE = [
  'pieza01.png',
  'imagenesCajas.png',
  'membBasico.jpg',
  'membPro.jpg',
  'membPlus.jpg',
  'ImageVision.jpg',
  'ImageMision.jpg',
  'ImageObjetivos.jpg',
  'ImageAdn.jpg',
  '02.png',
  'LOGOAMAXOFT.png',
  'marco01.png',
  'memBasico.png',
  'memPlus.png',
  'memPro.png'
];

// Crear directorio de salida si no existe
if (!fs.existsSync(OUTPUT_DIR)) {
  fs.mkdirSync(OUTPUT_DIR, { recursive: true });
}

// Función para verificar si ya está optimizada
function isAlreadyOptimized(filename) {
  const baseName = path.parse(filename).name;
  const optimizedFiles = fs.readdirSync(OUTPUT_DIR);
  return optimizedFiles.some(f => f.startsWith(baseName) && f.includes('_sm.'));
}

// Función para optimizar una imagen
async function optimizeImage(inputPath, outputDir, filename) {
  const baseName = path.parse(filename).name;
  const ext = path.parse(filename).ext.toLowerCase();
  
  console.log(`🖼️  Optimizando: ${filename}`);
  
  try {
    // Generar diferentes tamaños y formatos
    for (const size of IMAGE_SIZES) {
      const outputFilename = `${baseName}${size.suffix}`;
      
      // WebP
      await sharp(inputPath)
        .resize(size.width, size.height, { 
          fit: 'inside',
          withoutEnlargement: true 
        })
        .webp(OPTIMIZATION_CONFIG.webp)
        .toFile(path.join(outputDir, `${outputFilename}.webp`));
      
      // AVIF (formato más moderno)
      await sharp(inputPath)
        .resize(size.width, size.height, { 
          fit: 'inside',
          withoutEnlargement: true 
        })
        .avif(OPTIMIZATION_CONFIG.avif)
        .toFile(path.join(outputDir, `${outputFilename}.avif`));
      
      // Optimizar formato original
      if (ext === '.jpg' || ext === '.jpeg') {
        await sharp(inputPath)
          .resize(size.width, size.height, { 
            fit: 'inside',
            withoutEnlargement: true 
          })
          .jpeg(OPTIMIZATION_CONFIG.jpeg)
          .toFile(path.join(outputDir, `${outputFilename}.jpg`));
      } else if (ext === '.png') {
        await sharp(inputPath)
          .resize(size.width, size.height, { 
            fit: 'inside',
            withoutEnlargement: true 
          })
          .png(OPTIMIZATION_CONFIG.png)
          .toFile(path.join(outputDir, `${outputFilename}.png`));
      }
    }
    
    console.log(`✅ Completado: ${filename}`);
    
  } catch (error) {
    console.error(`❌ Error procesando ${filename}:`, error.message);
  }
}

// Función principal
async function main() {
  console.log('🚀 Iniciando optimización de imágenes faltantes...\n');
  
  // Filtrar imágenes que existen y no están optimizadas
  const imagesToProcess = IMAGES_TO_OPTIMIZE.filter(filename => {
    const inputPath = path.join(INPUT_DIR, filename);
    if (!fs.existsSync(inputPath)) {
      console.log(`⚠️  No encontrada: ${filename}`);
      return false;
    }
    if (isAlreadyOptimized(filename)) {
      console.log(`✓ Ya optimizada: ${filename}`);
      return false;
    }
    return true;
  });
  
  console.log(`📁 Encontradas ${imagesToProcess.length} imágenes para optimizar\n`);
  
  if (imagesToProcess.length === 0) {
    console.log('✅ Todas las imágenes ya están optimizadas');
    return;
  }
  
  // Procesar cada imagen
  for (const file of imagesToProcess) {
    const inputPath = path.join(INPUT_DIR, file);
    await optimizeImage(inputPath, OUTPUT_DIR, file);
  }
  
  console.log('\n🎉 ¡Optimización completada!');
  console.log(`📊 Imágenes optimizadas guardadas en: ${OUTPUT_DIR}`);
}

// Ejecutar
main().catch(console.error);

