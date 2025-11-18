import { renderHook, act, waitFor } from "@testing-library/react";
import { useAuthStore } from "../auth-store";
import { AuthService } from "@/lib/auth";
import { UserType, DocumentType } from "@/types/auth";
import { UserRole } from "@prisma/client";

// Mock del AuthService
jest.mock("@/lib/auth", () => ({
  AuthService: {
    login: jest.fn(),
    register: jest.fn(),
    logout: jest.fn(),
    getCurrentUser: jest.fn(),
  },
}));

describe("Auth Store", () => {
  beforeEach(() => {
    // Limpiar el store antes de cada test
    useAuthStore.setState({
      user: null,
      isLoading: false,
      isAuthenticated: false,
    });

    // Limpiar mocks
    jest.clearAllMocks();

    // Limpiar localStorage
    localStorage.clear();
  });

  describe("Estado Inicial", () => {
    it("debe tener valores iniciales correctos", () => {
      const { result } = renderHook(() => useAuthStore());

      expect(result.current.user).toBeNull();
      expect(result.current.isLoading).toBe(false);
      expect(result.current.isAuthenticated).toBe(false);
    });
  });

  describe("Login", () => {
    it("debe hacer login exitosamente", async () => {
      const mockUser = {
        id: "1",
        email: "test@example.com",
        name: "Test User",
        role: UserRole.USST,
      };

      // Mock de respuesta exitosa
      (AuthService.login as jest.Mock).mockResolvedValue({
        user: mockUser,
        session: { token: "fake-token" },
      });

      const { result } = renderHook(() => useAuthStore());

      let loginResult;
      await act(async () => {
        loginResult = await result.current.login({
          email: "test@example.com",
          password: "password123",
        });
      });

      expect(loginResult).toEqual({ success: true });
      expect(result.current.user).toEqual(mockUser);
      expect(result.current.isAuthenticated).toBe(true);
      expect(result.current.isLoading).toBe(false);
      expect(AuthService.login).toHaveBeenCalledWith({
        email: "test@example.com",
        password: "password123",
      });
    });

    it("debe manejar errores de login", async () => {
      // Mock de respuesta con error
      (AuthService.login as jest.Mock).mockResolvedValue({
        error: "Credenciales inválidas",
      });

      const { result } = renderHook(() => useAuthStore());

      let loginResult;
      await act(async () => {
        loginResult = await result.current.login({
          email: "test@example.com",
          password: "wrongpassword",
        });
      });

      expect(loginResult).toEqual({
        success: false,
        error: "Credenciales inválidas",
      });
      expect(result.current.user).toBeNull();
      expect(result.current.isAuthenticated).toBe(false);
      expect(result.current.isLoading).toBe(false);
    });

    it("debe establecer isLoading durante el login", async () => {
      let resolveLogin: any;
      (AuthService.login as jest.Mock).mockImplementation(
        () =>
          new Promise((resolve) => {
            resolveLogin = resolve;
          })
      );

      const { result } = renderHook(() => useAuthStore());

      act(() => {
        result.current.login({
          email: "test@example.com",
          password: "password123",
        });
      });

      // Verificar que isLoading es true durante la operación
      expect(result.current.isLoading).toBe(true);

      // Resolver el login
      await act(async () => {
        resolveLogin({
          user: { id: "1", email: "test@example.com" },
        });
      });

      expect(result.current.isLoading).toBe(false);
    });
  });

  describe("Register", () => {
    it("debe registrar usuario exitosamente", async () => {
      const mockUser = {
        id: "1",
        email: "newuser@example.com",
        name: "New User",
        role: UserRole.USST,
      };

      (AuthService.register as jest.Mock).mockResolvedValue({
        user: mockUser,
        session: { token: "fake-token" },
      });

      const { result } = renderHook(() => useAuthStore());

      let registerResult;
      await act(async () => {
        registerResult = await result.current.register({
          email: "newuser@example.com",
          password: "password123",
          confirmPassword: "password123",
          userType: UserType.NATURAL,
          fullName: "New User",
          documentType: DocumentType.CEDULA_CIUDADANIA as any,
          documentNumber: "123456789",
          acceptDataPolicy: true,
          acceptTerms: true,
          phone: "1234567890",
          address: "Test Address",
          city: "Test City",
          department: "Test Department",
        });
      });

      expect(registerResult).toEqual({ success: true });
      expect(result.current.user).toEqual(mockUser);
      expect(result.current.isAuthenticated).toBe(true);
    });

    it("debe manejar errores de registro", async () => {
      (AuthService.register as jest.Mock).mockResolvedValue({
        error: "El email ya está registrado",
      });

      const { result } = renderHook(() => useAuthStore());

      let registerResult;
      await act(async () => {
        registerResult = await result.current.register({
          email: "existing@example.com",
          password: "password123",
          confirmPassword: "password123",
          userType: UserType.NATURAL,
          fullName: "User",
          documentType: DocumentType.CEDULA_CIUDADANIA as any,
          documentNumber: "123456789",
          acceptDataPolicy: true,
          acceptTerms: true,
          phone: "1234567890",
          address: "Test Address",
          city: "Test City",
          department: "Test Department",
        });
      });

      expect(registerResult).toEqual({
        success: false,
        error: "El email ya está registrado",
      });
      expect(result.current.user).toBeNull();
      expect(result.current.isAuthenticated).toBe(false);
    });
  });

  describe("Logout", () => {
    it("debe hacer logout correctamente", async () => {
      // Setup: usuario logueado
      useAuthStore.setState({
        user: {
          id: "1",
          email: "test@example.com",
          name: "Test User",
          role: UserRole.USST,
        },
        isAuthenticated: true,
        isLoading: false,
      });

      (AuthService.logout as jest.Mock).mockResolvedValue(undefined);

      const { result } = renderHook(() => useAuthStore());

      await act(async () => {
        await result.current.logout();
      });

      expect(result.current.user).toBeNull();
      expect(result.current.isAuthenticated).toBe(false);
      expect(result.current.isLoading).toBe(false);
      expect(AuthService.logout).toHaveBeenCalled();
    });

    it("debe manejar errores durante logout", async () => {
      useAuthStore.setState({
        user: { id: "1", email: "test@example.com", name: "Test", role: UserRole.USST },
        isAuthenticated: true,
      });

      (AuthService.logout as jest.Mock).mockRejectedValue(new Error("Network error"));

      const { result } = renderHook(() => useAuthStore());

      await act(async () => {
        await result.current.logout();
      });

      // Aunque haya error, debe limpiar el estado
      expect(result.current.isLoading).toBe(false);
    });
  });

  describe("setUser", () => {
    it("debe actualizar el usuario", () => {
      const { result } = renderHook(() => useAuthStore());

      const newUser = {
        id: "1",
        email: "test@example.com",
        name: "Test User",
        role: UserRole.USST,
      };

      act(() => {
        result.current.setUser(newUser);
      });

      expect(result.current.user).toEqual(newUser);
      expect(result.current.isAuthenticated).toBe(true);
    });

    it("debe limpiar el usuario cuando se pasa null", () => {
      // Setup: usuario logueado
      useAuthStore.setState({
        user: { id: "1", email: "test@example.com", name: "Test", role: UserRole.USST },
        isAuthenticated: true,
      });

      const { result } = renderHook(() => useAuthStore());

      act(() => {
        result.current.setUser(null);
      });

      expect(result.current.user).toBeNull();
      expect(result.current.isAuthenticated).toBe(false);
    });
  });

  describe("setLoading", () => {
    it("debe actualizar el estado de loading", () => {
      const { result } = renderHook(() => useAuthStore());

      act(() => {
        result.current.setLoading(true);
      });

      expect(result.current.isLoading).toBe(true);

      act(() => {
        result.current.setLoading(false);
      });

      expect(result.current.isLoading).toBe(false);
    });
  });

  describe("checkAuth", () => {
    it("debe verificar autenticación exitosamente", async () => {
      const mockUser = {
        id: "1",
        email: "test@example.com",
        name: "Test User",
        role: UserRole.USST,
      };

      (AuthService.getCurrentUser as jest.Mock).mockResolvedValue(mockUser);

      const { result } = renderHook(() => useAuthStore());

      await act(async () => {
        await result.current.checkAuth();
      });

      expect(result.current.user).toEqual(mockUser);
      expect(result.current.isAuthenticated).toBe(true);
      expect(result.current.isLoading).toBe(false);
    });

    it("debe manejar usuario no autenticado", async () => {
      (AuthService.getCurrentUser as jest.Mock).mockResolvedValue(null);

      const { result } = renderHook(() => useAuthStore());

      await act(async () => {
        await result.current.checkAuth();
      });

      expect(result.current.user).toBeNull();
      expect(result.current.isAuthenticated).toBe(false);
      expect(result.current.isLoading).toBe(false);
    });

    it("debe manejar errores al verificar autenticación", async () => {
      (AuthService.getCurrentUser as jest.Mock).mockRejectedValue(new Error("Network error"));

      const { result } = renderHook(() => useAuthStore());

      await act(async () => {
        await result.current.checkAuth();
      });

      expect(result.current.user).toBeNull();
      expect(result.current.isAuthenticated).toBe(false);
      expect(result.current.isLoading).toBe(false);
    });
  });

  describe("Persistencia", () => {
    it("debe persistir usuario en localStorage", async () => {
      const mockUser = {
        id: "1",
        email: "test@example.com",
        name: "Test User",
        role: UserRole.USST,
      };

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

      // Verificar que se guardó en localStorage
      const stored = localStorage.getItem("auth-storage");
      expect(stored).toBeTruthy();

      const parsed = JSON.parse(stored!);
      expect(parsed.state.user).toEqual(mockUser);
      expect(parsed.state.isAuthenticated).toBe(true);
    });

    it("no debe persistir isLoading", async () => {
      const mockUser = {
        id: "1",
        email: "test@example.com",
        name: "Test User",
        role: UserRole.USST,
      };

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

      const stored = localStorage.getItem("auth-storage");
      const parsed = JSON.parse(stored!);

      // isLoading no debe estar en el objeto persistido
      expect(parsed.state.isLoading).toBeUndefined();
    });
  });
});
