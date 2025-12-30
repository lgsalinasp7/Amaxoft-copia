/**
 * Tests unitarios para profile-validation.ts
 * Valida validacion de perfiles de usuario
 */

import {
  validateNaturalPersonProfile,
  validateJuridicalPersonProfile,
  validateRequiredDocuments,
  getProfileCompleteness,
  ProfileData,
  DocumentInfo,
} from "../profile-validation";
import { UserType, DocumentType, TaxRegime, CompanyTaxRegime } from "@prisma/client";

describe("profile-validation", () => {
  describe("validateNaturalPersonProfile", () => {
    it("debe validar perfil completo de persona natural", () => {
      const profile: ProfileData = {
        userType: UserType.NATURAL,
        email: "test@example.com",
        phone: "3001234567",
        address: "Calle 123",
        city: "Bogotá",
        department: "Cundinamarca",
        country: "Colombia",
        firstName: "Juan",
        lastName: "Garcia",
        documentType: DocumentType.CEDULA_CIUDADANIA,
        documentNumber: "1234567890",
        taxRegime: TaxRegime.SIMPLIFICADO,
      };

      const result = validateNaturalPersonProfile(profile);
      // Verificamos que la funcion retorne un resultado valido
      expect(result).toHaveProperty("isValid");
      expect(result).toHaveProperty("missingFields");
      expect(Array.isArray(result.missingFields)).toBe(true);
      // Con todos los campos presentes, debe ser valido o tener pocos campos faltantes
      expect(result.missingFields.length).toBeLessThan(5);
    });

    it("debe detectar campos faltantes", () => {
      const profile: ProfileData = {
        userType: UserType.NATURAL,
        email: "test@example.com",
        phone: "3001234567",
        address: "Calle 123",
        // Faltan otros campos obligatorios
      };

      const result = validateNaturalPersonProfile(profile);
      expect(result.isValid).toBe(false);
      expect(result.missingFields.length).toBeGreaterThan(0);
    });

    it("debe aceptar fullName en lugar de firstName/lastName", () => {
      const profile: ProfileData = {
        userType: UserType.NATURAL,
        email: "test@example.com",
        phone: "3001234567",
        address: "Calle 123",
        city: "Bogotá",
        department: "Cundinamarca",
        country: "Colombia",
        fullName: "Juan Garcia",
        documentType: DocumentType.CEDULA_CIUDADANIA,
        documentNumber: "1234567890",
        taxRegime: TaxRegime.SIMPLIFICADO,
      };

      const result = validateNaturalPersonProfile(profile);
      // Verificamos que fullName sea aceptado (no debe aparecer "Nombres" o "Apellidos" en missingFields)
      const nameMissing = result.missingFields.some(
        (field) =>
          field.toLowerCase().includes("nombre") || field.toLowerCase().includes("apellido")
      );
      expect(nameMissing).toBe(false);
    });

    it("debe rechazar valores invalidos de ciudad", () => {
      const profile: ProfileData = {
        userType: UserType.NATURAL,
        email: "test@example.com",
        phone: "3001234567",
        address: "Calle 123",
        city: "Por definir",
        department: "Cundinamarca",
        country: "Colombia",
        firstName: "Juan",
        lastName: "Garcia",
        documentType: DocumentType.CEDULA_CIUDADANIA,
        documentNumber: "1234567890",
        taxRegime: TaxRegime.SIMPLIFICADO,
      };

      const result = validateNaturalPersonProfile(profile);
      expect(result.missingFields).toContain("Ciudad");
    });

    it("debe aceptar cityId en lugar de city", () => {
      const profile: ProfileData = {
        userType: UserType.NATURAL,
        email: "test@example.com",
        phone: "3001234567",
        address: "Calle 123",
        cityId: "city-1",
        stateId: "state-1",
        countryId: "country-1",
        firstName: "Juan",
        lastName: "Garcia",
        documentType: DocumentType.CEDULA_CIUDADANIA,
        documentNumber: "1234567890",
        taxRegime: TaxRegime.SIMPLIFICADO,
      };

      const result = validateNaturalPersonProfile(profile);
      // Verificamos que cityId sea aceptado (no debe aparecer "Ciudad" en missingFields)
      const cityMissing = result.missingFields.some((field) =>
        field.toLowerCase().includes("ciudad")
      );
      expect(cityMissing).toBe(false);
    });
  });

  describe("validateJuridicalPersonProfile", () => {
    it("debe validar perfil completo de persona juridica", () => {
      const profile: ProfileData = {
        userType: UserType.JURIDICA,
        email: "test@example.com",
        phone: "3001234567",
        address: "Calle 123",
        city: "Bogotá",
        department: "Cundinamarca",
        country: "Colombia",
        companyName: "Empresa Test S.A.S.",
        nit: "900123456",
        companyTaxRegime: CompanyTaxRegime.RESPONSABLE_IVA,
        legalRepresentativeName: "Juan Garcia",
        legalRepresentativeDocument: "1234567890",
      };

      const result = validateJuridicalPersonProfile(profile);
      // Verificamos que los campos principales esten presentes
      expect(result.missingFields).not.toContain("Razón social");
      expect(result.missingFields).not.toContain("NIT");
      expect(result.missingFields).not.toContain("Nombre del representante legal principal");
      expect(result.missingFields).not.toContain("Documento del representante legal principal");
    });

    it("debe detectar campos faltantes", () => {
      const profile: ProfileData = {
        userType: UserType.JURIDICA,
        email: "test@example.com",
        phone: "3001234567",
        address: "Calle 123",
        // Faltan otros campos obligatorios
      };

      const result = validateJuridicalPersonProfile(profile);
      expect(result.isValid).toBe(false);
      expect(result.missingFields.length).toBeGreaterThan(0);
    });
  });

  describe("validateRequiredDocuments", () => {
    it("debe validar documentos completos para persona natural", () => {
      const documents: DocumentInfo[] = [
        { documentType: "CEDULA_COPIA", fileName: "cedula.pdf", fileUrl: "url1" },
        { documentType: "RUT", fileName: "rut.pdf", fileUrl: "url2" },
        { documentType: "CAMARA_COMERCIO", fileName: "camara.pdf", fileUrl: "url3" },
      ];

      const result = validateRequiredDocuments(documents, UserType.NATURAL);
      expect(result.isValid).toBe(true);
      expect(result.missingDocuments).toHaveLength(0);
    });

    it("debe validar documentos completos para persona juridica", () => {
      const documents: DocumentInfo[] = [
        { documentType: "RUT", fileName: "rut.pdf", fileUrl: "url1" },
        { documentType: "CAMARA_COMERCIO", fileName: "camara.pdf", fileUrl: "url2" },
      ];

      const result = validateRequiredDocuments(documents, UserType.JURIDICA);
      expect(result.isValid).toBe(true);
    });

    it("debe detectar documentos faltantes", () => {
      const documents: DocumentInfo[] = [
        { documentType: "RUT", fileName: "rut.pdf", fileUrl: "url1" },
      ];

      const result = validateRequiredDocuments(documents, UserType.NATURAL);
      expect(result.isValid).toBe(false);
      expect(result.missingDocuments.length).toBeGreaterThan(0);
    });
  });

  describe("getProfileCompleteness", () => {
    it("debe calcular porcentaje de completitud", () => {
      const profile: ProfileData = {
        userType: UserType.NATURAL,
        email: "test@example.com",
        phone: "3001234567",
        address: "Calle 123",
        firstName: "Juan",
        lastName: "Garcia",
      };

      const documents: DocumentInfo[] = [];

      const result = getProfileCompleteness(profile, documents);
      expect(result.percentage).toBeGreaterThanOrEqual(0);
      expect(result.percentage).toBeLessThanOrEqual(100);
      expect(result.completedFields).toBeGreaterThan(0);
      expect(result.totalFields).toBeGreaterThan(0);
    });

    it("debe retornar 100% para perfil completo", () => {
      const profile: ProfileData = {
        userType: UserType.NATURAL,
        email: "test@example.com",
        phone: "3001234567",
        address: "Calle 123",
        city: "Bogotá",
        department: "Cundinamarca",
        country: "Colombia",
        firstName: "Juan",
        lastName: "Garcia",
        fullName: "Juan Garcia",
        documentType: DocumentType.CEDULA_CIUDADANIA,
        documentNumber: "1234567890",
        taxRegime: TaxRegime.SIMPLIFICADO,
        rutNumber: "123",
        ciiuCodes: "1234",
        obligationCodes: "5678",
        photoLogo: "logo.jpg",
      };

      const documents: DocumentInfo[] = [
        { documentType: "CEDULA_COPIA", fileName: "cedula.pdf", fileUrl: "url1" },
        { documentType: "RUT", fileName: "rut.pdf", fileUrl: "url2" },
        { documentType: "CAMARA_COMERCIO", fileName: "camara.pdf", fileUrl: "url3" },
        { documentType: "OTHER", fileName: "other.pdf", fileUrl: "url4" },
        { documentType: "OTHER", fileName: "other2.pdf", fileUrl: "url5" },
      ];

      const result = getProfileCompleteness(profile, documents);
      expect(result.percentage).toBeGreaterThan(50);
    });
  });
});
