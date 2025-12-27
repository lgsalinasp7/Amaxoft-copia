/**
 * Calcula el dígito verificador del NIT/RUT según el algoritmo oficial de la DIAN (Colombia)
 *
 * Algoritmo:
 * 1. Se rellena el NIT con ceros a la izquierda hasta tener 15 dígitos
 * 2. Se multiplica cada dígito por su peso correspondiente (números primos)
 *    Pesos: [71, 67, 59, 53, 47, 43, 41, 37, 29, 23, 19, 17, 13, 7, 3]
 * 3. Se suman todos los productos
 * 4. Se divide la suma por 11 y se obtiene el residuo
 * 5. Si el residuo es 0 o 1, el DV es el residuo
 * 6. Si el residuo es mayor a 1, el DV es 11 - residuo
 *
 * Ejemplo con NIT 830999999:
 * - Rellenar a 15 dígitos: 000000830999999
 * - Multiplicar: 0×71 + 0×67 + 0×59 + 0×53 + 0×47 + 0×43 + 8×41 + 3×37 + 0×29 + 9×23 + 9×19 + 9×17 + 9×13 + 9×7 + 9×3
 * - = 328 + 111 + 207 + 171 + 153 + 117 + 63 + 27 = 1177
 * - 1177 % 11 = 0
 * - DV = 0
 *
 * @param nit - Número de identificación tributaria sin dígito verificador
 * @returns Dígito verificador calculado
 */
export function calculateNitDv(nit: string): string {
  // Remover cualquier carácter no numérico (guiones, espacios, puntos, etc.)
  const cleanNit = nit.replace(/\D/g, "");

  // Validar que no esté vacío después de limpiar
  if (!cleanNit) {
    throw new Error("El NIT debe contener al menos un número");
  }

  // Pesos oficiales de la DIAN (números primos en orden descendente)
  const PESOS = [71, 67, 59, 53, 47, 43, 41, 37, 29, 23, 19, 17, 13, 7, 3];

  // Rellenar con ceros a la izquierda hasta 15 dígitos
  const nitPadded = cleanNit.padStart(15, "0");

  // Multiplicar cada dígito por su peso correspondiente y sumar
  let suma = 0;
  for (let i = 0; i < 15; i++) {
    const digito = parseInt(nitPadded[i], 10);
    suma += digito * PESOS[i];
  }

  // Calcular el residuo al dividir por 11
  const resto = suma % 11;

  // Determinar el dígito verificador según la regla de la DIAN
  // Si resto es 0 o 1: DV = resto
  // Si resto es mayor a 1: DV = 11 - resto
  const dv = resto <= 1 ? resto : 11 - resto;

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
 * El RUT usa el mismo algoritmo que el NIT (números primos + módulo 11)
 * @param rut - Número de RUT sin dígito verificador (generalmente el número de cédula)
 * @returns Dígito verificador calculado
 */
export function calculateRutDv(rut: string): string {
  // Usar el mismo algoritmo que el NIT (la función ya limpia caracteres no numéricos)
  return calculateNitDv(rut);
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
