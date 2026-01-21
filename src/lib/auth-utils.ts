/**
 * Utilidades de autenticación para redirección segura
 * 
 * Este módulo proporciona funciones para validar URLs de redirección
 * después del login/registro, previniendo ataques de open redirect.
 */

/**
 * Lista de prefijos de rutas permitidas para redirección
 * Estas son rutas internas seguras donde se puede redirigir al usuario
 */
const ALLOWED_REDIRECT_PREFIXES = [
  '/invitations',      // Flujo de invitación a tenant
  '/tenant',           // Dashboard de tenant
  '/select-tenant',    // Selección de tenant
  '/dashboard',        // Dashboard principal
  '/quotation',        // Cotizaciones
  '/profile',          // Perfil de usuario
];

/**
 * Valida si una URL de redirección es segura
 * 
 * Criterios de validación:
 * 1. Debe empezar con "/" (ruta relativa)
 * 2. No debe contener "//" (previene URLs absolutas disfrazadas)
 * 3. No debe contener caracteres de escape de protocolo
 * 4. Debe estar en la lista de prefijos permitidos o ser la raíz
 * 
 * @param redirect - La URL de redirección a validar
 * @returns true si la URL es válida y segura, false en caso contrario
 * 
 * @example
 * isValidRedirect('/invitations/accept?token=xxx') // true
 * isValidRedirect('/tenant/mi-empresa') // true
 * isValidRedirect('https://malicious.com') // false
 * isValidRedirect('//malicious.com') // false
 * isValidRedirect('/dashboard') // true
 */
export function isValidRedirect(redirect: string | null | undefined): redirect is string {
  // Debe existir y ser string
  if (!redirect || typeof redirect !== 'string') {
    return false;
  }

  // Debe empezar con /
  if (!redirect.startsWith('/')) {
    return false;
  }

  // No debe contener // (previene protocol-relative URLs)
  if (redirect.includes('//')) {
    return false;
  }

  // No debe contener caracteres de escape que puedan formar URLs absolutas
  // Ejemplo: /\malicious.com puede ser interpretado como URL absoluta
  if (redirect.includes('\\')) {
    return false;
  }

  // No debe contener caracteres de control o newlines
  if (/[\r\n\t]/.test(redirect)) {
    return false;
  }

  // Decodificar para verificar la URL real (previene URL encoding bypass)
  try {
    const decoded = decodeURIComponent(redirect);
    if (decoded !== redirect) {
      // Si hay diferencia, validar también la versión decodificada
      if (decoded.includes('//') || decoded.includes('\\') || !decoded.startsWith('/')) {
        return false;
      }
    }
  } catch {
    // Si falla el decode, la URL es inválida
    return false;
  }

  // Verificar que la ruta empiece con un prefijo permitido o sea exactamente "/"
  if (redirect === '/') {
    return true;
  }

  // Obtener el path sin query string para validar el prefijo
  const pathWithoutQuery = redirect.split('?')[0];
  
  return ALLOWED_REDIRECT_PREFIXES.some(prefix => 
    pathWithoutQuery === prefix || pathWithoutQuery.startsWith(prefix + '/')
  );
}

/**
 * Obtiene la URL de redirección desde los searchParams de forma segura
 * 
 * @param searchParams - Los parámetros de búsqueda de la URL
 * @param paramName - El nombre del parámetro (default: 'redirect')
 * @returns La URL de redirección si es válida, null en caso contrario
 * 
 * @example
 * // En un componente de página
 * const redirect = getRedirectFromParams(searchParams);
 * if (redirect) {
 *   router.push(redirect);
 * }
 */
export function getRedirectFromParams(
  searchParams: URLSearchParams | { get: (key: string) => string | null } | null | undefined,
  paramName: string = 'redirect'
): string | null {
  if (!searchParams) {
    return null;
  }

  const redirect = searchParams.get(paramName);
  
  if (isValidRedirect(redirect)) {
    return redirect;
  }
  
  return null;
}

/**
 * Construye una URL de login con parámetro de redirección
 * 
 * @param redirectTo - La URL a la que redirigir después del login
 * @returns La URL completa de login con el parámetro redirect
 * 
 * @example
 * buildLoginUrl('/invitations/accept?token=xxx')
 * // Returns: '/login?redirect=%2Finvitations%2Faccept%3Ftoken%3Dxxx'
 */
export function buildLoginUrl(redirectTo: string): string {
  if (!isValidRedirect(redirectTo)) {
    return '/login';
  }
  
  return `/login?redirect=${encodeURIComponent(redirectTo)}`;
}

/**
 * Construye una URL de registro con parámetros opcionales
 * 
 * @param options - Opciones para la URL de registro
 * @returns La URL completa de registro con los parámetros
 * 
 * @example
 * buildRegisterUrl({ email: 'user@example.com', redirect: '/invitations/accept?token=xxx' })
 * // Returns: '/register?email=user%40example.com&redirect=%2Finvitations%2Faccept%3Ftoken%3Dxxx'
 */
export function buildRegisterUrl(options: {
  email?: string;
  redirect?: string;
}): string {
  const params = new URLSearchParams();
  
  if (options.email) {
    params.set('email', options.email);
  }
  
  if (options.redirect && isValidRedirect(options.redirect)) {
    params.set('redirect', options.redirect);
  }
  
  const queryString = params.toString();
  return queryString ? `/register?${queryString}` : '/register';
}
