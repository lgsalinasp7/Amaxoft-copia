/**
 * Constantes de Validación
 *
 * Patrones regex, límites y configuraciones para validaciones.
 */

// ============================================
// EXPRESIONES REGULARES
// ============================================

/**
 * Validación de email
 */
export const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

/**
 * Validación de teléfono colombiano (10 dígitos)
 */
export const PHONE_COLOMBIA_REGEX = /^[0-9]{10}$/;

/**
 * Validación de teléfono con código de país
 */
export const PHONE_INTERNATIONAL_REGEX = /^\+?[0-9]{10,15}$/;

/**
 * Validación de NIT colombiano (formato XXXXXXXXX-X)
 */
export const NIT_REGEX = /^\d{9}-\d$/;

/**
 * Validación de NIT sin guión (solo números)
 */
export const NIT_SIMPLE_REGEX = /^\d{9,10}$/;

/**
 * Validación de cédula colombiana (6-10 dígitos)
 */
export const CEDULA_REGEX = /^\d{6,10}$/;

/**
 * Validación de contraseña segura
 * - Al menos 8 caracteres
 * - Al menos una mayúscula
 * - Al menos una minúscula
 * - Al menos un número
 */
export const PASSWORD_REGEX = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)[a-zA-Z\d@$!%*?&]{8,}$/;

/**
 * Validación de nombre (solo letras y espacios)
 */
export const NAME_REGEX = /^[a-zA-ZáéíóúÁÉÍÓÚñÑ\s]+$/;

/**
 * Validación de URL
 */
export const URL_REGEX = /^https?:\/\/[^\s/$.?#].[^\s]*$/;

/**
 * Validación de slug (letras minúsculas, números y guiones)
 */
export const SLUG_REGEX = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

/**
 * Validación de código postal colombiano (6 dígitos)
 */
export const POSTAL_CODE_REGEX = /^\d{6}$/;

// ============================================
// LÍMITES DE LONGITUD
// ============================================

export const LENGTH_LIMITS = {
  /** Longitud mínima de contraseña */
  PASSWORD_MIN: 8,
  /** Longitud máxima de contraseña */
  PASSWORD_MAX: 100,
  /** Longitud mínima de nombre */
  NAME_MIN: 2,
  /** Longitud máxima de nombre */
  NAME_MAX: 50,
  /** Longitud máxima de email */
  EMAIL_MAX: 254,
  /** Longitud de teléfono colombiano */
  PHONE_COLOMBIA: 10,
  /** Longitud de NIT */
  NIT_LENGTH: 10,
  /** Longitud mínima de dirección */
  ADDRESS_MIN: 5,
  /** Longitud máxima de dirección */
  ADDRESS_MAX: 200,
  /** Longitud mínima de descripción */
  DESCRIPTION_MIN: 10,
  /** Longitud máxima de descripción */
  DESCRIPTION_MAX: 500,
  /** Longitud máxima de comentario */
  COMMENT_MAX: 1000,
  /** Longitud máxima de slug */
  SLUG_MAX: 50,
  /** Longitud mínima de razón social */
  COMPANY_NAME_MIN: 3,
  /** Longitud máxima de razón social */
  COMPANY_NAME_MAX: 100,
} as const;

// ============================================
// LÍMITES NUMÉRICOS
// ============================================

export const NUMERIC_LIMITS = {
  /** Precio mínimo */
  PRICE_MIN: 0,
  /** Precio máximo */
  PRICE_MAX: 999999999,
  /** Cantidad mínima */
  QUANTITY_MIN: 1,
  /** Cantidad máxima */
  QUANTITY_MAX: 10000,
  /** Porcentaje mínimo */
  PERCENTAGE_MIN: 0,
  /** Porcentaje máximo */
  PERCENTAGE_MAX: 100,
  /** Stock mínimo */
  STOCK_MIN: 0,
  /** Stock máximo */
  STOCK_MAX: 1000000,
} as const;

// ============================================
// MENSAJES DE ERROR
// ============================================

export const VALIDATION_MESSAGES = {
  REQUIRED: "Este campo es obligatorio",
  EMAIL_INVALID: "El formato del email no es válido",
  PHONE_INVALID: "El teléfono debe tener 10 dígitos",
  PASSWORD_WEAK:
    "La contraseña debe tener al menos 8 caracteres, una mayúscula, una minúscula y un número",
  NAME_INVALID: "El nombre solo puede contener letras y espacios",
  NIT_INVALID: "El NIT no tiene un formato válido",
  CEDULA_INVALID: "La cédula debe tener entre 6 y 10 dígitos",
  URL_INVALID: "La URL no tiene un formato válido",
  MIN_LENGTH: (min: number) => `Debe tener al menos ${min} caracteres`,
  MAX_LENGTH: (max: number) => `No puede exceder ${max} caracteres`,
  MIN_VALUE: (min: number) => `El valor mínimo es ${min}`,
  MAX_VALUE: (max: number) => `El valor máximo es ${max}`,
} as const;

// ============================================
// FUNCIONES DE VALIDACIÓN
// ============================================

/**
 * Valida un email
 */
export function isValidEmail(email: string): boolean {
  return EMAIL_REGEX.test(email);
}

/**
 * Valida un teléfono colombiano
 */
export function isValidPhoneColombia(phone: string): boolean {
  return PHONE_COLOMBIA_REGEX.test(phone);
}

/**
 * Valida un NIT colombiano
 */
export function isValidNIT(nit: string): boolean {
  // Aceptar formato con o sin guión
  return NIT_REGEX.test(nit) || NIT_SIMPLE_REGEX.test(nit);
}

/**
 * Valida una cédula colombiana
 */
export function isValidCedula(cedula: string): boolean {
  return CEDULA_REGEX.test(cedula);
}

/**
 * Valida una contraseña segura
 */
export function isValidPassword(password: string): boolean {
  return PASSWORD_REGEX.test(password);
}

/**
 * Valida un nombre
 */
export function isValidName(name: string): boolean {
  return (
    NAME_REGEX.test(name) &&
    name.length >= LENGTH_LIMITS.NAME_MIN &&
    name.length <= LENGTH_LIMITS.NAME_MAX
  );
}

/**
 * Valida un slug
 */
export function isValidSlug(slug: string): boolean {
  return SLUG_REGEX.test(slug) && slug.length <= LENGTH_LIMITS.SLUG_MAX;
}
