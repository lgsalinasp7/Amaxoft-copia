/**
 * Servicio de Sesiones de Tenant
 *
 * Gestiona la creación y validación de sesiones cuando un usuario
 * entra a un tenant específico.
 */

import jwt, { SignOptions } from "jsonwebtoken";
import { logger } from "@/infrastructure/logging";
import { prismaMain } from "@/infrastructure/database/prisma-main";
import { tenantAccessRepository } from "../repository";
import type {
  TenantSessionPayload,
  CreateTenantSessionDTO,
  TenantSessionResult,
  TenantAccessWithRelations,
} from "../types";

const JWT_SECRET = process.env.JWT_SECRET || "default-secret";
const TENANT_SESSION_EXPIRATION = process.env.TENANT_SESSION_EXPIRATION || "8h";

export class TenantSessionService {
  /**
   * Crea una sesión de tenant para un usuario
   * Esta sesión es adicional a la sesión principal y específica del tenant
   */
  async createSession(
    data: CreateTenantSessionDTO
  ): Promise<TenantSessionResult> {
    const { userId, tenantId, isImpersonation, impersonatorId } = data;

    // Verificar que el usuario tiene acceso activo al tenant
    const access = await tenantAccessRepository.findActiveAccess(
      userId,
      tenantId
    );

    if (!access) {
      logger.warn({ userId, tenantId }, "Session denied: no active access");
      return {
        success: false,
        error: "No tienes acceso a este tenant",
      };
    }

    // Verificar estado del tenant
    if (access.tenant.status !== "ACTIVE") {
      logger.warn(
        { userId, tenantId, status: access.tenant.status },
        "Session denied: tenant not active"
      );
      return {
        success: false,
        error: `El tenant está ${access.tenant.status.toLowerCase()}`,
      };
    }

    // Obtener tokenVersion del usuario para invalidación
    const user = await prismaMain.user.findUnique({
      where: { id: userId },
      select: { tokenVersion: true },
    });

    if (!user) {
      return { success: false, error: "Usuario no encontrado" };
    }

    // Crear payload del token
    const payload: TenantSessionPayload = {
      userId,
      tenantId,
      tenantSlug: access.tenant.slug,
      appType: access.tenant.appType,
      rolTenant: access.rolTenant,
      tokenVersion: user.tokenVersion,
      isImpersonation: isImpersonation || false,
      impersonatorId,
    };

    // Generar token
    const token = jwt.sign(payload, JWT_SECRET, {
      expiresIn: TENANT_SESSION_EXPIRATION,
    } as SignOptions);

    // Actualizar último acceso
    await tenantAccessRepository.updateLastAccess(userId, tenantId);

    logger.info(
      { userId, tenantId, isImpersonation },
      "Tenant session created"
    );

    return {
      success: true,
      token,
      session: {
        ...payload,
        mustChangePassword: access.mustChangePassword,
        tenantName: access.tenant.name,
      },
    };
  }

  /**
   * Valida un token de sesión de tenant
   */
  async validateSession(
    token: string
  ): Promise<{ valid: boolean; payload?: TenantSessionPayload; error?: string }> {
    try {
      const decoded = jwt.verify(token, JWT_SECRET) as TenantSessionPayload;

      // Verificar tokenVersion (invalidación de tokens)
      const user = await prismaMain.user.findUnique({
        where: { id: decoded.userId },
        select: { tokenVersion: true },
      });

      if (!user) {
        return { valid: false, error: "Usuario no encontrado" };
      }

      if (user.tokenVersion !== decoded.tokenVersion) {
        logger.warn(
          { userId: decoded.userId },
          "Token invalidated: version mismatch"
        );
        return { valid: false, error: "Sesión invalidada" };
      }

      // Verificar que el acceso sigue activo
      const hasAccess = await tenantAccessRepository.existsActiveAccess(
        decoded.userId,
        decoded.tenantId
      );

      if (!hasAccess) {
        return { valid: false, error: "Acceso revocado" };
      }

      return { valid: true, payload: decoded };
    } catch (error) {
      if (error instanceof jwt.TokenExpiredError) {
        return { valid: false, error: "Sesión expirada" };
      }
      if (error instanceof jwt.JsonWebTokenError) {
        return { valid: false, error: "Token inválido" };
      }
      logger.error({ error }, "Error validating tenant session");
      return { valid: false, error: "Error de validación" };
    }
  }

  /**
   * Obtiene todos los tenants accesibles para un usuario
   */
  async getAccessibleTenants(
    userId: string
  ): Promise<TenantAccessWithRelations[]> {
    return tenantAccessRepository.findTenantsByUser(userId);
  }

  /**
   * Invalida todas las sesiones de un usuario incrementando tokenVersion
   */
  async invalidateAllSessions(userId: string): Promise<void> {
    await prismaMain.user.update({
      where: { id: userId },
      data: { tokenVersion: { increment: 1 } },
    });

    logger.info({ userId }, "All user sessions invalidated");
  }

  /**
   * Verifica si el usuario debe cambiar contraseña en este tenant
   */
  async checkMustChangePassword(
    userId: string,
    tenantId: string
  ): Promise<boolean> {
    const access = await tenantAccessRepository.findByUserAndTenant(
      userId,
      tenantId
    );
    return access?.mustChangePassword ?? false;
  }

  /**
   * Marca que el usuario cambió su contraseña en el tenant
   */
  async markPasswordChanged(
    userId: string,
    tenantId: string
  ): Promise<void> {
    await tenantAccessRepository.markPasswordChanged(userId, tenantId);
  }

  /**
   * Genera un refresh token para el tenant
   */
  async generateRefreshToken(
    userId: string,
    tenantId: string,
    userAgent?: string,
    ipAddress?: string
  ): Promise<string> {
    const token = this.generateSecureToken();
    const tokenHash = this.hashToken(token);
    const expiresAt = new Date();
    expiresAt.setDate(expiresAt.getDate() + 30); // 30 días

    await prismaMain.refreshToken.create({
      data: {
        tokenHash,
        userId,
        tenantId,
        userAgent,
        ipAddress,
        expiresAt,
      },
    });

    logger.debug({ userId, tenantId }, "Refresh token generated");
    return token; // Retornamos el token sin hash (el usuario lo guarda)
  }

  /**
   * Valida y rota un refresh token
   */
  async rotateRefreshToken(
    oldToken: string,
    userAgent?: string,
    ipAddress?: string
  ): Promise<{ accessToken: string; refreshToken: string } | null> {
    const tokenHash = this.hashToken(oldToken);

    const storedToken = await prismaMain.refreshToken.findUnique({
      where: { tokenHash },
      include: { user: { select: { tokenVersion: true } } },
    });

    if (!storedToken || storedToken.isRevoked || storedToken.expiresAt < new Date()) {
      if (storedToken && !storedToken.isRevoked) {
        // Token usado después de expirar - posible ataque
        await this.revokeRefreshTokenFamily(storedToken.userId, storedToken.tenantId);
        logger.warn({ userId: storedToken.userId }, "Refresh token family revoked");
      }
      return null;
    }

    // Revocar el token antiguo
    await prismaMain.refreshToken.update({
      where: { id: storedToken.id },
      data: {
        isRevoked: true,
        revokedAt: new Date(),
        revokedReason: "Rotated",
      },
    });

    // Verificar que tenemos tenantId
    if (!storedToken.tenantId) {
      logger.warn({ userId: storedToken.userId }, "No tenant associated with refresh token");
      return null;
    }

    // Crear nueva sesión
    const sessionResult = await this.createSession({
      userId: storedToken.userId,
      tenantId: storedToken.tenantId,
    });

    if (!sessionResult.success || !sessionResult.token) {
      return null;
    }

    // Generar nuevo refresh token
    const newRefreshToken = await this.generateRefreshToken(
      storedToken.userId,
      storedToken.tenantId,
      userAgent,
      ipAddress
    );

    return {
      accessToken: sessionResult.token,
      refreshToken: newRefreshToken,
    };
  }

  /**
   * Revoca todos los refresh tokens de un usuario en un tenant
   */
  async revokeRefreshTokenFamily(
    userId: string,
    tenantId: string | null
  ): Promise<void> {
    await prismaMain.refreshToken.updateMany({
      where: {
        userId,
        tenantId,
        isRevoked: false,
      },
      data: {
        isRevoked: true,
        revokedAt: new Date(),
        revokedReason: "Family revoked",
      },
    });

    logger.info({ userId, tenantId }, "Refresh token family revoked");
  }

  /**
   * Genera un token seguro aleatorio
   */
  private generateSecureToken(): string {
    const crypto = require("crypto");
    return crypto.randomBytes(64).toString("hex");
  }

  /**
   * Hashea un token para almacenamiento seguro
   */
  private hashToken(token: string): string {
    const crypto = require("crypto");
    return crypto.createHash("sha256").update(token).digest("hex");
  }
}

// Instancia singleton
export const tenantSessionService = new TenantSessionService();
