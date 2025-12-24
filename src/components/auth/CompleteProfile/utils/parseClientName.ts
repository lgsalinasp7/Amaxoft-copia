/**
 * Parsea un nombre completo en nombres y apellidos
 * Maneja nombres compuestos comunes en Colombia:
 * - 2 palabras: primera = nombres, segunda = apellidos
 * - 3 palabras: primeras 2 = nombres, tercera = apellidos
 * - 4 palabras: primeras 2 = nombres, últimas 2 = apellidos
 * - 5+ palabras: primeras 2 = nombres, resto = apellidos
 */
export function parseClientName(clientName?: string): { firstName: string; lastName: string } {
  if (!clientName) return { firstName: "", lastName: "" };

  const nameParts = clientName
    .trim()
    .split(/\s+/)
    .filter((part) => part.length > 0);

  if (nameParts.length === 0) {
    return { firstName: "", lastName: "" };
  }

  if (nameParts.length === 1) {
    return { firstName: nameParts[0], lastName: "" };
  }

  if (nameParts.length === 2) {
    // Caso simple: "Juan Pérez" -> nombres: "Juan", apellidos: "Pérez"
    return { firstName: nameParts[0], lastName: nameParts[1] };
  }

  if (nameParts.length === 3) {
    // Caso: "Juan Carlos Pérez" -> nombres: "Juan Carlos", apellidos: "Pérez"
    return { firstName: `${nameParts[0]} ${nameParts[1]}`, lastName: nameParts[2] };
  }

  if (nameParts.length === 4) {
    // Caso: "Juan Carlos Pérez García" -> nombres: "Juan Carlos", apellidos: "Pérez García"
    return {
      firstName: `${nameParts[0]} ${nameParts[1]}`,
      lastName: `${nameParts[2]} ${nameParts[3]}`,
    };
  }

  // Caso con 5+ palabras: primeras 2 = nombres, resto = apellidos
  // Ejemplo: "Juan Carlos Pérez García López" -> nombres: "Juan Carlos", apellidos: "Pérez García López"
  return {
    firstName: `${nameParts[0]} ${nameParts[1]}`,
    lastName: nameParts.slice(2).join(" "),
  };
}
