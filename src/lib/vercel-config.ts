// Configuración específica para Vercel
export const vercelConfig = {
  // URLs dinámicas basadas en el entorno
  getBaseUrl: () => {
    if (process.env.VERCEL_URL) {
      return `https://${process.env.VERCEL_URL}`;
    }
    if (process.env.NODE_ENV === 'production') {
      return 'https://amaxoft-admin-amaxofts-projects.vercel.app';
    }
    return 'http://localhost:3000';
  },
  
  // Configuración de Swagger para Vercel
  swagger: {
    // Endpoints disponibles en orden de prioridad
    endpoints: [
      '/api/swagger.json',
      '/api/swagger-vercel',
      '/api/swagger-manual'
    ],
    
    // Configuración de caché
    cache: {
      'Cache-Control': 'no-cache, no-store, must-revalidate',
      'Pragma': 'no-cache',
      'Expires': '0'
    },
    
    // Headers CORS
    cors: {
      'Access-Control-Allow-Origin': '*',
      'Access-Control-Allow-Methods': 'GET, POST, PUT, DELETE, OPTIONS',
      'Access-Control-Allow-Headers': 'Content-Type, Authorization'
    }
  },
  
  // Información del entorno
  environment: {
    isVercel: !!process.env.VERCEL,
    isProduction: process.env.NODE_ENV === 'production',
    vercelUrl: process.env.VERCEL_URL,
    vercelRegion: process.env.VERCEL_REGION,
    vercelDeploymentUrl: process.env.VERCEL_DEPLOYMENT_URL
  }
};
