"use client";

import { useState, useEffect } from 'react';
import { AuthUser, UserRole, UserType, DocumentType, TaxRegime, CompanyTaxRegime, RegisterCredentials } from '@/types/auth';
import { AuthService } from '@/lib/auth';

interface AuthState {
  user: AuthUser | null;
  session: any | null;
  loading: boolean;
  error: string | null;
}

interface AuthActions {
  signIn: (email: string, password: string) => Promise<{ success: boolean; error?: string }>;
  signUp: (credentials: RegisterCredentials) => Promise<{ success: boolean; error?: string }>;
  signOut: () => Promise<void>;
  resetPassword: (email: string) => Promise<{ success: boolean; error?: string }>;
  clearError: () => void;
}

export const useAuth = (): AuthState & AuthActions => {
  const [user, setUser] = useState<AuthUser | null>(null);
  const [session, setSession] = useState<any | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    // Obtener sesión inicial
    const getInitialSession = async () => {
      try {
        const currentUser = await AuthService.getCurrentUser();
        const currentSession = await AuthService.getSession();
        
        setUser(currentUser);
        setSession(currentSession);
      } catch (err) {
        setError('Error al cargar la sesión');
      } finally {
        setLoading(false);
      }
    };

    getInitialSession();
  }, []);

  const signIn = async (email: string, password: string) => {
    try {
      setLoading(true);
      setError(null);

      const response = await AuthService.login({ email, password });
      
      if (response.error) {
        setError(response.error);
        return { success: false, error: response.error };
      }

      setUser(response.user);
      setSession(response.session);
      return { success: true };
    } catch (err) {
      const errorMessage = 'Error al iniciar sesión';
      setError(errorMessage);
      return { success: false, error: errorMessage };
    } finally {
      setLoading(false);
    }
  };

  const signUp = async (credentials: RegisterCredentials) => {
    console.log('🟢 [USE-AUTH] signUp llamado con:', {
      email: credentials.email,
      userType: credentials.userType
    });

    try {
      setLoading(true);
      setError(null);

      console.log('🟢 [USE-AUTH] Llamando a AuthService.register...');
      const response = await AuthService.register(credentials);
      console.log('🟢 [USE-AUTH] Respuesta de AuthService.register:', {
        hasError: !!response.error,
        hasUser: !!response.user,
        hasSession: !!response.session
      });

      if (response.error) {
        console.log('❌ [USE-AUTH] Error en registro:', response.error);
        setError(response.error);
        return { success: false, error: response.error };
      }

      console.log('✅ [USE-AUTH] Registro exitoso, guardando usuario y sesión');
      setUser(response.user);
      setSession(response.session);
      return { success: true };
    } catch (err) {
      console.error('❌ [USE-AUTH] Excepción en signUp:', err);
      const errorMessage = 'Error al registrarse';
      setError(errorMessage);
      return { success: false, error: errorMessage };
    } finally {
      setLoading(false);
    }
  };

  const signOut = async () => {
    try {
      setLoading(true);
      setError(null);
      
      await AuthService.logout();
      setUser(null);
      setSession(null);
    } catch (err) {
      setError('Error al cerrar sesión');
    } finally {
      setLoading(false);
    }
  };

  const resetPassword = async (email: string) => {
    try {
      setLoading(true);
      setError(null);

      // En una implementación real, enviarías un email de recuperación
      // Por ahora simulamos el éxito
      return { success: true };
    } catch (err) {
      const errorMessage = 'Error al enviar email de recuperación';
      setError(errorMessage);
      return { success: false, error: errorMessage };
    } finally {
      setLoading(false);
    }
  };

  const clearError = () => {
    setError(null);
  };

  return {
    user,
    session,
    loading,
    error,
    signIn,
    signUp,
    signOut,
    resetPassword,
    clearError,
  };
};