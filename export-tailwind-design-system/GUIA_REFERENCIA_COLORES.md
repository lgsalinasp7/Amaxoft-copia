# Guía de Referencia Rápida - Colores AMAXOFT

## 🎨 Paleta de Colores Corporativos

### Colores Principales

| Color                | Hex       | Variable CSS           | Clase Tailwind                                              | Uso                               |
| -------------------- | --------- | ---------------------- | ----------------------------------------------------------- | --------------------------------- |
| **Azul Corporativo** | `#166099` | `--amaxoft-blue`       | `bg-amaxoft-blue` `text-amaxoft-blue` `border-amaxoft-blue` | Color principal, botones, enlaces |
| **Rojo Corporativo** | `#cc131c` | `--amaxoft-red`        | `bg-amaxoft-red` `text-amaxoft-red` `border-amaxoft-red`    | Acciones, alertas, destacados     |
| **Azul Claro**       | `#3698d0` | `--amaxoft-blue-light` | `bg-amaxoft-blue-light` `text-amaxoft-blue-light`           | Variantes, hover states           |
| **Rojo Oscuro**      | `#7c1424` | `--amaxoft-red-dark`   | -                                                           | Modo oscuro, variantes            |

### Grises

| Color           | Hex       | Variable CSS           | Uso                      |
| --------------- | --------- | ---------------------- | ------------------------ |
| **Gris Neutro** | `#6b7280` | `--amaxoft-gray`       | Texto secundario, bordes |
| **Gris Claro**  | `#f3f4f6` | `--amaxoft-gray-light` | Fondos sutiles           |
| **Gris Oscuro** | `#374151` | `--amaxoft-gray-dark`  | Texto en fondos claros   |

---

## 🌈 Gradientes

### Clases de Utilidad

```html
<!-- Gradiente Primario (Azul) -->
<div class="amaxoft-gradient-primary">#166099 → #3698d0</div>

<!-- Gradiente Secundario (Rojo) -->
<div class="amaxoft-gradient-secondary">#cc131c → #7c1424</div>

<!-- Gradiente Hero (Completo) -->
<div class="amaxoft-gradient-hero">#166099 → #3698d0 → #cc131c</div>
```

### Fondos Limpios/Minimalistas

```html
<!-- Fondo limpio básico -->
<div class="amaxoft-clean"></div>

<!-- Fondo sutil -->
<div class="amaxoft-subtle"></div>

<!-- Fondo minimalista -->
<div class="amaxoft-minimal"></div>

<!-- Fondo suave -->
<div class="amaxoft-soft"></div>

<!-- Fondo elegante -->
<div class="amaxoft-elegant"></div>

<!-- Fondo corporativo limpio -->
<div class="amaxoft-corporate-clean"></div>
```

---

## 🎯 Sistema de Colores (Shadcn/UI)

### Modo Claro

| Propósito       | Variable        | Valor      | Clase Tailwind                      |
| --------------- | --------------- | ---------- | ----------------------------------- |
| **Primario**    | `--primary`     | `#166099`  | `bg-primary` `text-primary`         |
| **Secundario**  | `--secondary`   | `#cc131c`  | `bg-secondary` `text-secondary`     |
| **Acento**      | `--accent`      | `#3698d0`  | `bg-accent` `text-accent`           |
| **Destructivo** | `--destructive` | `#cc131c`  | `bg-destructive` `text-destructive` |
| **Fondo**       | `--background`  | Blanco     | `bg-background`                     |
| **Texto**       | `--foreground`  | Casi negro | `text-foreground`                   |

### Modo Oscuro

| Propósito       | Variable        | Valor       | Clase Tailwind                      |
| --------------- | --------------- | ----------- | ----------------------------------- |
| **Primario**    | `--primary`     | `#3698d0`   | `bg-primary` `text-primary`         |
| **Secundario**  | `--secondary`   | `#7c1424`   | `bg-secondary` `text-secondary`     |
| **Acento**      | `--accent`      | `#3698d0`   | `bg-accent` `text-accent`           |
| **Destructivo** | `--destructive` | `#cc131c`   | `bg-destructive` `text-destructive` |
| **Fondo**       | `--background`  | Casi negro  | `bg-background`                     |
| **Texto**       | `--foreground`  | Casi blanco | `text-foreground`                   |

---

## 📊 Paleta para Gráficos

### Modo Claro

| Color   | Hex       | Variable    | Uso                    |
| ------- | --------- | ----------- | ---------------------- |
| Chart 1 | `#166099` | `--chart-1` | Primera serie de datos |
| Chart 2 | `#cc131c` | `--chart-2` | Segunda serie de datos |
| Chart 3 | `#3698d0` | `--chart-3` | Tercera serie de datos |
| Chart 4 | `#7c1424` | `--chart-4` | Cuarta serie de datos  |
| Chart 5 | `#6b7280` | `--chart-5` | Quinta serie de datos  |

### Modo Oscuro

| Color   | Hex       | Variable    | Uso                    |
| ------- | --------- | ----------- | ---------------------- |
| Chart 1 | `#3698d0` | `--chart-1` | Primera serie de datos |
| Chart 2 | `#cc131c` | `--chart-2` | Segunda serie de datos |
| Chart 3 | `#166099` | `--chart-3` | Tercera serie de datos |
| Chart 4 | `#7c1424` | `--chart-4` | Cuarta serie de datos  |
| Chart 5 | `#6b7280` | `--chart-5` | Quinta serie de datos  |

---

## 💡 Ejemplos de Uso

### Botones

```html
<!-- Botón primario -->
<button class="bg-amaxoft-blue text-white hover:bg-amaxoft-blue-light">Botón Principal</button>

<!-- Botón secundario -->
<button class="bg-amaxoft-red text-white hover:bg-amaxoft-red-dark">Acción Secundaria</button>

<!-- Botón con gradiente -->
<button class="amaxoft-gradient-primary text-white">Botón con Gradiente</button>
```

### Cards

```html
<!-- Card con fondo limpio -->
<div class="amaxoft-clean rounded-lg p-6">
  <h3 class="text-amaxoft-blue">Título</h3>
  <p class="text-amaxoft-gray">Contenido</p>
</div>

<!-- Card con borde -->
<div class="border-amaxoft-blue border-2 rounded-lg p-6">Card con borde azul</div>
```

### Texto

```html
<!-- Texto con colores corporativos -->
<h1 class="text-amaxoft-blue">Título Principal</h1>
<h2 class="text-amaxoft-blue-light">Subtítulo</h2>
<p class="text-amaxoft-gray">Texto secundario</p>
<span class="text-amaxoft-red">Alerta importante</span>
```

### Fondos

```html
<!-- Sección con gradiente hero -->
<section class="amaxoft-gradient-hero text-white p-12">Sección Hero</section>

<!-- Fondo minimalista -->
<section class="amaxoft-minimal p-8">Contenido con fondo minimalista</section>
```

---

## 🔄 Transiciones entre Modos

El sistema maneja automáticamente las transiciones entre modo claro y oscuro usando variables CSS. Solo necesitas agregar la clase `.dark` al elemento raíz.

```typescript
// Con next-themes
import { ThemeProvider } from "next-themes"

<ThemeProvider attribute="class" defaultTheme="system">
  {children}
</ThemeProvider>
```

---

## 📱 Responsive

Todos los colores y utilidades son completamente responsivos y funcionan en todos los breakpoints de Tailwind:

```html
<div class="bg-amaxoft-blue md:bg-amaxoft-blue-light lg:amaxoft-gradient-primary">
  Color que cambia por breakpoint
</div>
```

---

## ⚡ Accesibilidad

El sistema de colores está diseñado para cumplir con los estándares de contraste WCAG:

- **Modo Claro**: Texto oscuro sobre fondos claros
- **Modo Oscuro**: Texto claro sobre fondos oscuros
- **Contraste Mínimo**: 4.5:1 para texto normal
- **Contraste Mejorado**: 7:1 para texto grande

---

## 🎨 Personalización Rápida

Para cambiar los colores corporativos, edita las variables en `globals.css`:

```css
:root {
  --amaxoft-blue: #TU_COLOR_AQUI;
  --amaxoft-red: #TU_COLOR_AQUI;
  /* También actualiza --primary y --secondary */
  --primary: var(--amaxoft-blue);
  --secondary: var(--amaxoft-red);
}
```

---

**Nota**: Todos los colores están optimizados para uso en pantallas digitales y cumplen con las mejores prácticas de diseño web moderno.



