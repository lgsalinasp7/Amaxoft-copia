import { z } from "zod";
import { UserType, DocumentType, TaxRegime, CompanyTaxRegime } from "@prisma/client";
import {
  emailSchema,
  phoneSchema,
  cellphoneSchema,
  firstNameSchema,
  lastNameSchema,
  fullNameSchema,
  companyNameSchema,
  nitSchema,
  nitWithoutDvSchema,
  documentNumberSchema,
  addressSchema,
  citySchema,
  departmentSchema,
  rutNumberSchema,
  documentTypeSchema,
  taxRegimeSchema,
  companyTaxRegimeSchema,
  userTypeSchema,
} from "./common-schemas";

/**
 * Schema de validación para completar perfil de usuario
 * Validación condicional según tipo de usuario (NATURAL o JURIDICA)
 */
export const completeProfileSchema = z
  .object({
    userType: userTypeSchema,
    // Campos comunes
    email: emailSchema,
    phone: phoneSchema,
    cellphone: cellphoneSchema.optional(),
    address: addressSchema,
    city: citySchema,
    department: departmentSchema,
    country: z.string().default("Colombia").optional(),
    // Persona Natural
    firstName: firstNameSchema.optional(),
    lastName: lastNameSchema.optional(),
    fullName: fullNameSchema.optional(),
    documentType: documentTypeSchema.optional(),
    documentNumber: documentNumberSchema.optional(),
    taxRegime: taxRegimeSchema.optional(),
    rutNumber: rutNumberSchema.optional(),
    // Persona Jurídica
    companyName: companyNameSchema.optional(),
    nit: z.string().optional(), // Se valida con refine según tipo
    companyTaxRegime: companyTaxRegimeSchema.optional(),
    legalRepresentativeName: z
      .string()
      .min(2, "El nombre del representante legal debe tener al menos 2 caracteres")
      .max(100, "El nombre del representante legal no puede exceder 100 caracteres")
      .regex(
        /^[a-zA-ZáéíóúÁÉÍÓÚñÑüÜ\s]+$/,
        "El nombre del representante legal solo puede contener letras y espacios"
      )
      .optional(),
    legalRepresentativeDocument: documentNumberSchema.optional(),
    legalRepresentativeSuplenteName: z
      .string()
      .min(2, "El nombre del representante legal suplente debe tener al menos 2 caracteres")
      .max(100, "El nombre del representante legal suplente no puede exceder 100 caracteres")
      .regex(
        /^[a-zA-ZáéíóúÁÉÍÓÚñÑüÜ\s]+$/,
        "El nombre del representante legal suplente solo puede contener letras y espacios"
      )
      .optional(),
    legalRepresentativeSuplenteDocument: documentNumberSchema.optional(),
    // Datos adicionales (opcionales)
    businessDevelopmentArea: z
      .string()
      .max(200, "El área de desarrollo no puede exceder 200 caracteres")
      .optional(),
    ciiuCodes: z.string().max(500, "Los códigos CIIU no pueden exceder 500 caracteres").optional(),
    obligationCodes: z
      .string()
      .max(500, "Los códigos de obligaciones no pueden exceder 500 caracteres")
      .optional(),
    photoLogo: z.string().url("La URL del logo no es válida").optional().or(z.literal("")),
  })
  // Validación: Persona Natural debe tener nombres y apellidos
  .refine(
    (data) => {
      if (data.userType === UserType.NATURAL) {
        return !!(data.firstName || data.fullName) && !!(data.lastName || data.fullName);
      }
      return true;
    },
    {
      message: "Para persona natural se requieren nombres y apellidos",
      path: ["firstName"],
    }
  )
  // Validación: Persona Natural debe tener tipo de documento, número y régimen tributario
  .refine(
    (data) => {
      if (data.userType === UserType.NATURAL) {
        return !!data.documentType && !!data.documentNumber && !!data.taxRegime;
      }
      return true;
    },
    {
      message: "Para persona natural se requieren tipo de documento, número y régimen tributario",
      path: ["documentType"],
    }
  )
  // Validación: Persona Jurídica debe tener razón social, NIT y régimen tributario
  .refine(
    (data) => {
      if (data.userType === UserType.JURIDICA) {
        return !!data.companyName && !!data.nit && !!data.companyTaxRegime;
      }
      return true;
    },
    {
      message: "Para persona jurídica se requieren razón social, NIT y régimen tributario",
      path: ["companyName"],
    }
  )
  // Validación: NIT debe tener formato correcto para persona jurídica
  .refine(
    (data) => {
      if (data.userType === UserType.JURIDICA && data.nit) {
        // Validar formato básico (9 dígitos o formato con DV)
        const nitRegex = /^\d{9}(-\d)?$/;
        return nitRegex.test(data.nit);
      }
      return true;
    },
    {
      message: "El NIT debe tener el formato correcto (9 dígitos o formato con dígito verificador)",
      path: ["nit"],
    }
  )
  // Validación: Persona Jurídica debe tener representante legal principal
  .refine(
    (data) => {
      if (data.userType === UserType.JURIDICA) {
        return !!data.legalRepresentativeName && !!data.legalRepresentativeDocument;
      }
      return true;
    },
    {
      message: "Para persona jurídica se requiere representante legal principal con documento",
      path: ["legalRepresentativeName"],
    }
  );

export type CompleteProfileData = z.infer<typeof completeProfileSchema>;
