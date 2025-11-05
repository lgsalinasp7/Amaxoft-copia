const fs = require('fs');
const path = require('path');

// Directorios a analizar
const PUBLIC_DIR = path.join(__dirname, '../public');
const SRC_DIR = path.join(__dirname, '../src');

// Extensiones de imagen
const IMAGE_EXTENSIONS = ['.jpg', '.jpeg', '.png', '.gif', '.webp', '.avif', '.svg'];

// Función para obtener todas las imágenes en public
function getAllImagesInPublic() {
  const images = [];
  
  function scanDirectory(dir) {
    const files = fs.readdirSync(dir);
    
    for (const file of files) {
      const fullPath = path.join(dir, file);
      const stat = fs.statSync(fullPath);
      
      if (stat.isDirectory()) {
        scanDirectory(fullPath);
      } else {
        const ext = path.extname(file).toLowerCase();
        if (IMAGE_EXTENSIONS.includes(ext)) {
          const relativePath = path.relative(PUBLIC_DIR, fullPath).replace(/\\/g, '/');
          images.push({
            name: file,
            path: fullPath,
            relativePath: `/${relativePath}`,
            size: stat.size,
            ext: ext
          });
        }
      }
    }
  }
  
  scanDirectory(PUBLIC_DIR);
  return images;
}

// Función para buscar referencias en el código
function findImageReferences(images) {
  const references = new Map();
  
  function scanFile(filePath) {
    try {
      const content = fs.readFileSync(filePath, 'utf8');
      
      for (const image of images) {
        const patterns = [
          new RegExp(`['"]${image.relativePath}['"]`, 'g'),
          new RegExp(`['"]${image.relativePath.replace('/', '')}['"]`, 'g'),
          new RegExp(`src\\s*[:=]\\s*['"]${image.relativePath}['"]`, 'g'),
          new RegExp(`backgroundImage\\s*[:=]\\s*['"]${image.relativePath}['"]`, 'g'),
          new RegExp(`url\\(['"]?${image.relativePath}['"]?\\)`, 'g'),
        ];
        
        for (const pattern of patterns) {
          if (pattern.test(content)) {
            if (!references.has(image.relativePath)) {
              references.set(image.relativePath, []);
            }
            references.get(image.relativePath).push(filePath);
          }
        }
      }
    } catch (error) {
      // Ignorar archivos que no se pueden leer
    }
  }
  
  // Escanear todos los archivos en src
  function scanDirectory(dir) {
    const files = fs.readdirSync(dir);
    
    for (const file of files) {
      const fullPath = path.join(dir, file);
      const stat = fs.statSync(fullPath);
      
      if (stat.isDirectory()) {
        scanDirectory(fullPath);
      } else {
        const ext = path.extname(file).toLowerCase();
        if (['.ts', '.tsx', '.js', '.jsx', '.css', '.scss', '.json'].includes(ext)) {
          scanFile(fullPath);
        }
      }
    }
  }
  
  scanDirectory(SRC_DIR);
  return references;
}

// Función para formatear tamaño de archivo
function formatFileSize(bytes) {
  if (bytes === 0) return '0 Bytes';
  const k = 1024;
  const sizes = ['Bytes', 'KB', 'MB', 'GB'];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
}

// Función principal
function analyzeUnusedImages() {
  console.log('🔍 Analizando imágenes no utilizadas...\n');
  
  // Obtener todas las imágenes
  const allImages = getAllImagesInPublic();
  console.log(`📁 Encontradas ${allImages.length} imágenes en /public\n`);
  
  // Buscar referencias
  const references = findImageReferences(allImages);
  
  // Categorizar imágenes
  const usedImages = [];
  const unusedImages = [];
  const totalSize = { used: 0, unused: 0 };
  
  for (const image of allImages) {
    if (references.has(image.relativePath)) {
      usedImages.push({
        ...image,
        references: references.get(image.relativePath)
      });
      totalSize.used += image.size;
    } else {
      unusedImages.push(image);
      totalSize.unused += image.size;
    }
  }
  
  // Mostrar resultados
  console.log('📊 RESUMEN DE ANÁLISIS');
  console.log('='.repeat(50));
  console.log(`✅ Imágenes utilizadas: ${usedImages.length}`);
  console.log(`❌ Imágenes no utilizadas: ${unusedImages.length}`);
  console.log(`💾 Tamaño total utilizado: ${formatFileSize(totalSize.used)}`);
  console.log(`🗑️  Tamaño total no utilizado: ${formatFileSize(totalSize.unused)}`);
  console.log(`📈 Porcentaje de optimización: ${((totalSize.unused / (totalSize.used + totalSize.unused)) * 100).toFixed(1)}%\n`);
  
  if (unusedImages.length > 0) {
    console.log('🗑️  IMÁGENES NO UTILIZADAS:');
    console.log('-'.repeat(50));
    
    // Ordenar por tamaño (mayor primero)
    const sortedUnused = unusedImages.sort((a, b) => b.size - a.size);
    
    for (const image of sortedUnused) {
      console.log(`❌ ${image.relativePath} (${formatFileSize(image.size)})`);
    }
    
    console.log('\n💡 RECOMENDACIONES:');
    console.log('-'.repeat(50));
    console.log('1. Revisar si las imágenes son realmente necesarias');
    console.log('2. Mover imágenes no utilizadas a una carpeta de backup');
    console.log('3. Considerar eliminar imágenes muy antiguas');
    console.log('4. Verificar si hay imágenes duplicadas\n');
    
    // Generar script de limpieza
    const cleanupScript = generateCleanupScript(sortedUnused);
    fs.writeFileSync(path.join(__dirname, 'cleanup-unused-images.js'), cleanupScript);
    console.log('📝 Script de limpieza generado: scripts/cleanup-unused-images.js');
    console.log('⚠️  Revisar el script antes de ejecutar la limpieza\n');
  }
  
  if (usedImages.length > 0) {
    console.log('✅ IMÁGENES UTILIZADAS:');
    console.log('-'.repeat(50));
    
    // Mostrar las 10 imágenes más grandes utilizadas
    const sortedUsed = usedImages.sort((a, b) => b.size - a.size).slice(0, 10);
    
    for (const image of sortedUsed) {
      console.log(`✅ ${image.relativePath} (${formatFileSize(image.size)}) - ${image.references.length} referencias`);
    }
    
    if (usedImages.length > 10) {
      console.log(`... y ${usedImages.length - 10} imágenes más`);
    }
  }
  
  console.log('\n🎯 PRÓXIMOS PASOS:');
  console.log('-'.repeat(50));
  console.log('1. Ejecutar: npm run optimize:images');
  console.log('2. Revisar imágenes no utilizadas');
  console.log('3. Ejecutar: npm run analyze:bundle');
  console.log('4. Probar la aplicación en modo producción');
}

// Función para generar script de limpieza
function generateCleanupScript(unusedImages) {
  return `#!/usr/bin/env node

const fs = require('fs');
const path = require('path');

// Imágenes no utilizadas identificadas
const unusedImages = ${JSON.stringify(unusedImages.map(img => img.relativePath), null, 2)};

// Directorio de backup
const BACKUP_DIR = path.join(__dirname, '../backup-unused-images');

console.log('🧹 Iniciando limpieza de imágenes no utilizadas...\\n');

// Crear directorio de backup
if (!fs.existsSync(BACKUP_DIR)) {
  fs.mkdirSync(BACKUP_DIR, { recursive: true });
}

let movedCount = 0;
let errorCount = 0;

for (const imagePath of unusedImages) {
  try {
    const sourcePath = path.join(__dirname, '..', 'public', imagePath);
    const backupPath = path.join(BACKUP_DIR, imagePath);
    
    // Crear directorio de destino si no existe
    const backupDir = path.dirname(backupPath);
    if (!fs.existsSync(backupDir)) {
      fs.mkdirSync(backupDir, { recursive: true });
    }
    
    // Mover archivo
    fs.renameSync(sourcePath, backupPath);
    console.log(\`✅ Movido: \${imagePath}\`);
    movedCount++;
  } catch (error) {
    console.error(\`❌ Error moviendo \${imagePath}: \${error.message}\`);
    errorCount++;
  }
}

console.log(\`\\n📊 RESUMEN DE LIMPIEZA:\`);
console.log(\`✅ Archivos movidos: \${movedCount}\`);
console.log(\`❌ Errores: \${errorCount}\`);
console.log(\`📁 Backup creado en: \${BACKUP_DIR}\`);

if (movedCount > 0) {
  console.log('\\n⚠️  IMPORTANTE:');
  console.log('1. Probar la aplicación para asegurar que todo funciona');
  console.log('2. Si hay problemas, restaurar desde el backup');
  console.log('3. Una vez confirmado, eliminar el directorio de backup');
}
`;
}

// Ejecutar si se llama directamente
if (require.main === module) {
  analyzeUnusedImages();
}

module.exports = { analyzeUnusedImages, getAllImagesInPublic, findImageReferences };
