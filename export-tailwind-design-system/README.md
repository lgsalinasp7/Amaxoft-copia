# Sistema de Diseño AMAXOFT - Exportación Tailwind CSS v4

Este paquete contiene todos los archivos necesarios para exportar el sistema de diseño de Tailwind CSS de la aplicación AMAXOFT a otra aplicación.

## 📦 Contenido del Paquete

- `globals.css` - Archivo CSS principal con todas las variables y utilidades
- `postcss.config.mjs` - Configuración de PostCSS para Tailwind v4
- `components.json` - Configuración para Shadcn/UI (opcional)
- `utils.ts` - Función utilitaria `cn()` para combinar clases
- `fonts-example.tsx` - Ejemplo de configuración de fuentes
- `package.json.dependencies` - Dependencias necesarias

## 🚀 Instalación Rápida

### 1. Instalar Dependencias

```bash
npm install tailwind-merge clsx
npm install -D @tailwindcss/postcss tailwindcss tw-animate-css
```

### 2. Copiar Archivos

```bash
# Copiar globals.css a tu proyecto
cp globals.css src/app/globals.css  # Para Next.js
# o
cp globals.css src/styles/globals.css  # Para otros frameworks

# Copiar postcss.config.mjs
cp postcss.config.mjs ./

# Copiar utils.ts
cp utils.ts src/lib/utils.ts  # Ajusta la ruta según tu estructura
```

### 3. Importar CSS en tu Layout

```typescript
// app/layout.tsx (Next.js)
import "./globals.css";

// o en tu archivo principal
import "./globals.css";
```

### 4. Configurar Fuentes (Opcional)

Ver `fonts-example.tsx` para ejemplos de configuración.

## 📚 Documentación Completa

Para la documentación detallada, colores, gradientes, y guías de uso, consulta:
- `../SISTEMA_DISENO_TAILWIND_EXPORT.md` - Documentación completa del sistema

## 🎨 Características Principales

✅ Colores corporativos AMAXOFT (Azul #166099, Rojo #cc131c)
✅ Sistema de modo oscuro completo
✅ Gradientes corporativos personalizados
✅ Utilidades de fondo minimalistas
✅ Compatible con Shadcn/UI
✅ Radio de bordes personalizado
✅ Paleta de colores para gráficos
✅ Fuentes Geist integradas

## 🔧 Personalización

Todos los colores y estilos están definidos como variables CSS en `globals.css`, lo que facilita la personalización sin modificar múltiples archivos.

## 📝 Notas

- Este sistema usa **Tailwind CSS v4** con la nueva sintaxis `@theme`
- Requiere **PostCSS** configurado correctamente
- Compatible con **Shadcn/UI** usando el estilo "new-york"
- Funciona con cualquier framework (Next.js, React, Vue, etc.)

## 🆘 Soporte

Si tienes problemas con la implementación:
1. Verifica que todas las dependencias estén instaladas
2. Asegúrate de que PostCSS esté configurado correctamente
3. Revisa que el archivo `globals.css` esté importado en tu layout principal
4. Consulta la documentación completa en `SISTEMA_DISENO_TAILWIND_EXPORT.md`

---

**Versión**: 1.0.0  
**Basado en**: AMAXOFT Admin v0.1.0










