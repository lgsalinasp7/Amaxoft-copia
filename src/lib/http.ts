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

    // El token se envía automáticamente desde cookies HttpOnly
    // No necesitamos leerlo desde localStorage ni agregarlo manualmente
    // El servidor lo leerá automáticamente de las cookies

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

    // Para requireAuth, el token se envía automáticamente desde cookies HttpOnly
    // No necesitamos verificar localStorage

    try {
      console.log('🔶 [HTTP-SERVICE] Ejecutando fetch...');
      const response = await fetch(url, {
        ...fetchOptions,
        headers,
        credentials: 'include', // Incluir cookies automáticamente (incluyendo HttpOnly)
      });

      console.log('🔶 [HTTP-SERVICE] Fetch completado, procesando respuesta...');

      console.log('🔶 [HTTP-SERVICE] Respuesta recibida:', {
        status: response.status,
        statusText: response.statusText,
        ok: response.ok
      });

      // Si la respuesta es 401, redirigir a login
      // La cookie HttpOnly se limpiará en el servidor si es necesario
      if (response.status === 401) {
        console.log('❌ [HTTP-SERVICE] Respuesta 401, sesión expirada');
        if (typeof window !== 'undefined') {
          // Limpiar cualquier dato local residual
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
        
        // Si la respuesta tiene formato estandarizado de error, preservarlo
        if (data.success === false && data.errorCode) {
          const apiError = {
            success: false,
            error: data.error || `Error ${response.status}`,
            errorCode: data.errorCode,
            statusCode: data.statusCode || response.status,
            details: data.details,
          };
          throw apiError;
        }
        
        // Si no, crear error con formato estandarizado
        throw {
          success: false,
          error: data.error || `Error ${response.status}`,
          errorCode: (data.errorCode as any) || 'INTERNAL_ERROR',
          statusCode: response.status,
          details: data.details,
        };
      }

      console.log('✅ [HTTP-SERVICE] Petición exitosa');
      return data;
    } catch (error) {
      console.error('❌ [HTTP-SERVICE] Error en petición:', error);
      
      // Si es un error de red o parseo, formatearlo
      if (error instanceof TypeError && error.message.includes('fetch')) {
        throw {
          success: false,
          error: 'Error de conexión. Verifica tu conexión a internet.',
          errorCode: 'EXTERNAL_SERVICE_ERROR' as any,
          statusCode: 0,
          details: { type: 'network_error', message: error.message },
        };
      }
      
      // Si es un error de JSON parse
      if (error instanceof SyntaxError) {
        throw {
          success: false,
          error: 'Error al procesar la respuesta del servidor',
          errorCode: 'INTERNAL_ERROR' as any,
          statusCode: 500,
          details: { type: 'parse_error', message: error.message },
        };
      }
      
      // Si ya es un error formateado, re-lanzarlo
      if (error && typeof error === 'object' && 'errorCode' in error) {
        throw error;
      }
      
      // Error genérico
      throw {
        success: false,
        error: error instanceof Error ? error.message : 'Error desconocido',
        errorCode: 'INTERNAL_ERROR' as any,
        statusCode: 500,
        details: { originalError: String(error) },
      };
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
