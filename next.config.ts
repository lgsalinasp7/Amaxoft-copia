import type { NextConfig } from "next";

// Configurar Nextra con el tema de documentación
// TEMPORALMENTE DESHABILITADO: Nextra tiene un problema con Next.js 15.5.0
// El error es: <Html> should not be imported outside of pages/_document
// TODO: Actualizar Nextra cuando haya una versión compatible con Next.js 15.5.0
/*
const withNextra = require("nextra")({
  theme: "nextra-theme-docs",
  themeConfig: "./theme.config.tsx",
  defaultShowCopyCode: true,
  flexsearch: {
    codeblocks: true,
  },
  staticImage: true,
});
*/

const nextConfig: NextConfig = {
  /* config options here */

  // Nota: instrumentationHook fue removido en Next.js 15
  // La instrumentación ahora se habilita automáticamente si existe instrumentation.ts

  // Deshabilitar generación estática para páginas de error durante el build
  // Esto evita problemas con el pre-rendering en desarrollo
  // skipTrailingSlashRedirect: Removido temporalmente debido a incompatibilidad con Next.js 15.5.0
  // skipTrailingSlashRedirect: true,

  images: {
    formats: ["image/webp", "image/avif"],
    dangerouslyAllowSVG: true,
    contentSecurityPolicy: "default-src 'self'; script-src 'none'; sandbox;",
    unoptimized: false, // Habilitar optimización automática
    deviceSizes: [640, 750, 828, 1080, 1200, 1920, 2048, 3840],
    imageSizes: [16, 32, 48, 64, 96, 128, 256, 384],
    minimumCacheTTL: 60,
    loader: "default",
    qualities: [75, 80, 85, 90, 95, 100], // Configurar calidades para Next.js 16
    // Permitir imágenes de Vercel Blob Storage
    remotePatterns: [
      {
        protocol: "https",
        hostname: "**.public.blob.vercel-storage.com",
      },
    ],
  },
  // Asegurar que los archivos estáticos se sirvan correctamente
  trailingSlash: false,
  assetPrefix: "",
  // Configuraciones para mejorar la estabilidad del build
  serverExternalPackages: ["@prisma/client"],
  // Headers de seguridad (complementarios al middleware)
  async headers() {
    const isProduction = process.env.NODE_ENV === "production";

    return [
      {
        // Aplicar a todas las rutas
        source: "/:path*",
        headers: [
          {
            key: "X-Frame-Options",
            value: "DENY",
          },
          {
            key: "X-Content-Type-Options",
            value: "nosniff",
          },
          {
            key: "Referrer-Policy",
            value: "strict-origin-when-cross-origin",
          },
          {
            key: "Permissions-Policy",
            value: "geolocation=(), microphone=(), camera=()",
          },
          // HSTS solo en producción
          ...(isProduction
            ? [
                {
                  key: "Strict-Transport-Security",
                  value: "max-age=31536000; includeSubDomains",
                },
              ]
            : []),
        ],
      },
    ];
  },
};

// Exportar configuración (sin Nextra temporalmente)
export default nextConfig;
// export default withNextra(nextConfig); // Habilitar cuando Nextra sea compatible con Next.js 15.5.0
