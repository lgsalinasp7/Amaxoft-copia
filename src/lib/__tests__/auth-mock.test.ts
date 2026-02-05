/**
 * Tests unitarios para auth-mock.ts
 * Valida servicio de autenticación mock para pruebas
 */

import { MockAuthService } from "../auth-mock";
import { UserRole } from "@prisma/client";

// Mock localStorage
const localStorageMock = (() => {
  let store: Record<string, string> = {};

  return {
    getItem: jest.fn((key: string) => store[key] || null),
    setItem: jest.fn((key: string, value: string) => {
      store[key] = value.toString();
    }),
    removeItem: jest.fn((key: string) => {
      delete store[key];
    }),
    clear: jest.fn(() => {
      store = {};
    }),
  };
})();

Object.defineProperty(window, "localStorage", {
  value: localStorageMock,
});

describe("MockAuthService", () => {
  beforeEach(() => {
    localStorageMock.clear();
    jest.clearAllMocks();
  });

  describe("getCurrentUser", () => {
    it("debe retornar null si no hay sesión", async () => {
      const user = await MockAuthService.getCurrentUser();
      expect(user).toBeNull();
    });

    it("debe retornar usuario si hay sesión", async () => {
      const mockUser = {
        id: "1",
        email: "test@example.com",
        role: UserRole.USST,
      };
      localStorageMock.setItem("mock-session", JSON.stringify(mockUser));

      const user = await MockAuthService.getCurrentUser();
      expect(user).toEqual(mockUser);
    });
  });

  describe("login", () => {
    it("debe autenticar usuario con credenciales válidas", async () => {
      const result = await MockAuthService.login({
        email: "visitante@amaxoft.com",
        password: "amaxoft2025",
      });

      expect(result.user).toBeTruthy();
      expect(result.user?.email).toBe("visitante@amaxoft.com");
      expect(result.error).toBeUndefined();
    });

    it("debe rechazar usuario no encontrado", async () => {
      const result = await MockAuthService.login({
        email: "noexiste@example.com",
        password: "amaxoft2025",
      });

      expect(result.user).toBeNull();
      expect(result.error).toBe("Usuario no encontrado");
    });

    it("debe rechazar contraseña incorrecta", async () => {
      const result = await MockAuthService.login({
        email: "visitante@amaxoft.com",
        password: "incorrecta",
      });

      expect(result.user).toBeNull();
      expect(result.error).toBe("Contraseña incorrecta");
    });
  });

  describe("register", () => {
    it("debe registrar nuevo usuario exitosamente", async () => {
      const result = await MockAuthService.register({
        email: "nuevo@example.com",
        password: "password123",
        confirmPassword: "password123",
        fullName: "Nuevo Usuario",
        phone: "+57 300 123 4567",
        userType: "NATURAL" as any,
        documentType: "CEDULA_CIUDADANIA" as any,
        documentNumber: "12345678",
        taxRegime: "SIMPLIFICADO" as any,
        acceptDataPolicy: true,
        acceptTerms: true,
      });

      expect(result.user).toBeTruthy();
      expect(result.user?.email).toBe("nuevo@example.com");
      expect(result.error).toBeUndefined();
    });

    it("debe rechazar si usuario ya existe", async () => {
      const result = await MockAuthService.register({
        email: "visitante@amaxoft.com",
        password: "password123",
        confirmPassword: "password123",
        fullName: "Usuario Existente",
        phone: "+57 300 123 4567",
        userType: "NATURAL" as any,
        documentType: "CEDULA_CIUDADANIA" as any,
        documentNumber: "12345678",
        taxRegime: "SIMPLIFICADO" as any,
        acceptDataPolicy: true,
        acceptTerms: true,
      });

      expect(result.user).toBeNull();
      expect(result.error).toBe("El usuario ya existe");
    });
  });

  describe("logout", () => {
    it("debe cerrar sesión exitosamente", async () => {
      localStorageMock.setItem("mock-session", JSON.stringify({ id: "1" }));

      const result = await MockAuthService.logout();

      expect(result.error).toBeUndefined();
      expect(localStorageMock.getItem("mock-session")).toBeNull();
    });
  });

  describe("isAuthenticated", () => {
    it("debe retornar false si no hay sesión", async () => {
      const isAuth = await MockAuthService.isAuthenticated();
      expect(isAuth).toBe(false);
    });

    it("debe retornar true si hay sesión", async () => {
      localStorageMock.setItem("mock-session", JSON.stringify({ id: "1" }));

      const isAuth = await MockAuthService.isAuthenticated();
      expect(isAuth).toBe(true);
    });
  });

  describe("getSession", () => {
    it("debe retornar null si no hay sesión", async () => {
      const session = await MockAuthService.getSession();
      expect(session).toBeNull();
    });

    it("debe retornar sesión si existe", async () => {
      const mockSession = { id: "1", email: "test@example.com" };
      localStorageMock.setItem("mock-session", JSON.stringify(mockSession));

      const session = await MockAuthService.getSession();
      expect(session).toEqual(mockSession);
    });
  });
});
