/**
 * Utilidades para formatear fechas y horas
 */

/**
 * Formatea una fecha con hora en formato español (Colombia)
 * Ejemplo: "10/12/2024, 15:30:45"
 */
export function formatDateTime(date: Date | string): string {
  const dateObj = typeof date === "string" ? new Date(date) : date;
  return dateObj.toLocaleString("es-CO", {
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
    hour12: false, // Formato 24 horas
  });
}

/**
 * Formatea una fecha con hora en formato corto (solo hora y minutos)
 * Ejemplo: "10/12/2024, 15:30"
 */
export function formatDateTimeShort(date: Date | string): string {
  const dateObj = typeof date === "string" ? new Date(date) : date;
  return dateObj.toLocaleString("es-CO", {
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    hour12: false,
  });
}

/**
 * Formatea una fecha con hora en formato largo para emails y PDFs
 * Ejemplo: "10 de diciembre de 2024, 15:30:45"
 */
export function formatDateTimeLong(date: Date | string): string {
  const dateObj = typeof date === "string" ? new Date(date) : date;
  return dateObj.toLocaleString("es-CO", {
    year: "numeric",
    month: "long",
    day: "numeric",
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
    hour12: false,
  });
}

/**
 * Formatea una fecha con hora en formato para PDFs (más compacto)
 * Ejemplo: "10/12/2024 15:30:45"
 */
export function formatDateTimeForPDF(date: Date | string): string {
  const dateObj = typeof date === "string" ? new Date(date) : date;
  const dateStr = dateObj.toLocaleDateString("es-CO", {
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  });
  const timeStr = dateObj.toLocaleTimeString("es-CO", {
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
    hour12: false,
  });
  return `${dateStr} ${timeStr}`;
}

