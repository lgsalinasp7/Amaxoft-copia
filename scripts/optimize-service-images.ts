import sharp from "sharp";
import { existsSync, mkdirSync } from "fs";
import { join } from "path";

// Configuración de tamaños
const sizes = {
  sm: 384,
  md: 768,
  lg: 1200,
  xl: 1920,
};

// Configuración de formatos y calidad
const formats = [
  { ext: "webp", quality: 85 },
  { ext: "avif", quality: 85 },
  { ext: "jpg", quality: 90 },
];

// Mapeo de imágenes a procesar
const imagesToProcess = [
  {
    source: "public/soportes/soportes (1).jpg",
    baseName: "soportes1",
  },
  {
    source: "public/soportes/soportes (2).jpg",
    baseName: "soportes2",
  },
  {
    source: "public/soportes/soportes (3).jpg",
    baseName: "soportes3",
  },
  {
    source: "public/soportes/soportes (4).jpg",
    baseName: "soportes4",
  },
  {
    source: "public/profesionales/profesionales (1).jpg",
    baseName: "profesionales1",
  },
  {
    source: "public/profesionales/profesionales (2).jpg",
    baseName: "profesionales2",
  },
  {
    source: "public/profesionales/profesionales (3).jpg",
    baseName: "profesionales3",
  },
  {
    source: "public/profesionales/profesionales (4).jpg",
    baseName: "profesionales4",
  },
  {
    source: "public/entrenamientos/entrenamiento (1).jpg",
    baseName: "entrenamiento1",
  },
  {
    source: "public/entrenamientos/entrenamiento (2).jpg",
    baseName: "entrenamiento2",
  },
  {
    source: "public/entrenamientos/entrenamiento (3).jpg",
    baseName: "entrenamiento3",
  },
  {
    source: "public/entrenamientos/entrenamiento (4).jpg",
    baseName: "entrenamiento4",
  },
];

async function optimizeImage(
  sourcePath: string,
  baseName: string,
  size: keyof typeof sizes,
  format: typeof formats[number]
): Promise<void> {
  const outputPath = join(
    "public",
    "optimized",
    `${baseName}_${size}.${format.ext}`
  );

  try {
    const width = sizes[size];
    const image = sharp(sourcePath);
    const metadata = await image.metadata();

    // Calcular altura manteniendo proporción
    const aspectRatio = (metadata.height || 1) / (metadata.width || 1);
    const height = Math.round(width * aspectRatio);

    let processedImage = image.resize(width, height, {
      fit: "inside",
      withoutEnlargement: true,
    });

    // Aplicar formato y calidad
    if (format.ext === "webp") {
      processedImage = processedImage.webp({ quality: format.quality });
    } else if (format.ext === "avif") {
      processedImage = processedImage.avif({ quality: format.quality });
    } else if (format.ext === "jpg") {
      processedImage = processedImage.jpeg({ quality: format.quality });
    }

    await processedImage.toFile(outputPath);
    console.log(`✓ Generado: ${outputPath}`);
  } catch (error) {
    console.error(`✗ Error procesando ${outputPath}:`, error);
    throw error;
  }
}

async function main() {
  console.log("🚀 Iniciando optimización de imágenes de servicios...\n");

  // Asegurar que la carpeta optimized existe
  const optimizedDir = join("public", "optimized");
  if (!existsSync(optimizedDir)) {
    mkdirSync(optimizedDir, { recursive: true });
  }

  // Procesar cada imagen
  for (const imageConfig of imagesToProcess) {
    const { source, baseName } = imageConfig;

    if (!existsSync(source)) {
      console.warn(`⚠️  Archivo no encontrado: ${source}`);
      continue;
    }

    console.log(`\n📸 Procesando: ${source} → ${baseName}`);

    // Procesar cada tamaño y formato
    for (const size of Object.keys(sizes) as Array<keyof typeof sizes>) {
      for (const format of formats) {
        await optimizeImage(source, baseName, size, format);
      }
    }
  }

  console.log("\n✅ Optimización completada!");
}

main().catch((error) => {
  console.error("❌ Error fatal:", error);
  process.exit(1);
});

