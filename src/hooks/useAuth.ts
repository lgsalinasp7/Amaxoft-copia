"use client";

import { useState, useEffect } from "react";
import {
  AuthUser,
  UserRole,
  UserType,
  DocumentType,
  TaxRegime,
  CompanyTaxRegime,
  RegisterCredentials,
} from "@/types/auth";
import { AuthService } from "@/lib/auth";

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
    // Obtener sesión inicial - solo una vez
    let isMounted = true;
    let hasRun = false;

    const getInitialSession = async () => {
      // Prevenir múltiples ejecuciones
      if (hasRun) return;
      hasRun = true;

      try {
        const currentUser = await AuthService.getCurrentUser();
        const currentSession = await AuthService.getSession();

        if (isMounted) {
          setUser(currentUser);
          setSession(currentSession);
        }
      } catch (err) {
        // No mostrar error si es un 401 (usuario no autenticado es válido)
        if (err && typeof err === "object" && "statusCode" in err && err.statusCode === 401) {
          // Usuario no autenticado - esto es normal en páginas públicas
          if (isMounted) {
            setUser(null);
            setSession(null);
          }
        } else if (isMounted) {
          setError("Error al cargar la sesión");
        }
      } finally {
        if (isMounted) {
          setLoading(false);
        }
      }
    };

    getInitialSession();

    return () => {
      isMounted = false;
    };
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
      return {
        success: true,
        hasCompletedPurchase: response.user?.hasCompletedPurchase || false,
      };
    } catch (err) {
      const errorMessage = "Error al iniciar sesión";
      setError(errorMessage);
      return { success: false, error: errorMessage };
    } finally {
      setLoading(false);
    }
  };

  const signUp = async (credentials: RegisterCredentials) => {
    console.log("🟢 [USE-AUTH] signUp llamado con:", {
      email: credentials.email,
      userType: credentials.userType,
    });

    try {
      setLoading(true);
      setError(null);

      console.log("🟢 [USE-AUTH] Llamando a AuthService.register...");
      const response = await AuthService.register(credentials);
      console.log("🟢 [USE-AUTH] Respuesta de AuthService.register:", {
        hasError: !!response.error,
        hasUser: !!response.user,
        hasSession: !!response.session,
      });

      if (response.error) {
        if (process.env.NODE_ENV === "development") {
          console.error("[USE-AUTH] Registration error:", response.error);
        }
        setError(response.error);
        return { success: false, error: response.error };
      }

      if (process.env.NODE_ENV === "development") {
        console.log("[USE-AUTH] Registration successful, saving user and session");
      }
      setUser(response.user);
      setSession(response.session);
      return { success: true, user: response.user };
    } catch (err: any) {
      if (process.env.NODE_ENV === "development") {
        console.error("[USE-AUTH] Exception in signUp:", err);
      }

      // Manejar errores del httpService que pueden venir como objetos vacíos
      let errorMessage = "Error al registrarse";
      if (err && typeof err === "object") {
        if (err.error && typeof err.error === "string") {
          errorMessage = err.error;
        } else if (err.message && typeof err.message === "string") {
          errorMessage = err.message;
        } else if (err.statusCode === 401) {
          errorMessage = "No autorizado. Por favor, intenta de nuevo.";
        } else if (err.statusCode === 400) {
          errorMessage = "Datos inválidos. Por favor, verifica la información.";
        }
      } else if (err instanceof Error) {
        errorMessage = err.message;
      }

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
      setError("Error al cerrar sesión");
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
      const errorMessage = "Error al enviar email de recuperación";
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
