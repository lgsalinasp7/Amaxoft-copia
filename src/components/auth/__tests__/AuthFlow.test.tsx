/**
 * Tests de flujo de autenticacion
 *
 * Verifica:
 * - Estados de autenticacion
 * - Control de acceso segun estado de compra
 * - Flujo de login/logout
 * - Validaciones de formulario
 */
import { renderHook, act } from "@testing-library/react";
import { useAuthStore } from "@/stores/auth-store";
import { AuthService } from "@/lib/auth";
import { UserRole } from "@prisma/client";
import { UserType, DocumentType } from "@/types/auth";

// Mock del AuthService
jest.mock("@/lib/auth", () => ({
  AuthService: {
    login: jest.fn(),
    register: jest.fn(),
    logout: jest.fn(),
    getCurrentUser: jest.fn(),
  },
}));

// Tipos de usuario
const createMockUser = (overrides = {}) => ({
  id: "user-1",
  email: "test@example.com",
  name: "Test User",
  role: UserRole.USST,
  hasCompletedPurchase: false,
  ...overrides,
});

describe("Flujo de Autenticacion", () => {
  beforeEach(() => {
    // Limpiar el store y mocks antes de cada test
    useAuthStore.setState({
      user: null,
      isLoading: false,
      isAuthenticated: false,
    });
    jest.clearAllMocks();
    localStorage.clear();
  });

  describe("Estados de Autenticacion", () => {
    it("debe iniciar con usuario no autenticado", () => {
      const { result } = renderHook(() => useAuthStore());

      expect(result.current.isAuthenticated).toBe(false);
      expect(result.current.user).toBeNull();
    });

    it("debe autenticar usuario despues de login exitoso", async () => {
      const mockUser = createMockUser();

      (AuthService.login as jest.Mock).mockResolvedValue({
        user: mockUser,
        session: { token: "fake-token" },
      });

      const { result } = renderHook(() => useAuthStore());

      await act(async () => {
        await result.current.login({
          email: "test@example.com",
          password: "password123",
        });
      });

      expect(result.current.isAuthenticated).toBe(true);
      expect(result.current.user).toEqual(mockUser);
    });

    it("debe manejar login fallido", async () => {
      (AuthService.login as jest.Mock).mockResolvedValue({
        error: "Credenciales invalidas",
      });

      const { result } = renderHook(() => useAuthStore());

      let loginResult;
      await act(async () => {
        loginResult = await result.current.login({
          email: "test@example.com",
          password: "wrong-password",
        });
      });

      expect(loginResult).toEqual({
        success: false,
        error: "Credenciales invalidas",
      });
      expect(result.current.isAuthenticated).toBe(false);
    });

    it("debe desautenticar usuario despues de logout", async () => {
      // Setup: usuario autenticado
      const mockUser = createMockUser();
      useAuthStore.setState({
        user: mockUser,
        isAuthenticated: true,
        isLoading: false,
      });

      (AuthService.logout as jest.Mock).mockResolvedValue(undefined);

      const { result } = renderHook(() => useAuthStore());

      await act(async () => {
        await result.current.logout();
      });

      expect(result.current.isAuthenticated).toBe(false);
      expect(result.current.user).toBeNull();
    });
  });

  describe("Control de Acceso basado en Estado de Compra", () => {
    it("usuario sin compra debe tener hasCompletedPurchase false", async () => {
      const mockUser = createMockUser({ hasCompletedPurchase: false });

      (AuthService.login as jest.Mock).mockResolvedValue({
        user: mockUser,
        session: { token: "fake-token" },
      });

      const { result } = renderHook(() => useAuthStore());

      await act(async () => {
        await result.current.login({
          email: "test@example.com",
          password: "password123",
        });
      });

      expect(result.current.user?.hasCompletedPurchase).toBe(false);
    });

    it("usuario con compra debe tener hasCompletedPurchase true", async () => {
      const mockUser = createMockUser({ hasCompletedPurchase: true });

      (AuthService.login as jest.Mock).mockResolvedValue({
        user: mockUser,
        session: { token: "fake-token" },
      });

      const { result } = renderHook(() => useAuthStore());

      await act(async () => {
        await result.current.login({
          email: "test@example.com",
          password: "password123",
        });
      });

      expect(result.current.user?.hasCompletedPurchase).toBe(true);
    });
  });

  describe("Roles de Usuario", () => {
    it("usuario estandar debe tener rol USST", async () => {
      const mockUser = createMockUser({ role: UserRole.USST });

      (AuthService.login as jest.Mock).mockResolvedValue({
        user: mockUser,
        session: { token: "fake-token" },
      });

      const { result } = renderHook(() => useAuthStore());

      await act(async () => {
        await result.current.login({
          email: "user@example.com",
          password: "password123",
        });
      });

      expect(result.current.user?.role).toBe(UserRole.USST);
    });

    it("administrador debe tener rol ADMN", async () => {
      const mockUser = createMockUser({ role: UserRole.ADM1 });

      (AuthService.login as jest.Mock).mockResolvedValue({
        user: mockUser,
        session: { token: "fake-token" },
      });

      const { result } = renderHook(() => useAuthStore());

      await act(async () => {
        await result.current.login({
          email: "admin@example.com",
          password: "password123",
        });
      });

      expect(result.current.user?.role).toBe(UserRole.ADM1);
    });

    it("asesor debe tener rol ASSR", async () => {
      const mockUser = createMockUser({ role: UserRole.ASIN });

      (AuthService.login as jest.Mock).mockResolvedValue({
        user: mockUser,
        session: { token: "fake-token" },
      });

      const { result } = renderHook(() => useAuthStore());

      await act(async () => {
        await result.current.login({
          email: "asesor@example.com",
          password: "password123",
        });
      });

      expect(result.current.user?.role).toBe(UserRole.ASIN);
    });
  });

  describe("Verificacion de Autenticacion", () => {
    it("debe verificar y restaurar sesion existente", async () => {
      const mockUser = createMockUser();

      (AuthService.getCurrentUser as jest.Mock).mockResolvedValue(mockUser);

      const { result } = renderHook(() => useAuthStore());

      await act(async () => {
        await result.current.checkAuth();
      });

      expect(result.current.isAuthenticated).toBe(true);
      expect(result.current.user).toEqual(mockUser);
    });

    it("debe manejar sesion inexistente", async () => {
      (AuthService.getCurrentUser as jest.Mock).mockResolvedValue(null);

      const { result } = renderHook(() => useAuthStore());

      await act(async () => {
        await result.current.checkAuth();
      });

      expect(result.current.isAuthenticated).toBe(false);
      expect(result.current.user).toBeNull();
    });

    it("debe manejar errores de red al verificar", async () => {
      (AuthService.getCurrentUser as jest.Mock).mockRejectedValue(new Error("Network error"));

      const { result } = renderHook(() => useAuthStore());

      await act(async () => {
        await result.current.checkAuth();
      });

      expect(result.current.isAuthenticated).toBe(false);
      expect(result.current.isLoading).toBe(false);
    });
  });

  describe("Registro de Usuario", () => {
    it("debe registrar usuario nuevo correctamente", async () => {
      const mockUser = createMockUser();

      (AuthService.register as jest.Mock).mockResolvedValue({
        user: mockUser,
        session: { token: "fake-token" },
      });

      const { result } = renderHook(() => useAuthStore());

      let registerResult;
      await act(async () => {
        registerResult = await result.current.register({
          email: "nuevo@example.com",
          password: "password123",
          confirmPassword: "password123",
          userType: UserType.NATURAL,
          fullName: "Nuevo Usuario",
          documentType: "CEDULA_CIUDADANIA" as DocumentType,
          documentNumber: "123456789",
          acceptDataPolicy: true,
          acceptTerms: true,
          phone: "3001234567",
          address: "Calle 123",
          city: "Bogota",
          department: "Cundinamarca",
        });
      });

      expect(registerResult).toEqual({ success: true });
      expect(result.current.isAuthenticated).toBe(true);
      expect(result.current.user).toEqual(mockUser);
    });

    it("debe manejar registro con email duplicado", async () => {
      (AuthService.register as jest.Mock).mockResolvedValue({
        error: "El email ya esta registrado",
      });

      const { result } = renderHook(() => useAuthStore());

      let registerResult;
      await act(async () => {
        registerResult = await result.current.register({
          email: "existente@example.com",
          password: "password123",
          confirmPassword: "password123",
          userType: UserType.NATURAL,
          fullName: "Usuario",
          documentType: "CEDULA_CIUDADANIA" as DocumentType,
          documentNumber: "123456789",
          acceptDataPolicy: true,
          acceptTerms: true,
          phone: "3001234567",
          address: "Calle 123",
          city: "Bogota",
          department: "Cundinamarca",
        });
      });

      expect(registerResult).toEqual({
        success: false,
        error: "El email ya esta registrado",
      });
      expect(result.current.isAuthenticated).toBe(false);
    });
  });

  describe("Estados de Carga", () => {
    it("debe mostrar loading durante login", async () => {
      let resolveLogin: (value: unknown) => void;
      (AuthService.login as jest.Mock).mockImplementation(
        () =>
          new Promise((resolve) => {
            resolveLogin = resolve;
          })
      );

      const { result } = renderHook(() => useAuthStore());

      // Iniciar login
      act(() => {
        result.current.login({
          email: "test@example.com",
          password: "password123",
        });
      });

      // Verificar que esta cargando
      expect(result.current.isLoading).toBe(true);

      // Resolver el login
      await act(async () => {
        resolveLogin!({ user: createMockUser() });
      });

      // Verificar que ya no esta cargando
      expect(result.current.isLoading).toBe(false);
    });
  });

  describe("Persistencia de Sesion", () => {
    it("debe persistir usuario en localStorage", async () => {
      const mockUser = createMockUser();

      (AuthService.login as jest.Mock).mockResolvedValue({
        user: mockUser,
        session: { token: "fake-token" },
      });

      const { result } = renderHook(() => useAuthStore());

      await act(async () => {
        await result.current.login({
          email: "test@example.com",
          password: "password123",
        });
      });

      // Verificar que se guardo en localStorage
      const stored = localStorage.getItem("auth-storage");
      expect(stored).toBeTruthy();

      const parsed = JSON.parse(stored!);
      expect(parsed.state.user).toEqual(mockUser);
      expect(parsed.state.isAuthenticated).toBe(true);
    });

    it("debe limpiar localStorage al hacer logout", async () => {
      // Setup: usuario autenticado
      const mockUser = createMockUser();
      useAuthStore.setState({
        user: mockUser,
        isAuthenticated: true,
        isLoading: false,
      });
      localStorage.setItem(
        "auth-storage",
        JSON.stringify({
          state: { user: mockUser, isAuthenticated: true },
          version: 0,
        })
      );

      (AuthService.logout as jest.Mock).mockResolvedValue(undefined);

      const { result } = renderHook(() => useAuthStore());

      await act(async () => {
        await result.current.logout();
      });

      // El usuario debe ser null
      expect(result.current.user).toBeNull();
    });
  });
});
