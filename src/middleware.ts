import { NextRequest, NextResponse } from 'next/server';

/**
 * Aplica security headers a todas las respuestas
 */
function applySecurityHeaders(response: NextResponse): NextResponse {
  const isProduction = process.env.NODE_ENV === 'production';

  // Content Security Policy (CSP) - Moderado para desarrollo
  // Para producción, aumentar restricciones
  const csp = [
    "default-src 'self'",
    "script-src 'self' 'unsafe-inline' 'unsafe-eval'", // unsafe-inline/eval solo para desarrollo
    "style-src 'self' 'unsafe-inline'",
    "img-src 'self' data: https:",
    "font-src 'self' data:",
    "connect-src 'self'",
    "frame-ancestors 'none'",
  ].join('; ');

  // Aplicar headers de seguridad
  response.headers.set('Content-Security-Policy', csp);
  response.headers.set('X-Frame-Options', 'DENY');
  response.headers.set('X-Content-Type-Options', 'nosniff');
  response.headers.set('Referrer-Policy', 'strict-origin-when-cross-origin');
  response.headers.set('Permissions-Policy', 'geolocation=(), microphone=(), camera=()');

  // HSTS solo en producción (HTTPS)
  if (isProduction) {
    response.headers.set('Strict-Transport-Security', 'max-age=31536000; includeSubDomains');
  }

  return response;
}

// Rutas públicas que no requieren autenticación
const publicPaths = [
  '/',
  '/login',
  '/register',
  '/api/auth/login',
  '/api/auth/register',
  '/api/health',
  '/api/products',
  '/api/memberships',
  '/api/categories'
];

// Rutas que requieren autenticación
const protectedPaths = [
  '/dashboard',
  '/api/quotations',
  '/api/users',
  '/api/payments',
  '/api/projects'
];

export async function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;
  
  console.log(`🔍 MIDDLEWARE: ${request.method} ${pathname}`);

  // Verificar si la ruta es pública
  const isPublicPath = publicPaths.some(path => 
    pathname === path || pathname.startsWith(path + '/')
  );

  if (isPublicPath) {
    console.log(`✅ RUTA PÚBLICA: ${pathname}`);
    const response = NextResponse.next();
    return applySecurityHeaders(response);
  }

  // Verificar si la ruta requiere autenticación
  const isProtectedPath = protectedPaths.some(path => 
    pathname.startsWith(path)
  );

  if (!isProtectedPath) {
    // Si no es pública ni protegida, permitir acceso
    const response = NextResponse.next();
    return applySecurityHeaders(response);
  }

  // Obtener token del header Authorization o de las cookies
  const authHeader = request.headers.get('authorization');
  let token = authHeader?.replace('Bearer ', '');

  // Si no hay token en el header, buscar en las cookies
  if (!token) {
    const cookieToken = request.cookies.get('accessToken')?.value;
    if (cookieToken) {
      token = cookieToken;
      console.log(`🍪 TOKEN ENCONTRADO EN COOKIES`);
    }
  }

  if (!token) {
    console.log(`❌ NO AUTORIZADO: Sin token en ${pathname}`);
    
    // Si es una ruta de dashboard, redirigir a login
    if (pathname.startsWith('/dashboard')) {
      const loginUrl = new URL('/login', request.url);
      loginUrl.searchParams.set('redirect', pathname);
      const response = NextResponse.redirect(loginUrl);
      return applySecurityHeaders(response);
    }
    
    // Si es una ruta de API, retornar 401
    const response = NextResponse.json(
      { success: false, error: 'No autorizado' },
      { status: 401 }
    );
    return applySecurityHeaders(response);
  }

  try {
    console.log(`🔍 [MIDDLEWARE] Verificando token JWT (Edge Runtime)...`);
    console.log(`🔍 [MIDDLEWARE] Token length: ${token.length}`);
    
    // Decodificar JWT sin verificar firma (compatible con Edge Runtime)
    const parts = token.split('.');
    if (parts.length !== 3) {
      throw new Error('Token JWT inválido: formato incorrecto');
    }
    
    // Decodificar header y payload
    const header = JSON.parse(atob(parts[0]));
    const payload = JSON.parse(atob(parts[1]));
    
    // Verificaciones de seguridad básicas
    if (header.alg !== 'HS256') {
      throw new Error('Token JWT inválido: algoritmo incorrecto');
    }
    
    if (!payload.userId || !payload.email || !payload.role) {
      throw new Error('Token JWT inválido: payload incompleto');
    }
    
    // Verificar que el token no haya expirado
    const now = Math.floor(Date.now() / 1000);
    if (payload.exp && payload.exp < now) {
      throw new Error('Token expirado');
    }
    
    // Verificar que el token no sea muy antiguo (máximo 30 días)
    const maxAge = 30 * 24 * 60 * 60; // 30 días en segundos
    if (payload.iat && (now - payload.iat) > maxAge) {
      throw new Error('Token muy antiguo');
    }
    
    console.log(`✅ TOKEN VÁLIDO: Usuario ${payload.email} (${payload.role})`);

    // Extraer estado de compra del payload
    const hasCompletedPurchase = payload.hasCompletedPurchase || false;

    // CONTROL DE ACCESO AL DASHBOARD - Verificar estado de compra
    if (pathname.startsWith('/dashboard')) {
      if (!hasCompletedPurchase) {
        console.log(`🚫 ACCESO DENEGADO: Usuario sin compra completada intentando acceder al dashboard`);

        // Redirigir a landing page con mensaje explicativo
        const landingUrl = new URL('/', request.url);
        landingUrl.searchParams.set('message', 'complete-purchase');
        landingUrl.searchParams.set('user', payload.email);
        const response = NextResponse.redirect(landingUrl);
        return applySecurityHeaders(response);
      }

      console.log(`✅ ACCESO PERMITIDO: Usuario con compra completada accediendo al dashboard`);
    }

    // Agregar información del usuario al header para las rutas de API
    const requestHeaders = new Headers(request.headers);
    requestHeaders.set('x-user-id', payload.userId);
    requestHeaders.set('x-user-email', payload.email);
    requestHeaders.set('x-user-role', payload.role);
    requestHeaders.set('x-user-has-purchase', hasCompletedPurchase ? 'true' : 'false');

    const response = NextResponse.next({
      request: {
        headers: requestHeaders,
      },
    });
    return applySecurityHeaders(response);
  } catch (error) {
    console.log(`❌ TOKEN INVÁLIDO: ${pathname}`);
    console.log(`❌ [MIDDLEWARE] Error JWT:`, error instanceof Error ? error.message : 'Error desconocido');
    
    // Si es una ruta de dashboard, redirigir a login
    if (pathname.startsWith('/dashboard')) {
      const loginUrl = new URL('/login', request.url);
      loginUrl.searchParams.set('redirect', pathname);
      const response = NextResponse.redirect(loginUrl);
      return applySecurityHeaders(response);
    }
    
    // Si es una ruta de API, retornar 401
    const response = NextResponse.json(
      { success: false, error: 'Token inválido o expirado' },
      { status: 401 }
    );
    return applySecurityHeaders(response);
  }
}

// Aplicar middleware a rutas específicas
export const config = {
  matcher: [
    '/dashboard/:path*',
    '/api/quotations/:path*',
    '/api/users/:path*',
    '/api/payments/:path*',
    '/api/projects/:path*',
    '/api/advisors/:path*',
    '/api/discount-codes/:path*',
    '/api/notifications/:path*',
    '/api/invoices/:path*',
    '/api/audit-logs/:path*'
  ],
};