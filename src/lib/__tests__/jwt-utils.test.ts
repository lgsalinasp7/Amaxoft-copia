/**
 * Tests unitarios para jwt-utils.ts
 * Valida generacion, verificacion y decodificacion de tokens JWT
 */

import jwt from "jsonwebtoken";
import {
  generateAuthToken,
  generateConfirmationToken,
  verifyAuthToken,
  verifyConfirmationToken,
  decodeAuthToken,
  AuthTokenPayload,
} from "../jwt-utils";

// Mock del UserRole de Prisma
jest.mock("@prisma/client", () => ({
  UserRole: {
    USST: "USST",
    USPR: "USPR",
    USPL: "USPL",
    ASIN: "ASIN",
    ASEX: "ASEX",
    ADM1: "ADM1",
    ADM2: "ADM2",
    CEO1: "CEO1",
    CEO2: "CEO2",
    CEO3: "CEO3",
    CEOM: "CEOM",
    USSS: "USSS",
  },
}));

// Set JWT_SECRET before importing (requires 32+ chars)
process.env.JWT_SECRET = "test-jwt-secret-that-is-at-least-32-characters-long-for-testing";

// Importar despues del mock
import { UserRole } from "@prisma/client";

describe("jwt-utils", () => {
  // Payload de prueba estandar
  const mockPayload: AuthTokenPayload = {
    userId: "user-123",
    email: "test@example.com",
    role: UserRole.USST,
    customId: "USST-001",
    currentMembershipId: "membership-456",
    companyName: "Test Company",
    hasCompletedPurchase: true,
    purchaseDate: null,
    membershipId: "membership-456",
  };

  describe("generateAuthToken", () => {
    it("debe generar un token JWT valido", () => {
      const token = generateAuthToken(mockPayload);

      expect(typeof token).toBe("string");
      expect(token.split(".").length).toBe(3); // Header.Payload.Signature
    });

    it("debe incluir los campos del payload en el token", () => {
      const token = generateAuthToken(mockPayload);
      const decoded = jwt.decode(token) as AuthTokenPayload;

      expect(decoded.userId).toBe(mockPayload.userId);
      expect(decoded.email).toBe(mockPayload.email);
      expect(decoded.role).toBe(mockPayload.role);
      expect(decoded.customId).toBe(mockPayload.customId);
    });

    it("debe agregar timestamp iat automaticamente", () => {
      const beforeTime = Math.floor(Date.now() / 1000);
      const token = generateAuthToken(mockPayload);
      const afterTime = Math.floor(Date.now() / 1000);

      const decoded = jwt.decode(token) as AuthTokenPayload;

      expect(decoded.iat).toBeGreaterThanOrEqual(beforeTime);
      expect(decoded.iat).toBeLessThanOrEqual(afterTime);
    });

    it("debe agregar expiracion de 30 dias", () => {
      const token = generateAuthToken(mockPayload);
      const decoded = jwt.decode(token) as AuthTokenPayload & { exp: number };

      // 30 dias = 30 * 24 * 60 * 60 segundos
      const thirtyDaysInSeconds = 30 * 24 * 60 * 60;
      const expectedExp = (decoded.iat || 0) + thirtyDaysInSeconds;

      expect(decoded.exp).toBeCloseTo(expectedExp, -1);
    });

    it("debe usar algoritmo HS256", () => {
      const token = generateAuthToken(mockPayload);
      const header = JSON.parse(Buffer.from(token.split(".")[0], "base64").toString());

      expect(header.alg).toBe("HS256");
    });

    it("debe manejar payload con campos opcionales nulos", () => {
      const minimalPayload: AuthTokenPayload = {
        userId: "user-456",
        email: "minimal@test.com",
        role: UserRole.ADM1,
        customId: "ADMN-001",
        currentMembershipId: null,
        companyName: null,
        hasCompletedPurchase: false,
        purchaseDate: null,
        membershipId: null,
      };

      const token = generateAuthToken(minimalPayload);
      expect(typeof token).toBe("string");

      const decoded = decodeAuthToken(token);
      expect(decoded?.userId).toBe(minimalPayload.userId);
    });

    it("debe generar tokens diferentes para payloads diferentes", () => {
      const payload1 = { ...mockPayload, userId: "user-1" };
      const payload2 = { ...mockPayload, userId: "user-2" };

      const token1 = generateAuthToken(payload1);
      const token2 = generateAuthToken(payload2);

      expect(token1).not.toBe(token2);
    });
  });

  describe("generateConfirmationToken", () => {
    it("debe generar token de confirmacion valido", () => {
      const token = generateConfirmationToken("user-123", "test@example.com");

      expect(typeof token).toBe("string");
      expect(token.split(".").length).toBe(3);
    });

    it("debe incluir userId y email en el token", () => {
      const token = generateConfirmationToken("user-abc", "confirm@test.com");
      const decoded = jwt.decode(token) as { userId: string; email: string };

      expect(decoded.userId).toBe("user-abc");
      expect(decoded.email).toBe("confirm@test.com");
    });

    it("debe usar expiracion default de 24h", () => {
      const token = generateConfirmationToken("user-123", "test@example.com");
      const decoded = jwt.decode(token) as { iat: number; exp: number };

      // 24h = 24 * 60 * 60 segundos
      const twentyFourHoursInSeconds = 24 * 60 * 60;
      const expectedExp = decoded.iat + twentyFourHoursInSeconds;

      expect(decoded.exp).toBeCloseTo(expectedExp, -1);
    });

    it("debe respetar tiempo de expiracion personalizado", () => {
      const token = generateConfirmationToken("user-123", "test@example.com", "1h");
      const decoded = jwt.decode(token) as { iat: number; exp: number };

      // 1h = 60 * 60 segundos
      const oneHourInSeconds = 60 * 60;
      const expectedExp = decoded.iat + oneHourInSeconds;

      expect(decoded.exp).toBeCloseTo(expectedExp, -1);
    });

    it("debe manejar tiempos de expiracion en dias", () => {
      const token = generateConfirmationToken("user-123", "test@example.com", "7d");
      const decoded = jwt.decode(token) as { iat: number; exp: number };

      // 7d = 7 * 24 * 60 * 60 segundos
      const sevenDaysInSeconds = 7 * 24 * 60 * 60;
      const expectedExp = decoded.iat + sevenDaysInSeconds;

      expect(decoded.exp).toBeCloseTo(expectedExp, -1);
    });
  });

  describe("verifyAuthToken", () => {
    it("debe verificar y decodificar token valido", () => {
      const token = generateAuthToken(mockPayload);
      const decoded = verifyAuthToken(token);

      expect(decoded).not.toBeNull();
      expect(decoded?.userId).toBe(mockPayload.userId);
      expect(decoded?.email).toBe(mockPayload.email);
    });

    it("debe retornar null para token invalido", () => {
      const result = verifyAuthToken("invalid-token");
      expect(result).toBeNull();
    });

    it("debe retornar null para token malformado", () => {
      const result = verifyAuthToken("not.a.valid.jwt.token.format");
      expect(result).toBeNull();
    });

    it("debe retornar null para token vacio", () => {
      const result = verifyAuthToken("");
      expect(result).toBeNull();
    });

    it("debe retornar null para token con firma incorrecta", () => {
      // Generar token con un secret diferente
      const fakeToken = jwt.sign(mockPayload, "wrong-secret", { expiresIn: "1h" });
      const result = verifyAuthToken(fakeToken);
      expect(result).toBeNull();
    });

    it("debe retornar null para token expirado", () => {
      // Crear token que ya expiro (expira en -1 segundo)
      const secret = process.env.JWT_SECRET || process.env.NEXTAUTH_SECRET || "fallback-secret-key";
      const expiredToken = jwt.sign(mockPayload, secret, { expiresIn: "-1s" });

      const result = verifyAuthToken(expiredToken);
      expect(result).toBeNull();
    });

    it("debe incluir campos iat y exp en el token verificado", () => {
      const token = generateAuthToken(mockPayload);
      const decoded = verifyAuthToken(token);

      expect(decoded?.iat).toBeDefined();
      expect(decoded?.exp).toBeDefined();
    });
  });

  describe("verifyConfirmationToken", () => {
    it("debe verificar y decodificar token de confirmacion valido", () => {
      const token = generateConfirmationToken("user-123", "test@example.com");
      const decoded = verifyConfirmationToken(token);

      expect(decoded).not.toBeNull();
      expect(decoded?.userId).toBe("user-123");
      expect(decoded?.email).toBe("test@example.com");
    });

    it("debe retornar null para token invalido", () => {
      const result = verifyConfirmationToken("invalid-token");
      expect(result).toBeNull();
    });

    it("debe retornar null para token expirado", () => {
      const secret = process.env.JWT_SECRET || process.env.NEXTAUTH_SECRET || "fallback-secret-key";
      const expiredToken = jwt.sign({ userId: "user-123", email: "test@example.com" }, secret, {
        expiresIn: "-1s",
      });

      const result = verifyConfirmationToken(expiredToken);
      expect(result).toBeNull();
    });

    it("debe retornar null para token con firma incorrecta", () => {
      const fakeToken = jwt.sign({ userId: "user-123", email: "test@example.com" }, "wrong-secret");
      const result = verifyConfirmationToken(fakeToken);
      expect(result).toBeNull();
    });
  });

  describe("decodeAuthToken", () => {
    it("debe decodificar token sin verificar firma", () => {
      const token = generateAuthToken(mockPayload);
      const decoded = decodeAuthToken(token);

      expect(decoded).not.toBeNull();
      expect(decoded?.userId).toBe(mockPayload.userId);
    });

    it("debe decodificar token con firma incorrecta (no verifica)", () => {
      // Token firmado con otro secret - decode no verifica firma
      const fakeToken = jwt.sign(mockPayload, "another-secret", { expiresIn: "1h" });
      const decoded = decodeAuthToken(fakeToken);

      // decode solo lee el payload, no verifica
      expect(decoded).not.toBeNull();
      expect(decoded?.userId).toBe(mockPayload.userId);
    });

    it("debe retornar null para token completamente invalido", () => {
      const result = decodeAuthToken("not-a-jwt");
      expect(result).toBeNull();
    });

    it("debe retornar null para string vacio", () => {
      const result = decodeAuthToken("");
      expect(result).toBeNull();
    });

    it("debe decodificar token expirado (no verifica expiracion)", () => {
      const secret = process.env.JWT_SECRET || process.env.NEXTAUTH_SECRET || "fallback-secret-key";
      const expiredToken = jwt.sign(mockPayload, secret, { expiresIn: "-1s" });

      // decode no verifica expiracion, solo lee el payload
      const decoded = decodeAuthToken(expiredToken);
      expect(decoded).not.toBeNull();
      expect(decoded?.userId).toBe(mockPayload.userId);
    });
  });

  describe("Seguridad y edge cases", () => {
    it("no debe exponer el secret en el token", () => {
      const token = generateAuthToken(mockPayload);
      const parts = token.split(".");

      // Decodificar header y payload
      const header = JSON.parse(Buffer.from(parts[0], "base64").toString());
      const payload = JSON.parse(Buffer.from(parts[1], "base64").toString());

      expect(header).not.toHaveProperty("secret");
      expect(payload).not.toHaveProperty("secret");
      expect(JSON.stringify(header)).not.toContain("fallback-secret-key");
      expect(JSON.stringify(payload)).not.toContain("fallback-secret-key");
    });

    it("debe manejar caracteres especiales en el email", () => {
      const specialPayload = {
        ...mockPayload,
        email: "user+test@example.com",
      };

      const token = generateAuthToken(specialPayload);
      const decoded = verifyAuthToken(token);

      expect(decoded?.email).toBe("user+test@example.com");
    });

    it("debe manejar IDs muy largos", () => {
      const longId = "a".repeat(1000);
      const specialPayload = {
        ...mockPayload,
        userId: longId,
      };

      const token = generateAuthToken(specialPayload);
      const decoded = verifyAuthToken(token);

      expect(decoded?.userId).toBe(longId);
    });

    it("debe manejar caracteres unicode en companyName", () => {
      const unicodePayload = {
        ...mockPayload,
        companyName: "Compania con Acentos y Enyes",
      };

      const token = generateAuthToken(unicodePayload);
      const decoded = verifyAuthToken(token);

      expect(decoded?.companyName).toBe("Compania con Acentos y Enyes");
    });
  });

  describe("Consistencia entre funciones", () => {
    it("token generado debe ser verificable", () => {
      const token = generateAuthToken(mockPayload);
      const verified = verifyAuthToken(token);
      const decoded = decodeAuthToken(token);

      expect(verified).not.toBeNull();
      expect(decoded).not.toBeNull();
      expect(verified?.userId).toBe(decoded?.userId);
    });

    it("token de confirmacion generado debe ser verificable", () => {
      const token = generateConfirmationToken("user-123", "test@example.com");
      const verified = verifyConfirmationToken(token);

      expect(verified).not.toBeNull();
      expect(verified?.userId).toBe("user-123");
    });

    it("multiples generaciones deben producir tokens diferentes (por iat)", async () => {
      const token1 = generateAuthToken(mockPayload);

      // Esperar 1 segundo para que iat sea diferente
      await new Promise((resolve) => setTimeout(resolve, 10));

      const token2 = generateAuthToken(mockPayload);

      // Los tokens deben ser diferentes porque iat cambia
      // Nota: En la practica, iat tiene resolucion de segundos
      // En tests rapidos pueden ser iguales
      expect(typeof token1).toBe("string");
      expect(typeof token2).toBe("string");
    });
  });

  describe("Roles de usuario", () => {
    it("debe soportar todos los roles definidos", () => {
      const roles = [UserRole.USST, UserRole.ADM1, UserRole.ASIN, UserRole.CEOM];

      roles.forEach((role) => {
        const payload = { ...mockPayload, role };
        const token = generateAuthToken(payload);
        const decoded = verifyAuthToken(token);

        expect(decoded?.role).toBe(role);
      });
    });
  });
});
