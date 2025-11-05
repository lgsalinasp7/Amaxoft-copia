# Sistema de Diseño AMAXOFT - Exportación Tailwind CSS v4

Este documento contiene todo el sistema de diseño de Tailwind CSS utilizado en la aplicación AMAXOFT, listo para ser exportado a otra aplicación.

## 📋 Índice

1. [Instalación](#instalación)
2. [Archivos de Configuración](#archivos-de-configuración)
3. [Variables de Color](#variables-de-color)
4. [Tipografía](#tipografía)
5. [Gradientes](#gradientes)
6. [Utilidades Personalizadas](#utilidades-personalizadas)

---

## 🚀 Instalación

### Dependencias Necesarias

```json
{
  "dependencies": {
    "tailwind-merge": "^3.3.1",
    "clsx": "^2.1.1"
  },
  "devDependencies": {
    "@tailwindcss/postcss": "^4",
    "tailwindcss": "^4",
    "tw-animate-css": "^1.3.7"
  }
}
```

### Instalar con npm

```bash
npm install tailwind-merge clsx
npm install -D @tailwindcss/postcss tailwindcss tw-animate-css
```

---

## 📁 Archivos de Configuración

### 1. `postcss.config.mjs`

```javascript
const config = {
  plugins: ["@tailwindcss/postcss"],
};

export default config;
```

### 2. `globals.css` (Archivo principal)

Este archivo contiene todas las variables CSS personalizadas y el sistema de diseño completo. Ver sección [Archivo CSS Completo](#archivo-css-completo).

### 3. `components.json` (Para Shadcn/UI)

```json
{
  "$schema": "https://ui.shadcn.com/schema.json",
  "style": "new-york",
  "rsc": true,
  "tsx": true,
  "tailwind": {
    "config": "",
    "css": "src/app/globals.css",
    "baseColor": "neutral",
    "cssVariables": true,
    "prefix": ""
  },
  "aliases": {
    "components": "@/components",
    "utils": "@/lib/utils",
    "ui": "@/components/ui",
    "lib": "@/lib",
    "hooks": "@/hooks"
  },
  "iconLibrary": "lucide"
}
```

### 4. `lib/utils.ts` (Utilidad para clases)

```typescript
import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}
```

---

## 🎨 Archivo CSS Completo

### `globals.css`

```css
@import "tailwindcss";
@import "tw-animate-css";

@custom-variant dark (&:is(.dark *));

@theme inline {
  --color-background: var(--background);
  --color-foreground: var(--foreground);
  --font-sans: var(--font-geist-sans);
  --font-mono: var(--font-geist-mono);
  --color-sidebar-ring: var(--sidebar-ring);
  --color-sidebar-border: var(--sidebar-border);
  --color-sidebar-accent-foreground: var(--sidebar-accent-foreground);
  --color-sidebar-accent: var(--sidebar-accent);
  --color-sidebar-primary-foreground: var(--sidebar-primary-foreground);
  --color-sidebar-primary: var(--sidebar-primary);
  --color-sidebar-foreground: var(--sidebar-foreground);
  --color-sidebar: var(--sidebar);
  --color-chart-5: var(--chart-5);
  --color-chart-4: var(--chart-4);
  --color-chart-3: var(--chart-3);
  --color-chart-2: var(--chart-2);
  --color-chart-1: var(--chart-1);
  --color-ring: var(--ring);
  --color-input: var(--input);
  --color-border: var(--border);
  --color-destructive: var(--destructive);
  --color-accent-foreground: var(--accent-foreground);
  --color-accent: var(--accent);
  --color-muted-foreground: var(--muted-foreground);
  --color-muted: var(--muted);
  --color-secondary-foreground: var(--secondary-foreground);
  --color-secondary: var(--secondary);
  --color-primary-foreground: var(--primary-foreground);
  --color-primary: var(--primary);
  --color-popover-foreground: var(--popover-foreground);
  --color-popover: var(--popover);
  --color-card-foreground: var(--card-foreground);
  --color-card: var(--card);
  --radius-sm: calc(var(--radius) - 4px);
  --radius-md: calc(var(--radius) - 2px);
  --radius-lg: var(--radius);
  --radius-xl: calc(var(--radius) + 4px);
}

:root {
  --radius: 0.625rem;

  /* AMAXOFT Corporate Colors */
  --amaxoft-blue: #166099;
  --amaxoft-red: #cc131c;
  --amaxoft-blue-light: #3698d0;
  --amaxoft-red-dark: #7c1424;
  --amaxoft-gray: #6b7280;
  --amaxoft-gray-light: #f3f4f6;
  --amaxoft-gray-dark: #374151;

  /* AMAXOFT Gradients */
  --amaxoft-gradient-primary: linear-gradient(135deg, #166099 0%, #3698d0 100%);
  --amaxoft-gradient-secondary: linear-gradient(135deg, #cc131c 0%, #7c1424 100%);
  --amaxoft-gradient-hero: linear-gradient(135deg, #166099 0%, #3698d0 50%, #cc131c 100%);

  /* Base Colors */
  --background: oklch(1 0 0);
  --foreground: oklch(0.145 0 0);
  --card: oklch(1 0 0);
  --card-foreground: oklch(0.145 0 0);
  --popover: oklch(1 0 0);
  --popover-foreground: oklch(0.145 0 0);

  /* Primary Colors - AMAXOFT Blue */
  --primary: #166099;
  --primary-foreground: oklch(0.985 0 0);

  /* Secondary Colors - AMAXOFT Red */
  --secondary: #cc131c;
  --secondary-foreground: oklch(0.985 0 0);

  /* Muted Colors */
  --muted: oklch(0.97 0 0);
  --muted-foreground: oklch(0.556 0 0);

  /* Accent Colors */
  --accent: #3698d0;
  --accent-foreground: oklch(0.985 0 0);

  /* Destructive - AMAXOFT Red */
  --destructive: #cc131c;
  --destructive-foreground: oklch(0.985 0 0);

  /* Borders and Inputs */
  --border: oklch(0.922 0 0);
  --input: oklch(0.922 0 0);
  --ring: #166099;

  /* Charts - AMAXOFT Color Palette */
  --chart-1: #166099;
  --chart-2: #cc131c;
  --chart-3: #3698d0;
  --chart-4: #7c1424;
  --chart-5: #6b7280;

  /* Sidebar */
  --sidebar: oklch(0.985 0 0);
  --sidebar-foreground: oklch(0.145 0 0);
  --sidebar-primary: #166099;
  --sidebar-primary-foreground: oklch(0.985 0 0);
  --sidebar-accent: oklch(0.97 0 0);
  --sidebar-accent-foreground: oklch(0.205 0 0);
  --sidebar-border: oklch(0.922 0 0);
  --sidebar-ring: #166099;
}

.dark {
  --background: oklch(0.145 0 0);
  --foreground: oklch(0.985 0 0);
  --card: oklch(0.205 0 0);
  --card-foreground: oklch(0.985 0 0);
  --popover: oklch(0.205 0 0);
  --popover-foreground: oklch(0.985 0 0);

  /* AMAXOFT Dark Mode Colors */
  --primary: #3698d0;
  --primary-foreground: oklch(0.985 0 0);
  --secondary: #7c1424;
  --secondary-foreground: oklch(0.985 0 0);
  --muted: oklch(0.269 0 0);
  --muted-foreground: oklch(0.708 0 0);
  --accent: #3698d0;
  --accent-foreground: oklch(0.985 0 0);
  --destructive: #cc131c;
  --destructive-foreground: oklch(0.985 0 0);
  --border: oklch(1 0 0 / 10%);
  --input: oklch(1 0 0 / 15%);
  --ring: #3698d0;

  /* AMAXOFT Dark Mode Charts */
  --chart-1: #3698d0;
  --chart-2: #cc131c;
  --chart-3: #166099;
  --chart-4: #7c1424;
  --chart-5: #6b7280;

  /* Sidebar Dark Mode */
  --sidebar: oklch(0.205 0 0);
  --sidebar-foreground: oklch(0.985 0 0);
  --sidebar-primary: #3698d0;
  --sidebar-primary-foreground: oklch(0.985 0 0);
  --sidebar-accent: oklch(0.269 0 0);
  --sidebar-accent-foreground: oklch(0.985 0 0);
  --sidebar-border: oklch(1 0 0 / 10%);
  --sidebar-ring: #3698d0;
}

@layer base {
  * {
    @apply border-border outline-ring/50;
  }
  body {
    @apply bg-background text-foreground;
  }
}

@layer utilities {
  /* AMAXOFT Corporate Utility Classes */
  .amaxoft-gradient-primary {
    background: var(--amaxoft-gradient-primary);
  }

  .amaxoft-gradient-secondary {
    background: var(--amaxoft-gradient-secondary);
  }

  .amaxoft-gradient-hero {
    background: var(--amaxoft-gradient-hero);
  }

  .text-amaxoft-blue {
    color: var(--amaxoft-blue);
  }

  .text-amaxoft-red {
    color: var(--amaxoft-red);
  }

  .text-amaxoft-blue-light {
    color: var(--amaxoft-blue-light);
  }

  .bg-amaxoft-blue {
    background-color: var(--amaxoft-blue);
  }

  .bg-amaxoft-red {
    background-color: var(--amaxoft-red);
  }

  .bg-amaxoft-blue-light {
    background-color: var(--amaxoft-blue-light);
  }

  .border-amaxoft-blue {
    border-color: var(--amaxoft-blue);
  }

  .border-amaxoft-red {
    border-color: var(--amaxoft-red);
  }

  /* AMAXOFT Clean Backgrounds - Basados en el diseño minimalista */
  .amaxoft-clean {
    background: linear-gradient(135deg, #ffffff 0%, #f8fafc 100%);
  }

  .amaxoft-subtle {
    background: linear-gradient(135deg, #ffffff 0%, #f1f5f9 50%, #e2e8f0 100%);
  }

  .amaxoft-minimal {
    background: linear-gradient(135deg, #ffffff 0%, #fafbfc 50%, #f1f5f9 100%);
  }

  .amaxoft-soft {
    background: linear-gradient(135deg, #ffffff 0%, #f8fafc 30%, #e2e8f0 100%);
  }

  .amaxoft-elegant {
    background: linear-gradient(135deg, #ffffff 0%, #fafbfc 40%, #f1f5f9 80%, #e2e8f0 100%);
  }

  .amaxoft-corporate-clean {
    background: linear-gradient(135deg, #ffffff 0%, #f8fafc 25%, #e2e8f0 75%, #cbd5e1 100%);
  }
}
```

---

## 🎨 Variables de Color

### Colores Corporativos AMAXOFT

| Variable CSS           | Valor     | Uso                         |
| ---------------------- | --------- | --------------------------- |
| `--amaxoft-blue`       | `#166099` | Color principal corporativo |
| `--amaxoft-red`        | `#cc131c` | Color secundario/accento    |
| `--amaxoft-blue-light` | `#3698d0` | Variante clara del azul     |
| `--amaxoft-red-dark`   | `#7c1424` | Variante oscura del rojo    |
| `--amaxoft-gray`       | `#6b7280` | Gris neutro                 |
| `--amaxoft-gray-light` | `#f3f4f6` | Gris claro                  |
| `--amaxoft-gray-dark`  | `#374151` | Gris oscuro                 |

### Colores del Sistema (Shadcn/UI)

#### Modo Claro

- `--primary`: `#166099` (AMAXOFT Blue)
- `--secondary`: `#cc131c` (AMAXOFT Red)
- `--accent`: `#3698d0` (AMAXOFT Blue Light)
- `--destructive`: `#cc131c` (AMAXOFT Red)
- `--background`: `oklch(1 0 0)` (Blanco)
- `--foreground`: `oklch(0.145 0 0)` (Casi negro)

#### Modo Oscuro

- `--primary`: `#3698d0` (AMAXOFT Blue Light)
- `--secondary`: `#7c1424` (AMAXOFT Red Dark)
- `--accent`: `#3698d0` (AMAXOFT Blue Light)
- `--destructive`: `#cc131c` (AMAXOFT Red)
- `--background`: `oklch(0.145 0 0)` (Casi negro)
- `--foreground`: `oklch(0.985 0 0)` (Casi blanco)

---

## 📝 Tipografía

### Configuración de Fuentes

El sistema usa las fuentes **Geist** de Google Fonts:

```typescript
// Para Next.js (app/layout.tsx)
import { Geist, Geist_Mono } from "next/font/google";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});
```

### Variables CSS

- `--font-sans`: Fuente principal (Geist Sans)
- `--font-mono`: Fuente monoespaciada (Geist Mono)

### Uso en Tailwind

```html
<div className="font-sans">Texto con fuente sans</div>
<div className="font-mono">Texto con fuente mono</div>
```

---

## 🌈 Gradientes

### Gradientes Corporativos

#### 1. Gradiente Primario

```css
.amaxoft-gradient-primary
```

- **Valor**: `linear-gradient(135deg, #166099 0%, #3698d0 100%)`
- **Uso**: Fondos principales, botones destacados

#### 2. Gradiente Secundario

```css
.amaxoft-gradient-secondary
```

- **Valor**: `linear-gradient(135deg, #cc131c 0%, #7c1424 100%)`
- **Uso**: Elementos de acción, estados de alerta

#### 3. Gradiente Hero

```css
.amaxoft-gradient-hero
```

- **Valor**: `linear-gradient(135deg, #166099 0%, #3698d0 50%, #cc131c 100%)`
- **Uso**: Secciones hero, banners principales

---

## 🎯 Utilidades Personalizadas

### Fondos Limpios/Minimalistas

Clases de utilidad para fondos con gradientes sutiles:

| Clase                      | Descripción                        |
| -------------------------- | ---------------------------------- |
| `.amaxoft-clean`           | Fondo limpio básico                |
| `.amaxoft-subtle`          | Fondo sutil con transición suave   |
| `.amaxoft-minimal`         | Fondo minimalista                  |
| `.amaxoft-soft`            | Fondo suave y delicado             |
| `.amaxoft-elegant`         | Fondo elegante con múltiples pasos |
| `.amaxoft-corporate-clean` | Fondo corporativo limpio           |

### Clases de Color

```html
<!-- Texto -->
<div className="text-amaxoft-blue">Texto azul</div>
<div className="text-amaxoft-red">Texto rojo</div>
<div className="text-amaxoft-blue-light">Texto azul claro</div>

<!-- Fondo -->
<div className="bg-amaxoft-blue">Fondo azul</div>
<div className="bg-amaxoft-red">Fondo rojo</div>
<div className="bg-amaxoft-blue-light">Fondo azul claro</div>

<!-- Bordes -->
<div className="border-amaxoft-blue">Borde azul</div>
<div className="border-amaxoft-red">Borde rojo</div>
```

---

## 📏 Sistema de Radio (Border Radius)

```css
--radius: 0.625rem; /* 10px base */
--radius-sm: calc(var(--radius) - 4px); /* 6px */
--radius-md: calc(var(--radius) - 2px); /* 8px */
--radius-lg: var(--radius); /* 10px */
--radius-xl: calc(var(--radius) + 4px); /* 14px */
```

### Uso

```html
<div className="rounded-lg">Border radius grande</div>
<div className="rounded-md">Border radius mediano</div>
<div className="rounded-sm">Border radius pequeño</div>
```

---

## 🎨 Paleta de Colores para Gráficos

El sistema incluye una paleta de 5 colores para gráficos:

| Variable    | Color Claro | Color Oscuro |
| ----------- | ----------- | ------------ |
| `--chart-1` | `#166099`   | `#3698d0`    |
| `--chart-2` | `#cc131c`   | `#cc131c`    |
| `--chart-3` | `#3698d0`   | `#166099`    |
| `--chart-4` | `#7c1424`   | `#7c1424`    |
| `--chart-5` | `#6b7280`   | `#6b7280`    |

---

## 🌙 Modo Oscuro

El sistema de diseño incluye soporte completo para modo oscuro usando la clase `.dark` en el elemento raíz.

### Activación del Modo Oscuro

```typescript
// Con next-themes (recomendado)
import { ThemeProvider } from "next-themes"

// En tu layout
<ThemeProvider attribute="class" defaultTheme="system">
  {children}
</ThemeProvider>
```

### Variables que Cambian en Modo Oscuro

- Todos los colores de fondo se oscurecen
- Los colores de texto se invierten
- Los colores primarios se ajustan para mejor contraste
- Los bordes y elementos de UI se adaptan

---

## 📦 Checklist de Implementación

Para implementar este sistema de diseño en otra aplicación:

- [ ] Instalar dependencias (`tailwindcss`, `@tailwindcss/postcss`, etc.)
- [ ] Crear archivo `postcss.config.mjs`
- [ ] Crear/copiar archivo `globals.css` con todo el contenido
- [ ] Crear archivo `lib/utils.ts` con función `cn()`
- [ ] Configurar fuentes (Geist o alternativas)
- [ ] Agregar `globals.css` al layout principal
- [ ] Configurar modo oscuro (opcional pero recomendado)
- [ ] Probar colores y gradientes
- [ ] Ajustar rutas según la estructura del proyecto

---

## 🔧 Personalización

### Cambiar Colores Corporativos

Modifica las variables en `:root` dentro de `globals.css`:

```css
:root {
  --amaxoft-blue: #TU_COLOR_AQUI;
  --amaxoft-red: #TU_COLOR_AQUI;
  /* ... */
}
```

### Agregar Nuevos Gradientes

Agrega nuevas variables y clases de utilidad:

```css
:root {
  --amaxoft-gradient-nuevo: linear-gradient(135deg, #color1 0%, #color2 100%);
}

@layer utilities {
  .amaxoft-gradient-nuevo {
    background: var(--amaxoft-gradient-nuevo);
  }
}
```

### Cambiar Fuentes

1. Importa nuevas fuentes en tu layout
2. Actualiza las variables CSS:

```css
@theme inline {
  --font-sans: var(--tu-variable-de-fuente);
}
```

---

## 📚 Referencias

- [Tailwind CSS v4 Docs](https://tailwindcss.com/docs)
- [Shadcn/UI Components](https://ui.shadcn.com)
- [Geist Fonts](https://vercel.com/font)
- [OKLCH Color Space](https://oklch.com)

---

## 💡 Notas Importantes

1. **Tailwind CSS v4**: Este sistema usa Tailwind v4 con la nueva sintaxis `@theme`. Asegúrate de usar la versión correcta.

2. **OKLCH**: Los colores base usan el espacio de color OKLCH para mejor consistencia perceptual.

3. **Compatibilidad**: Funciona perfectamente con Shadcn/UI usando el estilo "new-york".

4. **Responsive**: Todos los estilos son completamente responsivos y siguen las mejores prácticas de Tailwind.

5. **Dark Mode**: El modo oscuro está completamente integrado usando variables CSS.

---

**Versión del Sistema**: 1.0.0  
**Fecha de Exportación**: 2025  
**Última Actualización**: Basado en AMAXOFT Admin v0.1.0
