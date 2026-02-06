/**
 * Schemas de Validación Comunes
 *
 * Define schemas reutilizables de Zod para validación de queries, parámetros y bodies.
 * Esto elimina la repetición de código de validación en múltiples archivos.
 */

import { z } from "zod";
import { UserType, DocumentType, TaxRegime, CompanyTaxRegime } from "@prisma/client";

/**
 * Transformadores reutilizables para conversión de tipos
 */
export const transforms = {
  /**
   * Convierte string a número entero
   */
  toInt: (val: string) => {
    const parsed = parseInt(val, 10);
    return isNaN(parsed) ? undefined : parsed;
  },

  /**
   * Convierte string a fecha
   */
  toDate: (val: string) => {
    const date = new Date(val);
    return isNaN(date.getTime()) ? undefined : date;
  },

  /**
   * Convierte string a booleano
   */
  toBool: (val: string) => val === "true",
};

/**
 * Schema de paginación estándar
 * Usado en la mayoría de endpoints de listado
 */
export const paginationSchema = z.object({
  page: z
    .string()
    .transform(transforms.toInt)
    .pipe(z.number().min(1))
    .default("1"),
  limit: z
    .string()
    .transform(transforms.toInt)
    .pipe(z.number().min(1).max(100))
    .default("10"),
});

/**
 * Schema de filtros de fecha
 * Para filtrar por rango de fechas
 */
export const dateFilterSchema = z.object({
  dateFrom: z.string().transform(transforms.toDate).optional(),
  dateTo: z.string().transform(transforms.toDate).optional(),
});

/**
 * Schema de búsqueda
 * Para búsquedas de texto y ordenamiento
 */
export const searchSchema = z.object({
  search: z.string().max(100).optional(),
  sortBy: z.string().optional(),
  sortOrder: z.enum(["asc", "desc"]).default("desc"),
});

/**
 * Schema combinado para queries de listado
 * Combina paginación, filtros de fecha y búsqueda
 */
export const listQuerySchema = paginationSchema.merge(dateFilterSchema).merge(searchSchema);

/**
 * Schema base para entidades con ID UUID
 * Útil para validar parámetros de ruta
 */
export const idParamSchema = z.object({
  id: z.uuid("ID debe ser un UUID válido"),
});

/**
 * Schema para slug de tenant
 * Valida slugs de tenant en rutas multi-tenant
 */
export const tenantSlugSchema = z.object({
  slug: z.string().min(1).max(50, "Slug debe tener máximo 50 caracteres"),
});

/**
 * Schema para filtro de estado activo/inactivo
 */
export const activeFilterSchema = z.object({
  isActive: z
    .string()
    .transform(transforms.toBool)
    .optional(),
});

/**
 * Schema para filtro de rol
 */
export const roleFilterSchema = z.object({
  role: z.string().optional(),
});

/**
 * Schema combinado común para listado de usuarios
 * Nota: El campo 'role' se valida como string en el query pero se convierte a UserRole en el handler
 */
export const userListQuerySchema = listQuerySchema
  .merge(activeFilterSchema)
  .merge(roleFilterSchema)
  .extend({
    city: z.string().optional(),
    department: z.string().optional(),
  });

// ============================================================================
// SCHEMAS DE VALIDACIÓN DE CAMPOS COMUNES
// ============================================================================

/**
 * Schema de validación para email
 */
export const emailSchema = z.email("Email inválido");

/**
 * Schema de validación para contraseña
 */
export const passwordSchema = z
  .string()
  .min(8, "La contraseña debe tener al menos 8 caracteres")
  .max(100, "La contraseña no puede exceder 100 caracteres");

/**
 * Schema de validación para teléfono
 */
export const phoneSchema = z
  .string()
  .min(7, "El teléfono debe tener al menos 7 dígitos")
  .max(15, "El teléfono no puede exceder 15 dígitos")
  .regex(/^[0-9]+$/, "El teléfono solo puede contener números");

/**
 * Schema de validación para nombre
 */
export const firstNameSchema = z
  .string()
  .min(2, "El nombre debe tener al menos 2 caracteres")
  .max(50, "El nombre no puede exceder 50 caracteres");

/**
 * Schema de validación para apellido
 */
export const lastNameSchema = z
  .string()
  .min(2, "El apellido debe tener al menos 2 caracteres")
  .max(50, "El apellido no puede exceder 50 caracteres");

/**
 * Schema de validación para nombre completo
 */
export const fullNameSchema = z
  .string()
  .min(2, "El nombre completo debe tener al menos 2 caracteres")
  .max(100, "El nombre completo no puede exceder 100 caracteres");

/**
 * Schema de validación para nombre de empresa
 */
export const companyNameSchema = z
  .string()
  .min(3, "El nombre de la empresa debe tener al menos 3 caracteres")
  .max(200, "El nombre de la empresa no puede exceder 200 caracteres");

/**
 * Schema de validación para NIT (con dígito verificador)
 */
export const nitSchema = z
  .string()
  .min(9, "El NIT debe tener al menos 9 caracteres")
  .max(20, "El NIT no puede exceder 20 caracteres")
  .regex(/^[0-9-]+$/, "El NIT solo puede contener números y guiones");

/**
 * Schema de validación para NIT sin dígito verificador
 */
export const nitWithoutDvSchema = z
  .string()
  .min(8, "El NIT sin dígito verificador debe tener al menos 8 caracteres")
  .max(20, "El NIT sin dígito verificador no puede exceder 20 caracteres")
  .regex(/^[0-9-]+$/, "El NIT solo puede contener números y guiones");

/**
 * Schema de validación para número de documento
 */
export const documentNumberSchema = z
  .string()
  .min(5, "El número de documento debe tener al menos 5 caracteres")
  .max(20, "El número de documento no puede exceder 20 caracteres");

/**
 * Schema de validación para dirección
 */
export const addressSchema = z
  .string()
  .min(5, "La dirección debe tener al menos 5 caracteres")
  .max(200, "La dirección no puede exceder 200 caracteres");

/**
 * Schema de validación para ciudad
 */
export const citySchema = z
  .string()
  .min(2, "La ciudad debe tener al menos 2 caracteres")
  .max(100, "La ciudad no puede exceder 100 caracteres");

/**
 * Schema de validación para departamento
 */
export const departmentSchema = z
  .string()
  .min(2, "El departamento debe tener al menos 2 caracteres")
  .max(100, "El departamento no puede exceder 100 caracteres");

/**
 * Schema de validación para número RUT
 */
export const rutNumberSchema = z
  .string()
  .max(20, "El número RUT no puede exceder 20 caracteres")
  .optional();

/**
 * Schema de validación para tipo de documento
 */
export const documentTypeSchema = z.nativeEnum(DocumentType, {
  errorMap: () => ({ message: "Tipo de documento inválido" }),
});

/**
 * Schema de validación para régimen tributario (persona natural)
 */
export const taxRegimeSchema = z.nativeEnum(TaxRegime, {
  errorMap: () => ({ message: "Régimen tributario inválido" }),
});

/**
 * Schema de validación para régimen tributario (persona jurídica)
 */
export const companyTaxRegimeSchema = z.nativeEnum(CompanyTaxRegime, {
  errorMap: () => ({ message: "Régimen tributario de empresa inválido" }),
});

/**
 * Schema de validación para tipo de usuario
 */
export const userTypeSchema = z.nativeEnum(UserType, {
  errorMap: () => ({ message: "Tipo de usuario inválido" }),
});

/**
 * Schema de validación para checkbox requerido
 */
export const requiredCheckboxSchema = z.boolean().refine((val) => val === true, {
  message: "Debes aceptar este campo",
});

/**
 * Schema de validación para checkbox opcional
 */
export const optionalCheckboxSchema = z.boolean().default(false);
