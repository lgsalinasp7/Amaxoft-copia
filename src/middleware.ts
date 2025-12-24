import { NextRequest, NextResponse } from "next/server";
import { logger } from "@/lib/logger";

/**
 * Genera un request ID único
 */
function generateRequestId(): string {
  return crypto.randomUUID();
}

/**
 * Subdominios reservados que NO son tenants
 */
const RESERVED_SUBDOMAINS = ["www", "admin", "api", "app", "mail", "ftp"];

/**
 * Dominios principales de la aplicación
 */
const MAIN_DOMAINS = ["amaxoft.com", "localhost", "vercel.app"];

/**
 * Detectar si el request viene de un tenant (subdominio)
 * 
 * Ejemplos:
 * - brasaybarril.amaxoft.com → "brasaybarril"
 * - www.amaxoft.com → null (dominio principal)
 * - amaxoft.com → null (dominio principal)
 * - localhost:3000 → null (desarrollo)
 */
function detectTenantSlug(request: NextRequest): string | null {
  const hostname = request.headers.get("host") || "";
  
  // Remover puerto si existe
  const hostnameWithoutPort = hostname.split(":")[0];
  
  // Verificar si es localhost (desarrollo sin subdominios)
  if (hostnameWithoutPort === "localhost" || hostnameWithoutPort === "127.0.0.1") {
    return null;
  }
  
  // Verificar si es un dominio de Vercel preview
  if (hostnameWithoutPort.endsWith(".vercel.app")) {
    // En Vercel previews, no hay subdominios
    return null;
  }
  
  // Extraer partes del dominio
  const parts = hostnameWithoutPort.split(".");
  
  // Si solo hay 2 partes (ej: amaxoft.com), no hay subdominio
  if (parts.length <= 2) {
    return null;
  }
  
  // El primer elemento sería el subdominio
  const subdomain = parts[0].toLowerCase();
  
  // Verificar si es un subdominio reservado
  if (RESERVED_SUBDOMAINS.includes(subdomain)) {
    return null;
  }
  
  // Verificar si el resto del dominio es uno de los principales
  const baseDomain = parts.slice(1).join(".");
  const isMainDomain = MAIN_DOMAINS.some(
    (main) => baseDomain === main || baseDomain.endsWith(`.${main}`)
  );
  
  if (!isMainDomain) {
    return null;
  }
  
  return subdomain;
}

/**
 * Aplica security headers a todas las respuestas
 */
function applySecurityHeaders(response: NextResponse): NextResponse {
  const isProduction = process.env.NODE_ENV === "production";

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
  ].join("; ");

  // Aplicar headers de seguridad
  response.headers.set("Content-Security-Policy", csp);
  response.headers.set("X-Frame-Options", "DENY");
  response.headers.set("X-Content-Type-Options", "nosniff");
  response.headers.set("Referrer-Policy", "strict-origin-when-cross-origin");
  response.headers.set("Permissions-Policy", "geolocation=(), microphone=(), camera=()");

  // HSTS solo en producción (HTTPS)
  if (isProduction) {
    response.headers.set("Strict-Transport-Security", "max-age=31536000; includeSubDomains");
  }

  return response;
}

// Rutas públicas que no requieren autenticación
const publicPaths = [
  "/",
  "/login",
  // "/register", // ELIMINADO: El registro solo se hace a través del flujo de membresías
  "/api/auth/login",
  "/api/auth/register", // API endpoint usado por RegistrationModal
  "/api/auth/[...nextauth]", // NextAuth routes (Google OAuth, session, etc.)
  "/api/auth/google", // Google OAuth callback
  "/api/auth/google/callback", // Google OAuth callback personalizado
  "/api/health",
  "/api/products",
  "/api/memberships",
  "/api/categories",
  "/api/quotations/temporary", // Cotizaciones temporales sin autenticación
];

// Rutas que requieren autenticación
const protectedPaths = [
  "/dashboard",
  "/docs", // Documentación protegida
  "/api/quotations",
  "/api/users",
  "/api/payments",
  "/api/projects",
];

export async function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;
  const requestId = generateRequestId();
  const requestLogger = logger.child({ requestId, path: pathname, method: request.method });

  requestLogger.debug({}, "Middleware processing request");

  // Agregar request ID a los headers
  const requestHeaders = new Headers(request.headers);
  requestHeaders.set("x-request-id", requestId);

  // ============================================
  // DETECCIÓN DE TENANT (MULTI-TENANT)
  // ============================================
  const tenantSlug = detectTenantSlug(request);
  
  if (tenantSlug) {
    requestLogger.info({ tenant: tenantSlug }, "Tenant detected from subdomain");
    
    // Agregar información del tenant a los headers
    requestHeaders.set("x-tenant-slug", tenantSlug);
    
    // Si la ruta NO empieza con /tenant/, reescribir internamente
    // Ejemplo: brasaybarril.amaxoft.com/ordenes → /tenant/brasaybarril/ordenes
    if (!pathname.startsWith("/tenant/")) {
      const tenantPath = `/tenant/${tenantSlug}${pathname}`;
      const url = request.nextUrl.clone();
      url.pathname = tenantPath;
      
      requestLogger.debug({ 
        original: pathname, 
        rewritten: tenantPath 
      }, "Rewriting request to tenant path");
      
      // Reescribir la URL internamente (el usuario no ve el cambio)
      const response = NextResponse.rewrite(url, {
        request: {
          headers: requestHeaders,
        },
      });
      response.headers.set("x-request-id", requestId);
      response.headers.set("x-tenant-slug", tenantSlug);
      return applySecurityHeaders(response);
    }
  }

  // Verificar si la ruta es pública
  const isPublicPath = publicPaths.some(
    (path) => pathname === path || pathname.startsWith(path + "/")
  );

  if (isPublicPath) {
    requestLogger.debug({}, "Public route access");
    const response = NextResponse.next({
      request: {
        headers: requestHeaders,
      },
    });
    response.headers.set("x-request-id", requestId);
    return applySecurityHeaders(response);
  }

  // Verificar si la ruta requiere autenticación
  const isProtectedPath = protectedPaths.some((path) => pathname.startsWith(path));

  if (!isProtectedPath) {
    // Si no es pública ni protegida, permitir acceso
    const response = NextResponse.next({
      request: {
        headers: requestHeaders,
      },
    });
    response.headers.set("x-request-id", requestId);
    return applySecurityHeaders(response);
  }

  // Obtener token del header Authorization o de las cookies
  const authHeader = request.headers.get("authorization");
  let token = authHeader?.replace("Bearer ", "");

  // Si no hay token en el header, buscar en las cookies
  if (!token) {
    const cookieToken = request.cookies.get("accessToken")?.value;
    if (cookieToken) {
      token = cookieToken;
      requestLogger.debug({}, "Token found in cookies");
    }
  }

  if (!token) {
    requestLogger.warn({}, "Unauthorized: No token found");

    // Si es una ruta de dashboard o docs, redirigir a login
    if (pathname.startsWith("/dashboard") || pathname.startsWith("/docs")) {
      const loginUrl = new URL("/login", request.url);
      loginUrl.searchParams.set("redirect", pathname);
      const response = NextResponse.redirect(loginUrl);
      response.headers.set("x-request-id", requestId);
      return applySecurityHeaders(response);
    }

    // Si es una ruta de API, retornar 401
    const response = NextResponse.json({ success: false, error: "No autorizado" }, { status: 401 });
    response.headers.set("x-request-id", requestId);
    return applySecurityHeaders(response);
  }

  try {
    requestLogger.debug({ tokenLength: token.length }, "Verifying JWT token");

    // Decodificar JWT usando jwt-utils (sin verificar firma para Edge Runtime)
    // La verificación completa con firma se hace en los API routes con verifyAuthToken
    const parts = token.split(".");
    if (parts.length !== 3) {
      throw new Error("Token JWT inválido: formato incorrecto");
    }

    // Decodificar payload
    const payload = JSON.parse(atob(parts[1]));

    // Verificaciones de seguridad básicas
    if (!payload.userId || !payload.email || !payload.role) {
      throw new Error("Token JWT inválido: payload incompleto");
    }

    // Verificar que el token no haya expirado
    const now = Math.floor(Date.now() / 1000);
    if (payload.exp && payload.exp < now) {
      throw new Error("Token expirado");
    }

    // Verificar que el token no sea muy antiguo (máximo 30 días)
    const maxAge = 30 * 24 * 60 * 60; // 30 días en segundos
    if (payload.iat && now - payload.iat > maxAge) {
      throw new Error("Token muy antiguo");
    }

    requestLogger.info(
      {
        userId: payload.userId,
        email: payload.email,
        role: payload.role,
      },
      "Token validated successfully"
    );

    // Extraer estado de compra del payload
    const hasCompletedPurchase = payload.hasCompletedPurchase || false;

    // Roles administrativos que siempre tienen acceso al dashboard
    const adminRoles = ["ADM1", "ADM2", "ASIN", "ASEX", "CEO1", "CEO2", "CEO3", "CEOM"];
    const isAdminRole = adminRoles.includes(payload.role);

    // CONTROL DE ACCESO AL DASHBOARD - Verificar estado de compra o rol administrativo
    if (pathname.startsWith("/dashboard")) {
      // Los roles administrativos siempre tienen acceso
      if (isAdminRole) {
        requestLogger.info(
          {
            userId: payload.userId,
            email: payload.email,
            role: payload.role,
          },
          "Access granted: Admin role accessing dashboard"
        );
      } else if (!hasCompletedPurchase) {
        // Usuarios clientes requieren compra completada
        requestLogger.warn(
          {
            userId: payload.userId,
            email: payload.email,
            path: pathname,
          },
          "Access denied: User without completed purchase attempting to access dashboard"
        );

        // Redirigir a landing page con mensaje explicativo
        const landingUrl = new URL("/", request.url);
        landingUrl.searchParams.set("message", "complete-purchase");
        landingUrl.searchParams.set("user", payload.email);
        const response = NextResponse.redirect(landingUrl);
        response.headers.set("x-request-id", requestId);
        return applySecurityHeaders(response);
      } else {
        requestLogger.info(
          {
            userId: payload.userId,
            email: payload.email,
          },
          "Access granted: User with completed purchase accessing dashboard"
        );
      }
    }

    // Agregar información del usuario al header para las rutas de API
    requestHeaders.set("x-user-id", payload.userId);
    requestHeaders.set("x-user-email", payload.email);
    requestHeaders.set("x-user-role", payload.role);
    requestHeaders.set("x-user-has-purchase", hasCompletedPurchase ? "true" : "false");

    const response = NextResponse.next({
      request: {
        headers: requestHeaders,
      },
    });
    response.headers.set("x-request-id", requestId);
    return applySecurityHeaders(response);
  } catch (error) {
    const errorMessage = error instanceof Error ? error.message : "Error desconocido";
    requestLogger.error(
      {
        error: errorMessage,
        path: pathname,
      },
      "Token validation failed"
    );

    // Si es una ruta de dashboard o docs, redirigir a login
    if (pathname.startsWith("/dashboard") || pathname.startsWith("/docs")) {
      const loginUrl = new URL("/login", request.url);
      loginUrl.searchParams.set("redirect", pathname);
      const response = NextResponse.redirect(loginUrl);
      response.headers.set("x-request-id", requestId);
      return applySecurityHeaders(response);
    }

    // Si es una ruta de API, retornar 401
    const response = NextResponse.json(
      { success: false, error: "Token inválido o expirado" },
      { status: 401 }
    );
    response.headers.set("x-request-id", requestId);
    return applySecurityHeaders(response);
  }
}

// Aplicar middleware a rutas específicas
export const config = {
  matcher: [
    "/dashboard/:path*",
    "/docs/:path*", // Proteger documentación
    "/tenant/:path*", // Rutas de tenants (multi-tenant)
    "/api/quotations/:path*",
    "/api/users/:path*",
    "/api/payments/:path*",
    "/api/projects/:path*",
    "/api/advisors/:path*",
    "/api/discount-codes/:path*",
    "/api/notifications/:path*",
    "/api/invoices/:path*",
    "/api/audit-logs/:path*",
    "/api/tenants/:path*", // API de gestión de tenants
    "/api/tenant/:path*", // API de operaciones del tenant
  ],
};
