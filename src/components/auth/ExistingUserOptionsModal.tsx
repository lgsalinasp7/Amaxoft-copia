"use client";

import React from "react";
import { X, LogIn, KeyRound, Mail, ArrowRight } from "lucide-react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

interface ExistingUserOptionsModalProps {
  isOpen: boolean;
  onClose: () => void;
  email: string;
  hasPassword?: boolean;
}

export const ExistingUserOptionsModal: React.FC<ExistingUserOptionsModalProps> = ({
  isOpen,
  onClose,
  email,
  hasPassword = true,
}) => {
  const router = useRouter();

  if (!isOpen) return null;

  const handleLogin = () => {
    onClose();
    // Redirigir al login con el email prellenado
    router.push(`/login?email=${encodeURIComponent(email)}`);
  };

  const handleRecoverPassword = () => {
    onClose();
    // Redirigir a recuperación de contraseña con el email prellenado
    router.push(`/forgot-password?email=${encodeURIComponent(email)}`);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-50 p-4">
      <Card className="w-full max-w-md shadow-xl border-2 border-gray-200">
        <CardHeader className="relative pb-4">
          <button
            onClick={onClose}
            className="absolute right-4 top-4 p-2 hover:bg-gray-100 rounded-lg transition-colors"
          >
            <X className="w-5 h-5 text-gray-400" />
          </button>
          <div className="pr-8">
            <CardTitle className="text-2xl font-bold text-gray-900 mb-2">
              Email ya registrado
            </CardTitle>
            <p className="text-sm text-gray-600">
              Este email ({email}) ya está registrado en nuestro sistema.
            </p>
          </div>
        </CardHeader>

        <CardContent className="space-y-4">
          <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
            <p className="text-sm text-blue-800">
              <strong>¿Qué deseas hacer?</strong>
            </p>
            <p className="text-xs text-blue-700 mt-1">
              Puedes iniciar sesión con tu cuenta existente o recuperar tu contraseña si la
              olvidaste.
            </p>
          </div>

          <div className="space-y-3">
            {/* Opción 1: Iniciar Sesión */}
            <Button
              onClick={handleLogin}
              className="w-full h-12 bg-gradient-to-r from-blue-600 to-blue-700 hover:from-blue-700 hover:to-blue-800 text-white font-semibold shadow-md hover:shadow-lg transition-all duration-200 flex items-center justify-center gap-2"
            >
              <LogIn className="w-5 h-5" />
              <span>Iniciar Sesión</span>
              <ArrowRight className="w-4 h-4 ml-auto" />
            </Button>

            {/* Opción 2: Recuperar Contraseña */}
            {hasPassword && (
              <Button
                onClick={handleRecoverPassword}
                variant="outline"
                className="w-full h-12 border-2 border-gray-300 hover:border-blue-500 hover:bg-blue-50 text-gray-700 font-semibold transition-all duration-200 flex items-center justify-center gap-2"
              >
                <KeyRound className="w-5 h-5" />
                <span>Recuperar Contraseña</span>
                <ArrowRight className="w-4 h-4 ml-auto" />
              </Button>
            )}

            {/* Mensaje si no tiene contraseña (usuario de Google OAuth) */}
            {!hasPassword && (
              <div className="bg-amber-50 border border-amber-200 rounded-lg p-3">
                <p className="text-xs text-amber-800 flex items-center gap-2">
                  <Mail className="w-4 h-4" />
                  <span>
                    Este usuario fue creado con Google. Usa el botón &quot;Iniciar Sesión&quot; y
                    luego selecciona &quot;Continuar con Google&quot;.
                  </span>
                </p>
              </div>
            )}
          </div>

          {/* Información adicional */}
          <div className="pt-4 border-t border-gray-200">
            <p className="text-xs text-gray-500 text-center">
              ¿Necesitas ayuda?{" "}
              <a href="/contacto" className="text-blue-600 hover:underline font-medium">
                Contáctanos
              </a>
            </p>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};
