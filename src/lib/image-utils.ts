/**
 * Helper para seleccionar el tamaño de imagen optimizada según el tamaño requerido
 * @param width - Ancho deseado de la imagen
 * @returns Sufijo del tamaño optimizado (sm, md, lg, xl)
 */
export function getOptimizedImageSize(width?: number): 'sm' | 'md' | 'lg' | 'xl' {
  if (!width) return 'md';
  if (width <= 200) return 'sm';
  if (width <= 400) return 'md';
  if (width <= 800) return 'lg';
  return 'xl';
}

/**
 * Convierte una ruta de imagen original a su versión optimizada
 * @param originalPath - Ruta original (ej: "/pieza01.png")
 * @param width - Ancho deseado para seleccionar el tamaño
 * @param format - Formato preferido (webp por defecto, más compatible)
 * @returns Ruta a la imagen optimizada
 */
export function getOptimizedImagePath(
  originalPath: string,
  width?: number,
  format: 'webp' | 'avif' | 'jpg' | 'png' = 'webp'
): string {
  // Si ya es una ruta optimizada, devolverla tal cual
  if (originalPath.includes('/optimized/')) {
    return originalPath;
  }

  // Extraer el nombre base del archivo
  const filename = originalPath.replace(/^\//, ''); // Remover / inicial
  const baseName = filename.replace(/\.(jpg|jpeg|png|webp|avif)$/i, '');
  
  // Determinar el tamaño
  const size = getOptimizedImageSize(width);
  
  // Construir la ruta optimizada
  return `/optimized/${baseName}_${size}.${format}`;
}

