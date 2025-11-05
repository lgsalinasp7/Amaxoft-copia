const fs = require('fs');
const path = require('path');

// Directorios
const PUBLIC_DIR = path.join(__dirname, '../public');
const OPTIMIZED_DIR = path.join(__dirname, '../public/optimized');
const SRC_DIR = path.join(__dirname, '../src');
const BACKUP_DIR = path.join(__dirname, '../backup-original-images');

// Mapeo de imágenes originales a optimizadas
const IMAGE_MAPPING = {
  // Productos principales
  'adminProduct.png': 'adminProduct_md.webp',
  'contproduct.png': 'contproduct_md.webp',
  'almacenProduct.png': 'almacenProduct_md.webp',
  'restProduct.png': 'restProduct_md.webp',
  'ComanderoProduct.png': 'ComanderoProduct_md.webp',
  'hostalProduct.png': 'hostalProduct_md.webp',
  
  // Publicidad
  'publicidad1.jpg': 'publicidad1_md.webp',
  'publicidad2.jpg': 'publicidad2_md.webp',
  
  // Logos e iconos
  'AmaLogo.png': 'AmaLogo_sm.webp',
  'amasoftLogoRec.png': 'amasoftLogoRec_sm.webp',
  'CirculoAmaxoft.png': 'CirculoAmaxoft_sm.webp',
  
  // Iconos pequeños
  'check.png': 'check_sm.webp',
  'checkA.png': 'checkA_sm.webp',
  'diamond.png': 'diamond_sm.webp',
  'diamondPlus.png': 'diamondPlus_sm.webp',
  'estrella.png': 'estrella_sm.webp',
  'plus.png': 'plus_sm.webp',
  'start.png': 'start_sm.webp',
  'windows.png': 'windows_sm.webp',
  'windows12.png': 'windows12_sm.webp',
  'clipper.png': 'clipper_sm.webp',
  'clipperL.png': 'clipperL_sm.webp',
  'msdos.png': 'msdos_sm.webp',
  'msdosSF.png': 'msdosSF_sm.webp',
  'posterPDF.png': 'posterPDF_sm.webp',
  
  // Imágenes de productos ADM
  'ADM02.jpg': 'ADM02_md.webp',
  'ADM03.jpg': 'ADM03_md.webp',
  'ADM04.jpg': 'ADM04_md.webp',
  'AMD05.jpg': 'AMD05_md.webp',
  
  // Imágenes de almacén
  'ALMACEN1.jpg': 'ALMACEN1_md.webp',
  'ALMACEN2.jpg': 'ALMACEN2_md.webp',
  'ALMACEN3.jpg': 'ALMACEN3_md.webp',
  'ALMACEN4.jpg': 'ALMACEN4_md.webp',
  
  // Imágenes de bar-restaurante
  'BAR-REST1.jpg': 'BAR-REST1_md.webp',
  'BAR-REST2.jpg': 'BAR-REST2_md.webp',
  'BAR-REST3.jpg': 'BAR-REST3_md.webp',
  'BAR-REST4.jpg': 'BAR-REST4_md.webp',
  'BAR-REST5.jpg': 'BAR-REST5_md.webp',
  
  // Imágenes de comandero
  'COMANDERO1.jpg': 'COMANDERO1_md.webp',
  'COMANDERO2.jpg': 'COMANDERO2_md.webp',
  'COMANDERO3.jpg': 'COMANDERO3_md.webp',
  'COMANDERO4.jpg': 'COMANDERO4_md.webp',
  'COMANDERO5.jpg': 'COMANDERO5_md.webp',
  
  // Imágenes de hostal
  'POSHOSTAL1.jpg': 'POSHOSTAL1_md.webp',
  'POSHOSTAL2.jpg': 'POSHOSTAL2_md.webp',
  'POSHOSTAL3.jpg': 'POSHOSTAL3_md.webp',
  
  // Imágenes contables
  'CONTA1.jpg': 'CONTA1_md.webp',
  'CONTA2.jpg': 'CONTA2_md.webp',
  'CONTA3.jpg': 'CONTA3_md.webp',
  'CONTA4.jpg': 'CONTA4_md.webp',
  'CONTA5.jpg': 'CONTA5_md.webp'
};

// Función para buscar y reemplazar referencias en archivos
function updateImageReferences() {
  console.log('🔄 Actualizando referencias de imágenes...\n');
  
  let filesUpdated = 0;
  let referencesUpdated = 0;
  
  function processFile(filePath) {
    try {
      let content = fs.readFileSync(filePath, 'utf8');
      let hasChanges = false;
      
      // Reemplazar cada imagen original por su versión optimizada
      for (const [original, optimized] of Object.entries(IMAGE_MAPPING)) {
        const patterns = [
          new RegExp(`(['"])${original}\\1`, 'g'),
          new RegExp(`src\\s*[:=]\\s*(['"])${original}\\1`, 'g'),
          new RegExp(`backgroundImage\\s*[:=]\\s*(['"])${original}\\1`, 'g'),
          new RegExp(`url\\((['"])?${original}\\1?\\)`, 'g'),
        ];
        
        for (const pattern of patterns) {
          const matches = content.match(pattern);
          if (matches) {
            content = content.replace(pattern, (match) => {
              return match.replace(original, `/optimized/${optimized}`);
            });
            hasChanges = true;
            referencesUpdated += matches.length;
          }
        }
      }
      
      if (hasChanges) {
        fs.writeFileSync(filePath, content, 'utf8');
        filesUpdated++;
        console.log(`✅ Actualizado: ${path.relative(SRC_DIR, filePath)}`);
      }
    } catch (error) {
      console.error(`❌ Error procesando ${filePath}:`, error.message);
    }
  }
  
  // Procesar todos los archivos en src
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
          processFile(fullPath);
        }
      }
    }
  }
  
  scanDirectory(SRC_DIR);
  
  console.log(`\n📊 RESUMEN DE ACTUALIZACIÓN:`);
  console.log(`✅ Archivos actualizados: ${filesUpdated}`);
  console.log(`🔄 Referencias cambiadas: ${referencesUpdated}`);
}

// Función para crear backup de imágenes originales
function createBackup() {
  console.log('💾 Creando backup de imágenes originales...\n');
  
  if (!fs.existsSync(BACKUP_DIR)) {
    fs.mkdirSync(BACKUP_DIR, { recursive: true });
  }
  
  let backedUp = 0;
  
  for (const originalImage of Object.keys(IMAGE_MAPPING)) {
    const sourcePath = path.join(PUBLIC_DIR, originalImage);
    const backupPath = path.join(BACKUP_DIR, originalImage);
    
    if (fs.existsSync(sourcePath)) {
      try {
        fs.copyFileSync(sourcePath, backupPath);
        backedUp++;
        console.log(`💾 Backup: ${originalImage}`);
      } catch (error) {
        console.error(`❌ Error creando backup de ${originalImage}:`, error.message);
      }
    }
  }
  
  console.log(`\n📦 Backup completado: ${backedUp} archivos`);
}

// Función para eliminar imágenes originales duplicadas
function removeOriginalImages() {
  console.log('🗑️  Eliminando imágenes originales duplicadas...\n');
  
  let removed = 0;
  let errors = 0;
  
  for (const originalImage of Object.keys(IMAGE_MAPPING)) {
    const sourcePath = path.join(PUBLIC_DIR, originalImage);
    
    if (fs.existsSync(sourcePath)) {
      try {
        fs.unlinkSync(sourcePath);
        removed++;
        console.log(`🗑️  Eliminado: ${originalImage}`);
      } catch (error) {
        console.error(`❌ Error eliminando ${originalImage}:`, error.message);
        errors++;
      }
    }
  }
  
  console.log(`\n📊 RESUMEN DE ELIMINACIÓN:`);
  console.log(`🗑️  Archivos eliminados: ${removed}`);
  console.log(`❌ Errores: ${errors}`);
}

// Función para verificar que las imágenes optimizadas existen
function verifyOptimizedImages() {
  console.log('🔍 Verificando imágenes optimizadas...\n');
  
  let missing = 0;
  let found = 0;
  
  for (const [original, optimized] of Object.entries(IMAGE_MAPPING)) {
    const optimizedPath = path.join(OPTIMIZED_DIR, optimized);
    
    if (fs.existsSync(optimizedPath)) {
      found++;
      console.log(`✅ Encontrada: ${optimized}`);
    } else {
      missing++;
      console.log(`❌ Faltante: ${optimized}`);
    }
  }
  
  console.log(`\n📊 VERIFICACIÓN:`);
  console.log(`✅ Imágenes encontradas: ${found}`);
  console.log(`❌ Imágenes faltantes: ${missing}`);
  
  return missing === 0;
}

// Función principal
function migrateToOptimizedImages() {
  console.log('🚀 Iniciando migración a imágenes optimizadas...\n');
  
  // 1. Verificar que las imágenes optimizadas existen
  console.log('1️⃣ Verificando imágenes optimizadas...');
  const allOptimizedExist = verifyOptimizedImages();
  
  if (!allOptimizedExist) {
    console.log('\n❌ Algunas imágenes optimizadas no existen. Ejecuta primero: npm run optimize:images');
    return;
  }
  
  // 2. Crear backup
  console.log('\n2️⃣ Creando backup...');
  createBackup();
  
  // 3. Actualizar referencias
  console.log('\n3️⃣ Actualizando referencias...');
  updateImageReferences();
  
  // 4. Eliminar imágenes originales
  console.log('\n4️⃣ Eliminando imágenes duplicadas...');
  removeOriginalImages();
  
  console.log('\n🎉 ¡Migración completada!');
  console.log('\n📋 PRÓXIMOS PASOS:');
  console.log('1. Probar la aplicación: npm run dev');
  console.log('2. Verificar que todas las imágenes se cargan correctamente');
  console.log('3. Si hay problemas, restaurar desde backup');
  console.log('4. Una vez confirmado, eliminar el directorio de backup');
}

// Ejecutar si se llama directamente
if (require.main === module) {
  migrateToOptimizedImages();
}

module.exports = { migrateToOptimizedImages, IMAGE_MAPPING };
