// Configuración específica para Vercel
export const vercelConfig = {
  // URLs dinámicas basadas en el entorno
  getBaseUrl: () => {
    if (process.env.VERCEL_URL) {
      return `https://${process.env.VERCEL_URL}`;
    }
    if (process.env.NODE_ENV === "production") {
      return process.env.NEXT_PUBLIC_APP_URL || "https://amaxoft-admin.vercel.app";
    }
    return "http://localhost:3000";
  },

  // Dominios permitidos para CORS por entorno
  getAllowedOrigins: () => {
    const isProduction = process.env.NODE_ENV === "production";
    
    if (isProduction) {
      // En producción: solo dominios específicos
      return [
        process.env.NEXT_PUBLIC_APP_URL || "https://amaxoft-admin.vercel.app",
        process.env.VERCEL_URL ? `https://${process.env.VERCEL_URL}` : null,
        process.env.NEXT_PUBLIC_ADMIN_URL,
      ].filter(Boolean) as string[];
    }
    
    // En desarrollo: localhost + preview deployments
    return [
      "http://localhost:3000",
      "http://localhost:3001",
      /^https:\/\/.*\.vercel\.app$/, // Regex para preview deployments
    ];
  },

  // Configuración de Swagger para Vercel
  swagger: {
    // Endpoints disponibles en orden de prioridad
    endpoints: ["/api/swagger.json", "/api/swagger-vercel", "/api/swagger-manual"],

    // Configuración de caché
    cache: {
      "Cache-Control": "no-cache, no-store, must-revalidate",
      Pragma: "no-cache",
      Expires: "0",
    },

    // Headers CORS - ahora dinámicos
    getCorsHeaders: (origin: string | null) => {
      const allowedOrigins = vercelConfig.getAllowedOrigins();
      const isAllowed = allowedOrigins.some((allowed) => {
        if (typeof allowed === "string") {
          return origin === allowed;
        }
        // Regex matching para preview deployments
        return allowed.test(origin || "");
      });

      return {
        "Access-Control-Allow-Origin": isAllowed && origin ? origin : "null",
        "Access-Control-Allow-Methods": "GET, OPTIONS",
        "Access-Control-Allow-Headers": "Content-Type, Authorization",
        "Access-Control-Max-Age": "86400", // 24 horas
      } as Record<string, string>;
    },
  },

  // Información del entorno
  environment: {
    isVercel: !!process.env.VERCEL,
    isProduction: process.env.NODE_ENV === "production",
    vercelUrl: process.env.VERCEL_URL,
    vercelRegion: process.env.VERCEL_REGION,
    vercelDeploymentUrl: process.env.VERCEL_DEPLOYMENT_URL,
  },
};
