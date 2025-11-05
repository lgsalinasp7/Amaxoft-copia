/**
 * Servicio HTTP con manejo automático de tokens JWT
 */

interface RequestOptions extends RequestInit {
  requireAuth?: boolean;
}

class HttpService {
  private baseURL: string;

  constructor() {
    this.baseURL = process.env.NEXT_PUBLIC_API_URL || '';
  }

  private getAuthHeaders(): HeadersInit {
    const headers: HeadersInit = {
      'Content-Type': 'application/json',
    };

    // Solo en el cliente, agregar el token de autorización
    if (typeof window !== 'undefined') {
      const token = localStorage.getItem('accessToken');
      if (token) {
        headers.Authorization = `Bearer ${token}`;
      }
    }

    return headers;
  }

  async request<T = any>(
    endpoint: string, 
    options: RequestOptions = {}
  ): Promise<T> {
    const { requireAuth = true, ...fetchOptions } = options;
    
    const url = `${this.baseURL}${endpoint}`;
    
    console.log('🔶 [HTTP-SERVICE] Iniciando petición:', {
      method: fetchOptions.method || 'GET',
      url,
      requireAuth
    });
    
    const headers = {
      ...this.getAuthHeaders(),
      ...fetchOptions.headers,
    };

    console.log('🔶 [HTTP-SERVICE] Headers:', headers);

    // Si requiere autenticación pero no hay token, lanzar error
    if (requireAuth && typeof window !== 'undefined') {
      const token = localStorage.getItem('accessToken');
      if (!token) {
        console.log('❌ [HTTP-SERVICE] No hay token disponible');
        throw new Error('No hay token de autenticación disponible');
      }
    }

    try {
      console.log('🔶 [HTTP-SERVICE] Ejecutando fetch...');
      const response = await fetch(url, {
        ...fetchOptions,
        headers,
      });

      console.log('🔶 [HTTP-SERVICE] Fetch completado, procesando respuesta...');

      console.log('🔶 [HTTP-SERVICE] Respuesta recibida:', {
        status: response.status,
        statusText: response.statusText,
        ok: response.ok
      });

      // Si la respuesta es 401, limpiar el token y redirigir
      if (response.status === 401) {
        console.log('❌ [HTTP-SERVICE] Respuesta 401, limpiando sesión');
        if (typeof window !== 'undefined') {
          localStorage.removeItem('accessToken');
          localStorage.removeItem('user');
          window.location.href = '/login';
        }
        throw new Error('Sesión expirada');
      }

      console.log('🔶 [HTTP-SERVICE] Parseando JSON...');
      const data = await response.json();
      console.log('🔶 [HTTP-SERVICE] Datos parseados:', {
        success: data.success,
        hasData: !!data.data,
        hasError: !!data.error
      });

      if (!response.ok) {
        console.log('❌ [HTTP-SERVICE] Respuesta no OK:', data.error);
        throw new Error(data.error || `Error ${response.status}`);
      }

      console.log('✅ [HTTP-SERVICE] Petición exitosa');
      return data;
    } catch (error) {
      console.error('❌ [HTTP-SERVICE] Error en petición:', error);
      throw error;
    }
  }

  // Métodos de conveniencia
  async get<T = any>(endpoint: string, options?: RequestOptions): Promise<T> {
    return this.request<T>(endpoint, { ...options, method: 'GET' });
  }

  async post<T = any>(endpoint: string, data?: any, options?: RequestOptions): Promise<T> {
    return this.request<T>(endpoint, {
      ...options,
      method: 'POST',
      body: data ? JSON.stringify(data) : undefined,
    });
  }

  async put<T = any>(endpoint: string, data?: any, options?: RequestOptions): Promise<T> {
    return this.request<T>(endpoint, {
      ...options,
      method: 'PUT',
      body: data ? JSON.stringify(data) : undefined,
    });
  }

  async delete<T = any>(endpoint: string, options?: RequestOptions): Promise<T> {
    return this.request<T>(endpoint, { ...options, method: 'DELETE' });
  }
}

export const httpService = new HttpService();
export default httpService;
