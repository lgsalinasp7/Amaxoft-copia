/**
 * Calcula el dígito verificador del NIT según el algoritmo de la DIAN
 * @param nit - Número de identificación tributaria sin dígito verificador
 * @returns Dígito verificador calculado
 */
export function calculateNitDv(nit: string): string {
  // Remover guiones y espacios
  const cleanNit = nit.replace(/[-\s]/g, "");

  // Validar que solo contenga números
  if (!/^\d+$/.test(cleanNit)) {
    throw new Error("El NIT debe contener solo números");
  }

  // Factores para el cálculo
  const factors = [71, 67, 59, 53, 47, 43, 41, 37, 29, 23, 19, 17, 13, 7, 3];

  // Invertir el NIT para procesarlo de derecha a izquierda
  const reversedNit = cleanNit.split("").reverse().join("");

  let sum = 0;
  for (let i = 0; i < reversedNit.length; i++) {
    const digit = parseInt(reversedNit[i], 10);
    const factor = factors[i % factors.length];
    sum += digit * factor;
  }

  // Calcular el módulo 11
  const mod = sum % 11;

  // Si el módulo es menor a 2, el dígito verificador es el módulo
  // Si el módulo es mayor o igual a 2, el dígito verificador es 11 - módulo
  const dv = mod < 2 ? mod : 11 - mod;

  return dv.toString();
}

/**
 * Valida un NIT con su dígito verificador
 * @param nitWithDv - NIT completo con dígito verificador (ej: "900123456-7")
 * @returns true si el dígito verificador es correcto
 */
export function validateNitWithDv(nitWithDv: string): boolean {
  // Separar NIT y dígito verificador
  const parts = nitWithDv.split("-");
  if (parts.length !== 2) {
    return false;
  }

  const nit = parts[0];
  const providedDv = parts[1];

  try {
    const calculatedDv = calculateNitDv(nit);
    return calculatedDv === providedDv;
  } catch {
    return false;
  }
}

/**
 * Formatea un NIT agregando el dígito verificador calculado
 * @param nit - NIT sin dígito verificador
 * @returns NIT formateado con dígito verificador (ej: "900123456-7")
 */
export function formatNitWithDv(nit: string): string {
  const dv = calculateNitDv(nit);
  return `${nit}-${dv}`;
}

/**
 * Calcula el dígito verificador del RUT según el algoritmo de la DIAN
 * El RUT usa el mismo algoritmo que el NIT
 * @param rut - Número de RUT sin dígito verificador (generalmente el número de cédula)
 * @returns Dígito verificador calculado
 */
export function calculateRutDv(rut: string): string {
  // Remover guiones y espacios
  const cleanRut = rut.replace(/[-\s]/g, "");

  // Validar que solo contenga números
  if (!/^\d+$/.test(cleanRut)) {
    throw new Error("El RUT debe contener solo números");
  }

  // Usar el mismo algoritmo que el NIT
  return calculateNitDv(cleanRut);
}

/**
 * Formatea un RUT agregando el dígito verificador calculado
 * @param rut - RUT sin dígito verificador
 * @returns RUT formateado con dígito verificador (ej: "1234567890-5")
 */
export function formatRutWithDv(rut: string): string {
  const dv = calculateRutDv(rut);
  return `${rut}-${dv}`;
}
