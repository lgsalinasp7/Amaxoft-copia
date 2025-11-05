import { PrismaClient, UserRole as PrismaUserRole } from '@prisma/client';
import { AuthUser, LoginCredentials, RegisterCredentials, AuthResponse, UserRole } from '@/types/auth';
import { MockAuthService } from './auth-mock';
import { httpService } from './http';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';

const prisma = new PrismaClient();

// En el cliente, siempre usar los endpoints reales (no mock)
// El mock solo se usa en tests o cuando explícitamente se configura
const isDatabaseConfigured = typeof window !== 'undefined' ? true : !!process.env.DATABASE_URL;

export class AuthService {
  // Obtener usuario actual
  static async getCurrentUser(): Promise<AuthUser | null> {
    if (!isDatabaseConfigured) {
      return MockAuthService.getCurrentUser();
    }

    try {
      // Verificar si hay un usuario guardado en localStorage
      if (typeof window !== 'undefined') {
        const token = localStorage.getItem('accessToken');
        const userStr = localStorage.getItem('user');
        
        if (token && userStr) {
          const user = JSON.parse(userStr);
          return {
            id: user.id,
            email: user.email,
            role: user.role as UserRole,
            profile: undefined
          };
        }
      }
      return null;
    } catch (error) {
      console.error('Error getting current user:', error);
      return null;
    }
  }

  // Iniciar sesión
  static async login(credentials: LoginCredentials): Promise<AuthResponse> {
    if (!isDatabaseConfigured) {
      return MockAuthService.login(credentials);
    }

    try {
      // Llamar al endpoint de login usando el servicio HTTP
      const data = await httpService.post('/api/auth/login', credentials, { requireAuth: false });

      if (!data.success) {
        return { 
          user: null as any, 
          session: null, 
          error: data.error || 'Error al iniciar sesión' 
        };
      }

      // Guardar token en localStorage y cookies
      if (typeof window !== 'undefined') {
        localStorage.setItem('accessToken', data.data.accessToken);
        localStorage.setItem('user', JSON.stringify(data.data.user));
        
        // También guardar en cookies para el middleware
        document.cookie = `accessToken=${data.data.accessToken}; path=/; max-age=${30 * 24 * 60 * 60}; secure; samesite=strict`;
      }

      const authUser: AuthUser = {
        id: data.data.user.id,
        email: data.data.user.email,
        role: data.data.user.role as UserRole,
        profile: undefined,
        hasCompletedPurchase: data.data.user.hasCompletedPurchase || false,
        purchaseDate: data.data.user.purchaseDate,
        membershipId: data.data.user.membershipId
      };

      return { 
        user: authUser, 
        session: { access_token: data.data.accessToken } 
      };
    } catch (error) {
      return { 
        user: null as any, 
        session: null, 
        error: error instanceof Error ? error.message : 'Error desconocido' 
      };
    }
  }

  // Registro
  static async register(credentials: RegisterCredentials): Promise<AuthResponse> {
    console.log('🟡 [AUTH-SERVICE] register llamado con:', {
      email: credentials.email,
      userType: credentials.userType
    });

    if (!isDatabaseConfigured) {
      console.log('⚠️ [AUTH-SERVICE] Base de datos no configurada, usando mock');
      return MockAuthService.register(credentials);
    }

    try {
      console.log('🟡 [AUTH-SERVICE] Llamando a httpService.post /api/auth/register...');
      console.log('🟡 [AUTH-SERVICE] Datos completos:', JSON.stringify(credentials, null, 2));
      
      const data = await httpService.post('/api/auth/register', credentials, { requireAuth: false });
      
      console.log('🟡 [AUTH-SERVICE] Respuesta del servidor:', {
        success: data.success,
        hasData: !!data.data,
        error: data.error
      });

      if (!data.success) {
        console.log('❌ [AUTH-SERVICE] Error en respuesta del servidor:', data.error);
        return { 
          user: null as any, 
          session: null, 
          error: data.error || 'Error al registrarse' 
        };
      }

      // Guardar token en localStorage y cookies
      if (typeof window !== 'undefined') {
        console.log('🟡 [AUTH-SERVICE] Guardando token en localStorage y cookies');
        localStorage.setItem('accessToken', data.data.accessToken);
        localStorage.setItem('user', JSON.stringify(data.data.user));
        
        // También guardar en cookies para el middleware
        document.cookie = `accessToken=${data.data.accessToken}; path=/; max-age=${30 * 24 * 60 * 60}; secure; samesite=strict`;
        console.log('✅ [AUTH-SERVICE] Token guardado exitosamente');
      }

      const authUser: AuthUser = {
        id: data.data.user.id,
        email: data.data.user.email,
        role: data.data.user.role as UserRole,
        profile: undefined,
        hasCompletedPurchase: data.data.user.hasCompletedPurchase || false,
        purchaseDate: data.data.user.purchaseDate,
        membershipId: data.data.user.membershipId
      };

      console.log('✅ [AUTH-SERVICE] Registro completado exitosamente');

      return { 
        user: authUser, 
        session: { access_token: data.data.accessToken } 
      };
    } catch (error) {
      console.error('❌ [AUTH-SERVICE] Excepción en register:', error);
      return { 
        user: null as any, 
        session: null, 
        error: error instanceof Error ? error.message : 'Error desconocido' 
      };
    }
  }

  // Cerrar sesión
  static async logout(): Promise<{ error?: string }> {
    if (!isDatabaseConfigured) {
      return MockAuthService.logout();
    }

    try {
      // Limpiar localStorage y cookies
      if (typeof window !== 'undefined') {
        localStorage.removeItem('accessToken');
        localStorage.removeItem('user');
        
        // Limpiar cookie también
        document.cookie = 'accessToken=; path=/; max-age=0';
      }

      // En una implementación real, también invalidarías el token en el servidor
      return {};
    } catch (error) {
      return { error: error instanceof Error ? error.message : 'Error desconocido' };
    }
  }

  // Verificar si el usuario está autenticado
  static async isAuthenticated(): Promise<boolean> {
    if (!isDatabaseConfigured) {
      return MockAuthService.isAuthenticated();
    }

    try {
      // En una implementación real, verificarías el token JWT
      return false;
    } catch (error) {
      return false;
    }
  }

  // Obtener sesión actual
  static async getSession() {
    if (!isDatabaseConfigured) {
      return MockAuthService.getSession();
    }

    try {
      // En una implementación real, verificarías el token JWT
      return null;
    } catch (error) {
      return null;
    }
  }

  // Generar ID personalizado
  private static async generateCustomId(role: UserRole): Promise<string> {
    const sequence = await prisma.userIdSequence.findUnique({
      where: { rolePrefix: role }
    });

    if (!sequence) {
      throw new Error(`Secuencia no encontrada para el rol: ${role}`);
    }

    const newNumber = sequence.lastNumber + 1;
    const customId = `${role}-${newNumber.toString().padStart(6, '0')}`;

    await prisma.userIdSequence.update({
      where: { rolePrefix: role },
      data: { lastNumber: newNumber }
    });

    return customId;
  }
}