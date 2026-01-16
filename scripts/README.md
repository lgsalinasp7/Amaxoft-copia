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
import Image from "next/image";

// Usar WebP optimizado con fallback
<picture>
  <source srcSet="/optimized/producto_sm.webp" type="image/webp" />
  <Image src="/optimized/producto_sm.jpg" alt="Producto" width={384} height={216} />
</picture>;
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

---

## 🗃️ Database Seed - Flujo Completo

El seed de la base de datos incluye datos esenciales para el funcionamiento del sistema.

### Comando principal

```bash
npm run db:seed
```

Este comando ejecuta `prisma/seed.ts` que incluye:

1. **Ubicaciones** (países, departamentos, ciudades) - Requerido para el modal de completar perfil
2. **CIIU** (Clasificación Industrial Internacional Uniforme) - Área de desarrollo empresarial
3. **Obligaciones Tributarias** (Responsabilidades, Calidades y Atributos)
4. **Usuarios de prueba** (visitante, usuario, asesor, admin)
5. **Membresías** (Básica, Pro, Plus)
6. **Planes de contrato** (3, 6, 12, 24 meses)

### Seeds individuales

Si necesitas ejecutar solo una parte del seed:

```bash
# Solo ubicaciones (países, estados, ciudades)
npm run db:seed:locations

# Solo códigos CIIU (clasificación industrial)
npm run db:seed:ciiu

# Solo obligaciones tributarias
npm run db:seed:tax-obligations
```

### Verificación post-seed

Después de ejecutar el seed, verifica que los datos se cargaron correctamente:

```bash
# Verificar en Prisma Studio
npm run db:studio
```

O consulta la API de ubicaciones:

```bash
# En tu navegador o con curl
curl http://localhost:3000/api/locations/countries
```

Deberías ver una respuesta con `success: true` y un array de países.

### Problemas comunes

#### Modal de completar perfil no carga países/ciudades

**Síntoma**: Los selects de ubicación aparecen vacíos o muestran "Datos de ubicación no disponibles".

**Causa**: La tabla de países está vacía (falta seed).

**Solución**:

```bash
npm run db:seed
# o específicamente:
npm run db:seed:locations
```

#### Campo "Área de Desarrollo Empresarial" vacío

**Síntoma**: El dropdown de secciones CIIU no muestra opciones.

**Causa**: Las tablas `ciiu_sections` y `ciiu_codes` están vacías.

**Solución**:

```bash
npm run db:seed
# o específicamente:
npm run db:seed:ciiu
```

#### Campo "Responsabilidades, Calidades y Atributos" vacío

**Síntoma**: El selector de obligaciones tributarias no muestra opciones.

**Causa**: La tabla `tax_obligations` está vacía.

**Solución**:

```bash
npm run db:seed
# o específicamente:
npm run db:seed:tax-obligations
```

#### Error "No se encontró archivo de ubicaciones"

**Causa**: El archivo `src/data/locations/locations-data.json` no existe.

**Solución**: Verificar que el archivo existe en el repositorio. Si falta, puede ser un problema de git.

### Archivos de datos

| Archivo                                              | Contenido                        |
| ---------------------------------------------------- | -------------------------------- |
| `src/data/locations/locations-data.json`             | Países, departamentos y ciudades |
| `src/data/ciiu/ciiu-data.json`                       | Secciones y códigos CIIU         |
| `src/data/tax-obligations/tax-obligations-data.json` | Obligaciones tributarias         |

### Orden de ejecución

El seed principal ejecuta los datos en este orden:

1. **Ubicaciones** (requerido para perfiles)
2. **CIIU** (requerido para formulario de perfil)
3. **Obligaciones Tributarias** (requerido para formulario de perfil)
4. Usuarios de prueba
5. Membresías
6. Planes de contrato

### Resumen al finalizar

El seed muestra un resumen al finalizar:

```
📊 Resumen del seed:
   Ubicaciones: X países, Y estados, Z ciudades
   CIIU: X secciones, Y códigos
   Obligaciones tributarias: Z
   Usuarios: N
   Membresías: M
   Planes de contrato: P

🎉 Seed completado exitosamente!
```

Si algún campo muestra 0, verifica que el archivo JSON correspondiente existe y el seed se ejecutó sin errores.
