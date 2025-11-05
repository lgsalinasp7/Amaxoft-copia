import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  /* config options here */
  images: {
    formats: ['image/webp', 'image/avif'],
    dangerouslyAllowSVG: true,
    contentSecurityPolicy: "default-src 'self'; script-src 'none'; sandbox;",
    unoptimized: false, // Habilitar optimización automática
    deviceSizes: [640, 750, 828, 1080, 1200, 1920, 2048, 3840],
    imageSizes: [16, 32, 48, 64, 96, 128, 256, 384],
    minimumCacheTTL: 60,
    loader: 'default',
    qualities: [75, 80, 85, 90, 95, 100], // Configurar calidades para Next.js 16
  },
  // Asegurar que los archivos estáticos se sirvan correctamente
  trailingSlash: false,
  assetPrefix: '',
  // Configuraciones para mejorar la estabilidad del build
  serverExternalPackages: ['@prisma/client'],
};

export default nextConfig;
