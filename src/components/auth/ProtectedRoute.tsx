'use client';

import { useEffect, useState } from 'react';
import { useRouter, usePathname } from 'next/navigation';
import { useAuthStore } from '@/stores/auth-store';
import { UserRole as PrismaUserRole } from '@prisma/client';
import { Loader2 } from 'lucide-react';

interface ProtectedRouteProps {
  children: React.ReactNode;
  requiredRoles?: PrismaUserRole[];
  redirectTo?: string;
}

export function ProtectedRoute({ 
  children, 
  requiredRoles,
  redirectTo = '/login' 
}: ProtectedRouteProps) {
  const router = useRouter();
  const pathname = usePathname();
  const { user, isAuthenticated, isLoading, checkAuth } = useAuthStore();
  const [isChecking, setIsChecking] = useState(true);

  useEffect(() => {
    const verifyAuth = async () => {
      // Verificar autenticación
      await checkAuth();
      setIsChecking(false);
    };

    verifyAuth();
  }, [checkAuth]);

  useEffect(() => {
    if (!isChecking && !isLoading) {
      // Si no está autenticado, redirigir a login
      if (!isAuthenticated || !user) {
        const loginUrl = `${redirectTo}?redirect=${encodeURIComponent(pathname)}`;
        router.push(loginUrl);
        return;
      }

      // Si se requieren roles específicos, verificar
      if (requiredRoles && requiredRoles.length > 0) {
        const userRole = user.role as unknown as PrismaUserRole;
        
        if (!requiredRoles.includes(userRole)) {
          // Usuario no tiene los permisos necesarios
          console.warn(`Usuario con rol ${user.role} intenta acceder a ruta que requiere: ${requiredRoles.join(', ')}`);
          router.push('/dashboard'); // Redirigir al dashboard principal
          return;
        }
      }
    }
  }, [isChecking, isLoading, isAuthenticated, user, requiredRoles, router, redirectTo, pathname]);

  // Mostrar loading mientras se verifica la autenticación
  if (isChecking || isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <div className="text-center">
          <Loader2 className="h-12 w-12 animate-spin text-blue-600 mx-auto mb-4" />
          <p className="text-gray-600">Verificando autenticación...</p>
        </div>
      </div>
    );
  }

  // Si no está autenticado o no tiene permisos, no renderizar nada
  // (el useEffect se encargará de redirigir)
  if (!isAuthenticated || !user) {
    return null;
  }

  // Verificar roles si se especificaron
  if (requiredRoles && requiredRoles.length > 0) {
    const userRole = user.role as unknown as PrismaUserRole;
    
    if (!requiredRoles.includes(userRole)) {
      return null;
    }
  }

  // Usuario autenticado y con permisos correctos
  return <>{children}</>;
}

// Hook personalizado para verificar permisos en componentes
export function useRequireAuth(requiredRoles?: PrismaUserRole[]) {
  const { user, isAuthenticated } = useAuthStore();
  const [hasPermission, setHasPermission] = useState(false);

  useEffect(() => {
    if (!isAuthenticated || !user) {
      setHasPermission(false);
      return;
    }

    if (!requiredRoles || requiredRoles.length === 0) {
      setHasPermission(true);
      return;
    }

    const userRole = user.role as unknown as PrismaUserRole;
    setHasPermission(requiredRoles.includes(userRole));
  }, [isAuthenticated, user, requiredRoles]);

  return {
    isAuthenticated,
    hasPermission,
    user,
    userRole: user?.role as unknown as PrismaUserRole | undefined
  };
}

// Componente para mostrar contenido solo si el usuario tiene los permisos adecuados
interface RequireRoleProps {
  roles: PrismaUserRole[];
  children: React.ReactNode;
  fallback?: React.ReactNode;
}

export function RequireRole({ roles, children, fallback = null }: RequireRoleProps) {
  const { hasPermission } = useRequireAuth(roles);

  if (!hasPermission) {
    return <>{fallback}</>;
  }

  return <>{children}</>;
}

// Mapeo de roles para facilitar el uso
export const ROLES = {
  // Clientes
  USUARIO_ESTANDAR: PrismaUserRole.USST,
  USUARIO_PRO: PrismaUserRole.USPR,
  USUARIO_PLUS: PrismaUserRole.USPL,
  
  // Asesores
  ASESOR_INTERNO: PrismaUserRole.ASIN,
  ASESOR_EXTERNO: PrismaUserRole.ASEX,
  
  // Administradores
  ADMIN_NIVEL_1: PrismaUserRole.ADM1,
  ADMIN_NIVEL_2: PrismaUserRole.ADM2,
  
  // Dirección
  CEO_1: PrismaUserRole.CEO1,
  CEO_2: PrismaUserRole.CEO2,
  CEO_3: PrismaUserRole.CEO3,
  CEOM: PrismaUserRole.CEOM,
} as const;

// Grupos de roles para facilitar verificaciones
export const ROLE_GROUPS = {
  CLIENTES: [
    PrismaUserRole.USST,
    PrismaUserRole.USPR,
    PrismaUserRole.USPL,
  ],
  ASESORES: [
    PrismaUserRole.ASIN,
    PrismaUserRole.ASEX,
  ],
  ADMINISTRADORES: [
    PrismaUserRole.ADM1,
    PrismaUserRole.ADM2,
  ],
  DIRECCION: [
    PrismaUserRole.CEO1,
    PrismaUserRole.CEO2,
    PrismaUserRole.CEO3,
    PrismaUserRole.CEOM,
  ],
  TODOS_STAFF: [
    PrismaUserRole.ASIN,
    PrismaUserRole.ASEX,
    PrismaUserRole.ADM1,
    PrismaUserRole.ADM2,
    PrismaUserRole.CEO1,
    PrismaUserRole.CEO2,
    PrismaUserRole.CEO3,
    PrismaUserRole.CEOM,
  ],
} as const;

