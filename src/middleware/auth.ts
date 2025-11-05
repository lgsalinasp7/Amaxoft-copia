import { NextRequest, NextResponse } from "next/server";
import { getToken } from "next-auth/jwt";
import { UserRole, AuthMiddlewareOptions, hasPermission } from "@/types/auth-extended";
import jwt from "jsonwebtoken";

export interface AuthContext {
  user: {
    id: string;
    email: string;
    role: UserRole;
    customId: string;
    currentMembershipId?: string;
    companyName?: string;
  };
  permissions: string[];
}

// Función para verificar JWT real
async function verifyJWTToken(request: NextRequest): Promise<any | null> {
  try {
    const authHeader = request.headers.get("authorization");
    if (!authHeader || !authHeader.startsWith("Bearer ")) {
      return null;
    }

    const token = authHeader.substring(7);
    const jwtSecret =
      process.env.JWT_SECRET || process.env.NEXTAUTH_SECRET || "fallback-secret-key";

    const decoded = jwt.verify(token, jwtSecret) as any;
    return decoded;
  } catch (error) {
    console.error("JWT verification error:", error);
    return null;
  }
}

export interface AuthContext {
  user: {
    id: string;
    email: string;
    role: UserRole;
    customId: string;
    currentMembershipId?: string;
    companyName?: string;
  };
  permissions: string[];
}

export class AuthMiddleware {
  private static instance: AuthMiddleware;

  static getInstance(): AuthMiddleware {
    if (!AuthMiddleware.instance) {
      AuthMiddleware.instance = new AuthMiddleware();
    }
    return AuthMiddleware.instance;
  }

  async authenticate(request: NextRequest): Promise<AuthContext | null> {
    try {
      // Primero intentar con JWT real
      const jwtToken = await verifyJWTToken(request);
      if (jwtToken) {
        return {
          user: {
            id: jwtToken.userId,
            email: jwtToken.email,
            role: jwtToken.role as UserRole,
            customId: jwtToken.customId,
            currentMembershipId: jwtToken.currentMembershipId,
            companyName: jwtToken.companyName,
          },
          permissions: this.getUserPermissions(jwtToken.role as UserRole),
        };
      }

      // Fallback a NextAuth si no hay JWT
      const token = await getToken({
        req: request,
        secret: process.env.NEXTAUTH_SECRET,
      });

      if (!token || !token.sub) {
        return null;
      }

      return {
        user: {
          id: token.sub,
          email: token.email as string,
          role: token.role as UserRole,
          customId: token.customId as string,
          currentMembershipId: token.currentMembershipId as string,
          companyName: token.companyName as string,
        },
        permissions: this.getUserPermissions(token.role as UserRole),
      };
    } catch (error) {
      console.error("Error en autenticación:", error);
      return null;
    }
  }

  async authorize(
    request: NextRequest,
    options: AuthMiddlewareOptions = {}
  ): Promise<{ success: boolean; context?: AuthContext; error?: string }> {
    const authContext = await this.authenticate(request);

    if (!authContext) {
      return {
        success: false,
        error: "No autenticado",
      };
    }

    // Verificar roles requeridos
    if (options.requiredRoles && options.requiredRoles.length > 0) {
      if (!options.requiredRoles.includes(authContext.user.role)) {
        return {
          success: false,
          error: "Rol insuficiente",
        };
      }
    }

    // Verificar permisos específicos
    if (options.requiredPermissions && options.requiredPermissions.length > 0) {
      for (const permission of options.requiredPermissions) {
        if (!hasPermission(authContext.user.role, permission.resource, permission.action)) {
          return {
            success: false,
            error: `Permiso insuficiente: ${permission.resource}:${permission.action}`,
          };
        }
      }
    }

    // Verificar acceso a recursos propios
    if (options.allowSelfAccess) {
      const url = new URL(request.url);
      const pathSegments = url.pathname.split("/");
      const resourceId = pathSegments[pathSegments.length - 1];

      // Si el ID del recurso coincide con el ID del usuario, permitir acceso
      if (resourceId === authContext.user.id || resourceId === authContext.user.customId) {
        return {
          success: true,
          context: authContext,
        };
      }
    }

    return {
      success: true,
      context: authContext,
    };
  }

  private getUserPermissions(role: UserRole): string[] {
    const permissions: string[] = [];

    switch (role) {
      case "USST":
        permissions.push(
          "quotations:create",
          "quotations:read",
          "quotations:update",
          "profile:read",
          "profile:update",
          "payments:read",
          "payments:create",
          "projects:read"
        );
        break;
      case "USPR":
        permissions.push(
          "quotations:create",
          "quotations:read",
          "quotations:update",
          "profile:read",
          "profile:update",
          "payments:read",
          "payments:create",
          "projects:read",
          "analytics:read"
        );
        break;
      case "USPL":
        permissions.push(
          "quotations:create",
          "quotations:read",
          "quotations:update",
          "profile:read",
          "profile:update",
          "payments:read",
          "payments:create",
          "projects:read",
          "analytics:read",
          "reports:read"
        );
        break;
      case "ASIN":
      case "ASEX":
        permissions.push(
          "quotations:create",
          "quotations:read",
          "quotations:update",
          "quotations:assign",
          "clients:read",
          "clients:update",
          "analytics:read",
          "reports:read",
          "profile:read",
          "profile:update"
        );
        break;
      case "ADM1":
      case "CEO1":
      case "CEOM":
        permissions.push("*:*"); // Acceso completo
        break;
      case "ADM2":
        permissions.push(
          "users:read",
          "users:update",
          "quotations:*",
          "projects:*",
          "payments:read",
          "payments:update",
          "payments:verify",
          "analytics:read",
          "reports:read",
          "reports:create",
          "discount-codes:*"
        );
        break;
      case "CEO2":
        permissions.push(
          "financial:*",
          "payments:*",
          "invoices:*",
          "discount-codes:*",
          "analytics:*",
          "reports:*"
        );
        break;
      case "CEO3":
        permissions.push(
          "commercial:*",
          "quotations:*",
          "clients:*",
          "advisors:*",
          "analytics:*",
          "reports:*"
        );
        break;
    }

    return permissions;
  }

  createUnauthorizedResponse(message: string = "No autorizado"): NextResponse {
    return NextResponse.json(
      {
        success: false,
        error: message,
        code: "UNAUTHORIZED",
      },
      { status: 401 }
    );
  }

  createForbiddenResponse(message: string = "Acceso denegado"): NextResponse {
    return NextResponse.json(
      {
        success: false,
        error: message,
        code: "FORBIDDEN",
      },
      { status: 403 }
    );
  }
}

// Función helper para usar en API routes
export async function withAuth(
  request: NextRequest,
  options: AuthMiddlewareOptions = {}
): Promise<{ success: boolean; context?: AuthContext; response?: NextResponse }> {
  const authMiddleware = AuthMiddleware.getInstance();
  const result = await authMiddleware.authorize(request, options);

  if (!result.success) {
    const response =
      result.error === "No autenticado"
        ? authMiddleware.createUnauthorizedResponse()
        : authMiddleware.createForbiddenResponse(result.error);

    return {
      success: false,
      response,
    };
  }

  return {
    success: true,
    context: result.context,
  };
}

// Función helper para verificar permisos específicos
export function checkPermission(userRole: UserRole, resource: string, action: string): boolean {
  return hasPermission(userRole, resource, action);
}

// Función helper para obtener contexto de autenticación
export async function getAuthContext(request: NextRequest): Promise<AuthContext | null> {
  const authMiddleware = AuthMiddleware.getInstance();
  return await authMiddleware.authenticate(request);
}

// Función helper para el middleware principal
export async function verifyAuth(
  request: NextRequest
): Promise<{ success: boolean; user?: any; error?: string }> {
  const authMiddleware = AuthMiddleware.getInstance();
  const authContext = await authMiddleware.authenticate(request);

  if (!authContext) {
    return {
      success: false,
      error: "No autenticado",
    };
  }

  return {
    success: true,
    user: authContext.user,
  };
}
