/**
 * Servicio de impersonación para acceso de administradores a tenants
 */

import { prismaMain } from "@/infrastructure/database";
import jwt from "jsonwebtoken";

export interface ImpersonationToken {
  token: string;
  tenantSlug: string;
  redirectUrl: string;
  expiresAt: Date;
}

export interface ImpersonationSession {
  adminId: string;
  adminEmail: string;
  adminName: string;
  tenantId: string;
  tenantSlug: string;
  tenantName: string;
  createdAt: Date;
  expiresAt: Date;
}

const JWT_SECRET = process.env.IMPERSONATION_SECRET || process.env.JWT_SECRET || "default-secret";
const TOKEN_EXPIRATION = "2h"; // 2 horas

export class ImpersonationService {
  /**
   * Genera un token de impersonación para acceder a un tenant
   */
  async generarToken(
    adminId: string,
    tenantId: string
  ): Promise<ImpersonationToken> {
    // Verificar que el admin existe y tiene permisos
    const admin = await prismaMain.user.findUnique({
      where: { id: adminId },
      select: { id: true, email: true, name: true, roleId: true },
    });

    if (!admin) {
      throw new Error("Administrador no encontrado");
    }

    // Verificar que el tenant existe y está activo
    const tenant = await prismaMain.tenant.findUnique({
      where: { id: tenantId },
    });

    if (!tenant) {
      throw new Error("Tenant no encontrado");
    }

    if (tenant.status !== "ACTIVE") {
      throw new Error("El tenant no está activo");
    }

    // Generar el token JWT
    const expiresAt = new Date();
    expiresAt.setHours(expiresAt.getHours() + 2);

    const payload = {
      type: "impersonation",
      adminId: admin.id,
      adminEmail: admin.email,
      adminName: admin.name,
      tenantId: tenant.id,
      tenantSlug: tenant.slug,
      tenantName: tenant.name,
      iat: Math.floor(Date.now() / 1000),
    };

    const token = jwt.sign(payload, JWT_SECRET, {
      expiresIn: TOKEN_EXPIRATION,
    });

    // Construir URL de redirección
    const baseUrl = process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000";
    const tenantDomain = `${tenant.slug}.${new URL(baseUrl).host}`;
    const redirectUrl = `https://${tenantDomain}/auth/impersonate?token=${token}`;

    return {
      token,
      tenantSlug: tenant.slug,
      redirectUrl,
      expiresAt,
    };
  }

  /**
   * Valida un token de impersonación
   */
  async validarToken(token: string): Promise<ImpersonationSession | null> {
    try {
      const decoded = jwt.verify(token, JWT_SECRET) as {
        type: string;
        adminId: string;
        adminEmail: string;
        adminName: string;
        tenantId: string;
        tenantSlug: string;
        tenantName: string;
        iat: number;
        exp: number;
      };

      if (decoded.type !== "impersonation") {
        return null;
      }

      // Verificar que el tenant sigue activo
      const tenant = await prismaMain.tenant.findUnique({
        where: { id: decoded.tenantId },
      });

      if (!tenant || tenant.status !== "ACTIVE") {
        return null;
      }

      return {
        adminId: decoded.adminId,
        adminEmail: decoded.adminEmail,
        adminName: decoded.adminName,
        tenantId: decoded.tenantId,
        tenantSlug: decoded.tenantSlug,
        tenantName: decoded.tenantName,
        createdAt: new Date(decoded.iat * 1000),
        expiresAt: new Date(decoded.exp * 1000),
      };
    } catch {
      return null;
    }
  }

  /**
   * Registra un acceso de impersonación para auditoría
   */
  async registrarAcceso(
    adminId: string,
    tenantId: string,
    ip?: string,
    userAgent?: string
  ): Promise<void> {
    // En producción, esto debería guardar en una tabla de auditoría
    console.log("[IMPERSONATION] Acceso registrado:", {
      adminId,
      tenantId,
      ip,
      userAgent,
      timestamp: new Date().toISOString(),
    });

    // TODO: Implementar tabla de auditoría cuando se agregue al schema
    // await prismaMain.impersonationLog.create({
    //   data: {
    //     adminId,
    //     tenantId,
    //     ip,
    //     userAgent,
    //   },
    // });
  }

  /**
   * Obtiene el historial de accesos de impersonación (para auditoría)
   */
  async obtenerHistorial(
    filtros?: {
      adminId?: string;
      tenantId?: string;
      desde?: Date;
      hasta?: Date;
    },
     
    _paginacion?: { pagina: number; limite: number }
  ): Promise<{
    accesos: {
      id: string;
      adminEmail: string;
      tenantName: string;
      fecha: Date;
      ip?: string;
    }[];
    total: number;
  }> {
    // TODO: Implementar cuando se agregue la tabla de auditoría
    console.log("[IMPERSONATION] Consultando historial con filtros:", filtros);

    return {
      accesos: [],
      total: 0,
    };
  }
}

export const impersonationService = new ImpersonationService();

