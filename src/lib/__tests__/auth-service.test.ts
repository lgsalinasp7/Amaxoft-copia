/**
 * Tests unitarios para auth.ts - AuthService
 * Valida autenticacion, login, registro, logout
 */

// Mocks ANTES de importar el modulo
jest.mock("../http", () => ({
  httpService: {
    get: jest.fn(),
    post: jest.fn(),
  },
}));

jest.mock("../logger", () => ({
  logger: {
    error: jest.fn(),
    warn: jest.fn(),
    info: jest.fn(),
    debug: jest.fn(),
  },
}));

jest.mock("../auth-mock", () => ({
  MockAuthService: {
    getCurrentUser: jest.fn(),
    login: jest.fn(),
    register: jest.fn(),
    logout: jest.fn(),
    isAuthenticated: jest.fn(),
    getSession: jest.fn(),
  },
}));

jest.mock("../user-transformers", () => ({
  transformUserToAuthUser: jest.fn((user) => ({
    id: user.id,
    email: user.email,
    name: user.name || `${user.firstName} ${user.lastName}`,
    firstName: user.firstName,
    lastName: user.lastName,
    role: user.role,
    customId: user.customId,
    hasCompletedPurchase: user.hasCompletedPurchase,
    profilePhoto: user.profilePhoto,
    image: user.image,
    currentMembershipId: user.currentMembershipId,
    companyName: user.companyName,
    purchaseDate: user.purchaseDate,
    membershipId: user.membershipId,
    phone: user.phone,
  })),
}));

import { AuthService } from "../auth";
import { httpService } from "../http";
import { transformUserToAuthUser } from "../user-transformers";

describe("AuthService", () => {
  const mockUser = {
    id: "user-123",
    email: "test@example.com",
    firstName: "Test",
    lastName: "User",
    name: "Test User",
    role: "USST",
    customId: "USST-001",
    hasCompletedPurchase: true,
    profilePhoto: null,
    image: null,
    currentMembershipId: null,
    companyName: null,
    purchaseDate: null,
    membershipId: null,
    phone: "3001234567",
  };

  beforeEach(() => {
    jest.clearAllMocks();
  });

  describe("getCurrentUser", () => {
    it("debe retornar usuario autenticado cuando API responde exitosamente", async () => {
      (httpService.get as jest.Mock).mockResolvedValue({
        success: true,
        data: { user: mockUser },
      });

      const result = await AuthService.getCurrentUser();

      expect(httpService.get).toHaveBeenCalledWith("/api/auth/me", { requireAuth: true });
      expect(transformUserToAuthUser).toHaveBeenCalledWith(mockUser);
      expect(result).toBeTruthy();
      expect(result?.email).toBe(mockUser.email);
    });

    it("debe retornar null cuando API responde sin success", async () => {
      (httpService.get as jest.Mock).mockResolvedValue({
        success: false,
        error: "No autenticado",
      });

      const result = await AuthService.getCurrentUser();

      expect(result).toBeNull();
    });

    it("debe retornar null cuando API retorna 401", async () => {
      (httpService.get as jest.Mock).mockRejectedValue({
        statusCode: 401,
        errorCode: "UNAUTHORIZED",
      });

      const result = await AuthService.getCurrentUser();

      expect(result).toBeNull();
    });

    it("debe retornar null y loguear cuando hay error diferente a 401", async () => {
      (httpService.get as jest.Mock).mockRejectedValue({
        statusCode: 500,
        error: "Error interno",
      });

      const result = await AuthService.getCurrentUser();

      expect(result).toBeNull();
    });
  });

  describe("login", () => {
    const credentials = {
      email: "test@example.com",
      password: "Test1234",
    };

    it("debe autenticar usuario exitosamente", async () => {
      (httpService.post as jest.Mock).mockResolvedValue({
        success: true,
        data: { user: mockUser, accessToken: "token-123" },
      });

      const result = await AuthService.login(credentials);

      expect(httpService.post).toHaveBeenCalledWith("/api/auth/login", credentials, {
        requireAuth: false,
      });
      expect(result.user).toBeTruthy();
      expect(result.error).toBeUndefined();
    });

    it("debe retornar error cuando credenciales son invalidas", async () => {
      (httpService.post as jest.Mock).mockResolvedValue({
        success: false,
        error: "Credenciales invalidas",
      });

      const result = await AuthService.login(credentials);

      expect(result.user).toBeNull();
      expect(result.error).toBe("Credenciales invalidas");
    });

    it("debe manejar excepcion de red", async () => {
      (httpService.post as jest.Mock).mockRejectedValue(new Error("Network error"));

      const result = await AuthService.login(credentials);

      expect(result.user).toBeNull();
      expect(result.error).toBe("Network error");
    });

    it("debe manejar excepcion desconocida", async () => {
      (httpService.post as jest.Mock).mockRejectedValue("unknown error");

      const result = await AuthService.login(credentials);

      expect(result.user).toBeNull();
      expect(result.error).toBe("Error desconocido");
    });
  });

  describe("register", () => {
    const registerData = {
      email: "new@example.com",
      password: "Test1234",
      confirmPassword: "Test1234",
      phone: "3001234567",
      acceptDataPolicy: true,
      acceptTerms: true,
    };

    it("debe registrar usuario exitosamente", async () => {
      (httpService.post as jest.Mock).mockResolvedValue({
        success: true,
        data: { user: mockUser, accessToken: "token-123" },
      });

      const result = await AuthService.register(registerData);

      expect(httpService.post).toHaveBeenCalledWith("/api/auth/register", registerData, {
        requireAuth: false,
      });
      expect(result.user).toBeTruthy();
      expect(result.error).toBeUndefined();
    });

    it("debe retornar error cuando email ya existe", async () => {
      (httpService.post as jest.Mock).mockResolvedValue({
        success: false,
        error: "El email ya esta registrado",
      });

      const result = await AuthService.register(registerData);

      expect(result.user).toBeNull();
      expect(result.error).toBe("El email ya esta registrado");
    });

    it("debe manejar error EMAIL_EXISTS con datos adicionales", async () => {
      (httpService.post as jest.Mock).mockRejectedValue({
        error: "El email ya esta registrado",
        errorCode: "EMAIL_EXISTS",
        statusCode: 409,
        hasPassword: true,
        options: ["login", "recover"],
        existingUser: { email: registerData.email },
      });

      const result = await AuthService.register(registerData);

      // En catch, el registro retorna un user placeholder con email del intento
      expect(result.user).toEqual(
        expect.objectContaining({ id: "", email: registerData.email })
      );
      expect(result.error).toContain("email");
    });

    it("debe manejar excepcion con estructura de objeto", async () => {
      (httpService.post as jest.Mock).mockRejectedValue({
        error: "Error del servidor",
        statusCode: 500,
      });

      const result = await AuthService.register(registerData);

      // En catch, retorna user placeholder en vez de null
      expect(result.user).toEqual(
        expect.objectContaining({ id: "", email: registerData.email })
      );
      expect(result.error).toBe("Error del servidor");
    });

    it("debe manejar excepcion con mensaje directo", async () => {
      (httpService.post as jest.Mock).mockRejectedValue({
        message: "Mensaje de error",
      });

      const result = await AuthService.register(registerData);

      expect(result.user).toEqual(
        expect.objectContaining({ id: "", email: registerData.email })
      );
      expect(result.error).toBe("Mensaje de error");
    });

    it("debe manejar Error instance", async () => {
      (httpService.post as jest.Mock).mockRejectedValue(new Error("Error nativo"));

      const result = await AuthService.register(registerData);

      expect(result.user).toEqual(
        expect.objectContaining({ id: "", email: registerData.email })
      );
      expect(result.error).toBe("Error nativo");
    });

    it("debe manejar string como error", async () => {
      (httpService.post as jest.Mock).mockRejectedValue("Error string");

      const result = await AuthService.register(registerData);

      expect(result.user).toEqual(
        expect.objectContaining({ id: "", email: registerData.email })
      );
      expect(result.error).toBe("Error string");
    });
  });

  describe("logout", () => {
    it("debe cerrar sesion exitosamente", async () => {
      (httpService.post as jest.Mock).mockResolvedValue({ success: true });

      const result = await AuthService.logout();

      expect(httpService.post).toHaveBeenCalledWith("/api/auth/logout", {}, { requireAuth: true });
      expect(result.error).toBeUndefined();
    });

    it("debe manejar error de logout gracefully", async () => {
      (httpService.post as jest.Mock).mockRejectedValue(new Error("Logout failed"));

      // Logout no deberia fallar aunque el endpoint falle
      const result = await AuthService.logout();

      // No deberia retornar error (graceful degradation)
      expect(result).toEqual({});
    });
  });

  describe("isAuthenticated", () => {
    it("debe retornar true cuando hay usuario autenticado", async () => {
      (httpService.get as jest.Mock).mockResolvedValue({
        success: true,
        data: { user: mockUser },
      });

      const result = await AuthService.isAuthenticated();

      expect(result).toBe(true);
    });

    it("debe retornar false cuando no hay usuario", async () => {
      (httpService.get as jest.Mock).mockResolvedValue({
        success: false,
      });

      const result = await AuthService.isAuthenticated();

      expect(result).toBe(false);
    });

    it("debe retornar false cuando hay error", async () => {
      (httpService.get as jest.Mock).mockRejectedValue(new Error("Error"));

      const result = await AuthService.isAuthenticated();

      expect(result).toBe(false);
    });
  });

  describe("getSession", () => {
    it("debe retornar sesion con usuario cuando esta autenticado", async () => {
      (httpService.get as jest.Mock).mockResolvedValue({
        success: true,
        data: { user: mockUser },
      });

      const result = await AuthService.getSession();

      expect(result).toBeTruthy();
      expect(result?.user).toBeTruthy();
    });

    it("debe retornar null cuando no hay usuario", async () => {
      (httpService.get as jest.Mock).mockResolvedValue({
        success: false,
      });

      const result = await AuthService.getSession();

      expect(result).toBeNull();
    });

    it("debe retornar null cuando hay error", async () => {
      (httpService.get as jest.Mock).mockRejectedValue(new Error("Error"));

      const result = await AuthService.getSession();

      expect(result).toBeNull();
    });
  });
});
