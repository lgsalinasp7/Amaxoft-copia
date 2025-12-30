/**
 * Tests unitarios para user-validation.ts
 * Valida datos de registro segun tipo de usuario
 */

import { validateUserRegistrationData, validateUserRegistrationResponse } from "../user-validation";
import { UserType } from "@/types/auth";
import { RegisterCredentials } from "@/types/auth";

jest.mock("next/server", () => ({
  NextResponse: {
    json: jest.fn((data, init) => ({
      status: init?.status || 200,
      json: async () => data,
    })),
  },
}));

describe("user-validation", () => {
  describe("validateUserRegistrationData", () => {
    describe("Persona Natural", () => {
      it("debe validar datos completos de persona natural", () => {
        const data: RegisterCredentials = {
          email: "test@example.com",
          password: "Test1234",
          confirmPassword: "Test1234",
          phone: "3001234567",
          userType: UserType.NATURAL,
          fullName: "Juan Garcia",
          documentNumber: "1234567890",
          acceptDataPolicy: true,
          acceptTerms: true,
        };

        const result = validateUserRegistrationData(data);
        expect(result).toBeNull();
      });

      it("debe rechazar si falta nombre completo", () => {
        const data: RegisterCredentials = {
          email: "test@example.com",
          password: "Test1234",
          fullName: "Juan Garcia",
          confirmPassword: "Test1234",
          phone: "3001234567",
          userType: UserType.NATURAL,
          documentNumber: "1234567890",
          acceptDataPolicy: true,
          acceptTerms: true,
        };

        const result = validateUserRegistrationData(data);
        expect(result).not.toBeNull();
        expect(result?.error).toContain("nombre completo");
        expect(result?.status).toBe(400);
      });

      it("debe rechazar si falta numero de documento", () => {
        const data: RegisterCredentials = {
          email: "test@example.com",
          password: "Test1234",
          confirmPassword: "Test1234",
          phone: "3001234567",
          userType: UserType.NATURAL,
          fullName: "Juan Garcia",
          acceptDataPolicy: true,
          acceptTerms: true,
        };

        const result = validateUserRegistrationData(data);
        expect(result).not.toBeNull();
        expect(result?.error).toContain("documento");
        expect(result?.status).toBe(400);
      });
    });

    describe("Persona Juridica", () => {
      it("debe validar datos completos de persona juridica", () => {
        const data: RegisterCredentials = {
          email: "test@example.com",
          password: "Test1234",
          fullName: "Juan Garcia",
          confirmPassword: "Test1234",
          phone: "3001234567",
          userType: UserType.JURIDICA,
          companyName: "Empresa Test S.A.S.",
          nit: "900123456-7",
          legalRepresentativeName: "Juan Garcia",
          acceptDataPolicy: true,
          acceptTerms: true,
        };

        const result = validateUserRegistrationData(data);
        expect(result).toBeNull();
      });

      it("debe rechazar si falta razon social", () => {
        const data: RegisterCredentials = {
          email: "test@example.com",
          password: "Test1234",
          fullName: "Juan Garcia",
          confirmPassword: "Test1234",
          phone: "3001234567",
          userType: UserType.JURIDICA,
          nit: "900123456-7",
          legalRepresentativeName: "Juan Garcia",
          acceptDataPolicy: true,
          acceptTerms: true,
        };

        const result = validateUserRegistrationData(data);
        expect(result).not.toBeNull();
        expect(result?.error).toContain("razón social");
        expect(result?.status).toBe(400);
      });

      it("debe rechazar si falta NIT", () => {
        const data: RegisterCredentials = {
          email: "test@example.com",
          password: "Test1234",
          fullName: "Juan Garcia",
          confirmPassword: "Test1234",
          phone: "3001234567",
          userType: UserType.JURIDICA,
          companyName: "Empresa Test S.A.S.",
          legalRepresentativeName: "Juan Garcia",
          acceptDataPolicy: true,
          acceptTerms: true,
        };

        const result = validateUserRegistrationData(data);
        expect(result).not.toBeNull();
        expect(result?.error).toContain("NIT");
        expect(result?.status).toBe(400);
      });

      it("debe rechazar si falta nombre del representante legal", () => {
        const data: RegisterCredentials = {
          email: "test@example.com",
          password: "Test1234",
          fullName: "Juan Garcia",
          confirmPassword: "Test1234",
          phone: "3001234567",
          userType: UserType.JURIDICA,
          companyName: "Empresa Test S.A.S.",
          nit: "900123456-7",
          acceptDataPolicy: true,
          acceptTerms: true,
        };

        const result = validateUserRegistrationData(data);
        expect(result).not.toBeNull();
        expect(result?.error).toContain("representante legal");
        expect(result?.status).toBe(400);
      });
    });
  });

  describe("validateUserRegistrationResponse", () => {
    it("debe retornar null si datos son validos", () => {
      const data: RegisterCredentials = {
        email: "test@example.com",
        password: "Test1234",
        confirmPassword: "Test1234",
        phone: "3001234567",
        userType: UserType.NATURAL,
        fullName: "Juan Garcia",
        documentNumber: "1234567890",
        acceptDataPolicy: true,
        acceptTerms: true,
      };

      const result = validateUserRegistrationResponse(data);
      expect(result).toBeNull();
    });

    it("debe retornar NextResponse con error si datos son invalidos", () => {
      const data: RegisterCredentials = {
        email: "test@example.com",
        password: "Test1234",
        fullName: "Juan Garcia",
        confirmPassword: "Test1234",
        phone: "3001234567",
        userType: UserType.NATURAL,
        acceptDataPolicy: true,
        acceptTerms: true,
      };

      const result = validateUserRegistrationResponse(data);
      expect(result).not.toBeNull();
      expect(result?.status).toBe(400);
    });
  });
});
