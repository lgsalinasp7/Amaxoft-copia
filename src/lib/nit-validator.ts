/**
 * Calcula el dígito verificador del NIT/RUT según el algoritmo oficial de la DIAN (Colombia)
 *
 * Algoritmo:
 * 1. Se multiplica cada dígito del NIT (de izquierda a derecha) por la secuencia de factores [41, 37, 29, 23, 19, 17, 13, 7, 3]
 * 2. Se suman todos los productos
 * 3. Se divide la suma por 11 y se obtiene el residuo
 * 4. Si el residuo es 0 o 1, el DV es el residuo
 * 5. Si el residuo es mayor a 1, el DV es 11 - residuo
 *
 * Ejemplo con NIT 800191045:
 * - 8×41 + 0×37 + 0×29 + 1×23 + 9×19 + 1×17 + 0×13 + 4×7 + 5×3 = 582
 * - 582 ÷ 11 = 52 con residuo 10
 * - DV = 11 - 10 = 1
 *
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

  // Factores oficiales de la DIAN (se procesan de izquierda a derecha)
  const factors = [41, 37, 29, 23, 19, 17, 13, 7, 3];

  // Procesar el NIT de izquierda a derecha (SIN invertir)
  let sum = 0;
  for (let i = 0; i < cleanNit.length; i++) {
    const digit = parseInt(cleanNit[i], 10);
    // Si el NIT tiene más de 9 dígitos, se repite la secuencia de factores
    const factor = factors[i % factors.length];
    sum += digit * factor;
  }

  // Calcular el residuo al dividir por 11
  const residuo = sum % 11;

  // Determinar el dígito verificador según la regla de la DIAN
  // Si residuo es 0 o 1: DV = residuo
  // Si residuo es mayor a 1: DV = 11 - residuo
  const dv = residuo < 2 ? residuo : 11 - residuo;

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
