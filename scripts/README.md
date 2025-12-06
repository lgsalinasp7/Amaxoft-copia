# 📜 Scripts de Utilidades - Amaxoft Admin

Este directorio contiene scripts de utilidad para optimización y mantenimiento del proyecto.

## 🖼️ optimize-images.js

Script para optimizar imágenes del proyecto, generando versiones WebP y múltiples tamaños.

### Instalación de dependencias

```bash
npm install -D sharp
```

### Uso

1. **Coloca tus imágenes originales** en `public/images/`
2. **Ejecuta el script:**
   ```bash
   node scripts/optimize-images.js
   ```
3. **Las imágenes optimizadas** se generarán en `public/optimized/`

### Configuración

El script genera automáticamente:
- **3 tamaños**: Small (384px), Medium (768px), Large (1200px)
- **2 formatos**: WebP (moderno) + JPG (fallback)
- **Calidad**: 85% (balance entre tamaño y calidad)

### Ejemplo de salida

```
📁 Procesando 3 imagen(es)...

  📐 Dimensiones originales: 1920x1080
  ✓ Optimizado: producto1.jpg
    Original: 2.5 MB
    Optimizado: 350 KB (6 archivos)
    Ahorro: 2.15 MB (86%)

═══════════════════════════════════════════════
📊 RESUMEN
═══════════════════════════════════════════════
  Imágenes procesadas: 3
  Archivos creados: 18
  Tamaño original: 7.2 MB
  Tamaño optimizado: 980 KB
  Ahorro total: 6.22 MB (86.4%)
═══════════════════════════════════════════════
```

### Uso en componentes

```tsx
import Image from 'next/image';

// Usar WebP optimizado con fallback
<picture>
  <source
    srcSet="/optimized/producto_sm.webp"
    type="image/webp"
  />
  <Image
    src="/optimized/producto_sm.jpg"
    alt="Producto"
    width={384}
    height={216}
  />
</picture>
```

### Archivos generados

Para cada imagen original `producto.jpg`, se generan:

```
optimized/
├── producto_sm.webp   (384px)
├── producto_sm.jpg    (384px)
├── producto_md.webp   (768px)
├── producto_md.jpg    (768px)
├── producto_lg.webp   (1200px)
└── producto_lg.jpg    (1200px)
```

## 🔍 Verificación

El script incluye validaciones automáticas:
- ✅ Verifica instalación de sharp
- ✅ Verifica existencia de directorio de entrada
- ✅ Valida formatos de imagen (JPG, PNG, WebP)
- ✅ Maneja errores de forma robusta
- ✅ Muestra progreso detallado

## 📝 Notas

- El script NO modifica las imágenes originales
- Solo procesa imágenes más grandes que el tamaño destino
- Mantiene aspect ratio original
- Genera archivos con nombres descriptivos

## 🆘 Troubleshooting

### Error: "sharp no está instalado"
```bash
npm install -D sharp
```

### Error: "No existe el directorio"
```bash
mkdir public/images
# Luego coloca tus imágenes allí
```

### Error: "No se encontraron imágenes"
Asegúrate de tener archivos `.jpg`, `.jpeg` o `.png` en `public/images/`
