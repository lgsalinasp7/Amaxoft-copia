/**
 * Ejemplo de configuración de fuentes para Next.js
 * 
 * Para otras frameworks, ajusta la importación de fuentes según corresponda
 */

// Para Next.js 13+ (App Router)
import { Geist, Geist_Mono } from "next/font/google";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

// Uso en el layout:
// <body className={`${geistSans.variable} ${geistMono.variable} antialiased`}>

/**
 * Alternativa: Usar fuentes del sistema
 * 
 * Si no quieres usar Google Fonts, puedes definir las variables directamente:
 */

// En tu CSS:
// :root {
//   --font-geist-sans: system-ui, -apple-system, sans-serif;
//   --font-geist-mono: 'Courier New', monospace;
// }

/**
 * Para React/HTML puro:
 */

// En tu HTML:
// <link rel="preconnect" href="https://fonts.googleapis.com">
// <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
// <link href="https://fonts.googleapis.com/css2?family=Geist:wght@400;500;600;700&family=Geist+Mono&display=swap" rel="stylesheet">

// Y en CSS:
// :root {
//   --font-geist-sans: 'Geist', sans-serif;
//   --font-geist-mono: 'Geist Mono', monospace;
// }

export { geistSans, geistMono };










