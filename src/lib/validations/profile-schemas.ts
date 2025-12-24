import { z } from "zod";
import { UserType, DocumentType, TaxRegime, CompanyTaxRegime } from "@prisma/client";
import {
  emailSchema,
  passwordSchema,
  phoneSchema,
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
    // Campos de autenticación (nuevos)
    authEmail: emailSchema.optional(),
    useQuotationEmail: z.boolean().optional(),
    quotationId: z.string().cuid("quotationId debe ser un ID válido"),
    password: passwordSchema.optional(),
    confirmPassword: z.string().optional(),
    // Campos comunes
    email: emailSchema,
    phone: phoneSchema,
    address: addressSchema,
    // Ubicación - IDs de relaciones
    countryId: z.string().cuid().optional(),
    stateId: z.string().cuid().optional(),
    cityId: z.string().cuid().optional(),
    // Campos legacy para compatibilidad temporal
    city: citySchema.optional(),
    department: departmentSchema.optional(),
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
    tradeName: z
      .string()
      .min(2, "El nombre comercial debe tener al menos 2 caracteres")
      .max(100, "El nombre comercial no puede exceder 100 caracteres")
      .optional(),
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
    legalRepresentativePhone: phoneSchema.optional(),
    legalRepresentativeEmail: emailSchema.optional(),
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
    // Datos adicionales (opcionales) - Relaciones con CIIU y Obligaciones
    businessDevelopmentAreaId: z.string().cuid("ID de área de desarrollo inválido").optional(),
    ciiuCode1Id: z.string().cuid("ID de código CIIU 1 inválido").optional(),
    ciiuCode2Id: z.string().cuid("ID de código CIIU 2 inválido").optional(),
    obligationIds: z.array(z.string().cuid("ID de obligación inválido")).optional(),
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
  )
  // Validación: Persona Jurídica debe tener celular y correo del representante legal
  .refine(
    (data) => {
      if (data.userType === UserType.JURIDICA) {
        return !!data.legalRepresentativePhone && !!data.legalRepresentativeEmail;
      }
      return true;
    },
    {
      message: "Para persona jurídica se requiere celular y correo del representante legal",
      path: ["legalRepresentativePhone"],
    }
  )
  // Validación: Persona Natural siempre usa email de cotización
  .refine(
    (data) => {
      if (data.userType === UserType.NATURAL) {
        return data.useQuotationEmail === true || data.useQuotationEmail === undefined;
      }
      return true;
    },
    {
      message: "Persona Natural debe usar el email de la cotización",
      path: ["useQuotationEmail"],
    }
  )
  // Validación: Persona Jurídica debe elegir opción de email
  .refine(
    (data) => {
      if (data.userType === UserType.JURIDICA) {
        return data.useQuotationEmail !== undefined;
      }
      return true;
    },
    {
      message: "Debes elegir si usar el email de la cotización o crear uno nuevo",
      path: ["useQuotationEmail"],
    }
  )
  // Validación: Si Persona Jurídica crea email nuevo, authEmail es requerido y diferente
  .refine(
    (data) => {
      if (data.userType === UserType.JURIDICA && data.useQuotationEmail === false) {
        return !!data.authEmail;
      }
      return true;
    },
    {
      message: "Debes proporcionar un email para autenticación",
      path: ["authEmail"],
    }
  )
  // Validación: Si crea email nuevo, password es requerido (asumimos que es nuevo usuario)
  .refine(
    (data) => {
      if (
        data.userType === UserType.JURIDICA &&
        data.useQuotationEmail === false &&
        data.authEmail
      ) {
        return !!data.password;
      }
      return true;
    },
    {
      message: "Debes establecer una contraseña para el nuevo email",
      path: ["password"],
    }
  )
  // Validación: confirmPassword debe coincidir con password
  .refine(
    (data) => {
      if (data.password) {
        return data.password === data.confirmPassword;
      }
      return true;
    },
    {
      message: "Las contraseñas no coinciden",
      path: ["confirmPassword"],
    }
  );

export type CompleteProfileData = z.infer<typeof completeProfileSchema>;
