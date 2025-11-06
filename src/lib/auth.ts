import { PrismaClient, UserRole as PrismaUserRole } from "@prisma/client";
import {
  AuthUser,
  LoginCredentials,
  RegisterCredentials,
  AuthResponse,
  UserRole,
} from "@/types/auth";
import { MockAuthService } from "./auth-mock";
import { httpService } from "./http";
import { logger } from "./logger";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";

const prisma = new PrismaClient();

// En el cliente, siempre usar los endpoints reales (no mock)
// El mock solo se usa en tests o cuando explícitamente se configura
const isDatabaseConfigured = typeof window !== "undefined" ? true : !!process.env.DATABASE_URL;

export class AuthService {
  // Obtener usuario actual
  static async getCurrentUser(): Promise<AuthUser | null> {
    if (!isDatabaseConfigured) {
      return MockAuthService.getCurrentUser();
    }

    try {
      // Verificar autenticación llamando al endpoint /api/auth/me
      // El token se lee automáticamente desde cookies HttpOnly por el servidor
      if (typeof window !== "undefined") {
        const response = await httpService.get("/api/auth/me", { requireAuth: true });

        if (response.success && response.data) {
          const user = response.data;
          return {
            id: user.id,
            email: user.email,
            role: user.role as UserRole,
            profile: undefined,
            hasCompletedPurchase: user.hasCompletedPurchase || false,
            purchaseDate: user.purchaseDate,
            membershipId: user.membershipId,
          };
        }
      }
      return null;
    } catch (error: any) {
      // Si es un 401, es normal (usuario no autenticado) - no es un error
      if (error?.statusCode === 401 || error?.errorCode === "UNAUTHORIZED") {
        return null; // Usuario no autenticado, retornar null silenciosamente
      }

      // Solo loguear errores reales (no 401) y solo si hay información útil
      if (error && typeof error === "object") {
        const errorMessage = error.error || error.message || "Error desconocido";
        const errorCode = error.errorCode || error.code || "UNKNOWN_ERROR";
        const statusCode = error.statusCode || error.status;

        // Solo loguear si no es un error esperado o si hay información útil
        if (statusCode && statusCode !== 401) {
          logger.error(
            {
              message: errorMessage,
              code: errorCode,
              statusCode: statusCode,
              details: error.details || {},
            },
            "Error getting current user"
          );
        }
      } else if (error instanceof Error) {
        // Si es un Error estándar, loguear el mensaje
        logger.error({ error: error.message }, "Error getting current user");
      } else if (error) {
        // Si es otro tipo de error, intentar convertirlo a string
        logger.error({ error: String(error) }, "Error getting current user");
      }

      return null;
    }
  }

  // Iniciar sesión
  static async login(credentials: LoginCredentials): Promise<AuthResponse> {
    if (!isDatabaseConfigured) {
      return MockAuthService.login(credentials);
    }

    try {
      // Llamar al endpoint de login usando el servicio HTTP
      const data = await httpService.post("/api/auth/login", credentials, { requireAuth: false });

      if (!data.success) {
        return {
          user: null as any,
          session: null,
          error: data.error || "Error al iniciar sesión",
        };
      }

      // El token se guarda automáticamente en cookie HttpOnly por el servidor
      // No necesitamos guardar nada en localStorage

      const authUser: AuthUser = {
        id: data.data.user.id,
        email: data.data.user.email,
        role: data.data.user.role as UserRole,
        profile: undefined,
        hasCompletedPurchase: data.data.user.hasCompletedPurchase || false,
        purchaseDate: data.data.user.purchaseDate,
        membershipId: data.data.user.membershipId,
      };

      return {
        user: authUser,
        session: { access_token: "stored-in-http-only-cookie" },
      };
    } catch (error) {
      return {
        user: null as any,
        session: null,
        error: error instanceof Error ? error.message : "Error desconocido",
      };
    }
  }

  // Registro
  static async register(credentials: RegisterCredentials): Promise<AuthResponse> {
    if (process.env.NODE_ENV === "development") {
      logger.debug(
        {
          email: credentials.email,
          userType: credentials.userType,
        },
        "Register called"
      );
    }

    if (!isDatabaseConfigured) {
      if (process.env.NODE_ENV === "development") {
        logger.warn({}, "Database not configured, using mock");
      }
      return MockAuthService.register(credentials);
    }

    try {
      if (process.env.NODE_ENV === "development") {
        logger.debug({ email: credentials.email }, "Calling register endpoint");
      }

      const data = await httpService.post("/api/auth/register", credentials, {
        requireAuth: false,
      });

      if (!data.success) {
        logger.warn({ error: data.error }, "Register failed");
        return {
          user: null as any,
          session: null,
          error: data.error || "Error al registrarse",
        };
      }

      // El token se guarda automáticamente en cookie HttpOnly por el servidor
      // No necesitamos guardar nada en localStorage

      const authUser: AuthUser = {
        id: data.data.user.id,
        email: data.data.user.email,
        role: data.data.user.role as UserRole,
        profile: undefined,
        hasCompletedPurchase: data.data.user.hasCompletedPurchase || false,
        purchaseDate: data.data.user.purchaseDate,
        membershipId: data.data.user.membershipId,
      };

      if (process.env.NODE_ENV === "development") {
        logger.info(
          { userId: authUser.id, email: authUser.email },
          "Register completed successfully"
        );
      }

      return {
        user: authUser,
        session: { access_token: data.data.accessToken },
      };
    } catch (error) {
      logger.error(
        {
          error: error instanceof Error ? error.message : String(error),
        },
        "Register exception"
      );
      return {
        user: null as any,
        session: null,
        error: error instanceof Error ? error.message : "Error desconocido",
      };
    }
  }

  // Cerrar sesión
  static async logout(): Promise<{ error?: string }> {
    if (!isDatabaseConfigured) {
      return MockAuthService.logout();
    }

    try {
      // Llamar al endpoint de logout para limpiar la cookie HttpOnly en el servidor
      if (typeof window !== "undefined") {
        try {
          await httpService.post("/api/auth/logout", {}, { requireAuth: true });
        } catch (error) {
          // Si falla, continuar con la limpieza local
          console.warn("Error al llamar endpoint de logout:", error);
        }

        // Limpiar cualquier dato local que pueda quedar
        localStorage.removeItem("accessToken");
        localStorage.removeItem("user");
      }

      return {};
    } catch (error) {
      return { error: error instanceof Error ? error.message : "Error desconocido" };
    }
  }

  // Verificar si el usuario está autenticado
  static async isAuthenticated(): Promise<boolean> {
    if (!isDatabaseConfigured) {
      return MockAuthService.isAuthenticated();
    }

    try {
      // En una implementación real, verificarías el token JWT
      return false;
    } catch (error) {
      return false;
    }
  }

  // Obtener sesión actual
  static async getSession() {
    if (!isDatabaseConfigured) {
      return MockAuthService.getSession();
    }

    try {
      // En una implementación real, verificarías el token JWT
      return null;
    } catch (error) {
      return null;
    }
  }

  // Generar ID personalizado
  private static async generateCustomId(role: UserRole): Promise<string> {
    const sequence = await prisma.userIdSequence.findUnique({
      where: { rolePrefix: role },
    });

    if (!sequence) {
      throw new Error(`Secuencia no encontrada para el rol: ${role}`);
    }

    const newNumber = sequence.lastNumber + 1;
    const customId = `${role}-${newNumber.toString().padStart(6, "0")}`;

    await prisma.userIdSequence.update({
      where: { rolePrefix: role },
      data: { lastNumber: newNumber },
    });

    return customId;
  }
}
