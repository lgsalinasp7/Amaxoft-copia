"use client";

import { useState, useEffect, Suspense } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { motion } from "framer-motion";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent } from "@/components/ui/card";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Loader2, ArrowLeft, Lock, Eye, EyeOff, CheckCircle, AlertCircle } from "lucide-react";
import Image from "next/image";
import { toast } from "sonner";

function ResetPasswordContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const tokenParam = searchParams?.get("token") || "";

  const [token, setToken] = useState(tokenParam);
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);
  const [error, setError] = useState<string>("");
  const [tokenValid, setTokenValid] = useState<boolean | null>(null);

  useEffect(() => {
    // Verificar token al cargar la página
    if (tokenParam) {
      setToken(tokenParam);
      // El token se validará cuando el usuario intente cambiar la contraseña
      setTokenValid(null);
    } else {
      setTokenValid(false);
      setError("Token de recuperación no proporcionado");
    }
  }, [tokenParam]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");

    // Validaciones
    if (!token) {
      toast.error("Token requerido", {
        description: "El enlace de recuperación no es válido",
      });
      return;
    }

    if (!password || !confirmPassword) {
      toast.error("Campos incompletos", {
        description: "Por favor completa todos los campos",
      });
      return;
    }

    if (password.length < 8) {
      toast.error("Contraseña inválida", {
        description: "La contraseña debe tener al menos 8 caracteres",
      });
      return;
    }

    if (password !== confirmPassword) {
      toast.error("Contraseñas no coinciden", {
        description: "Las contraseñas deben ser iguales",
      });
      return;
    }

    setIsLoading(true);

    const loadingToast = toast.loading("Restableciendo contraseña...", {
      description: "Por favor espera un momento",
    });

    try {
      const response = await fetch("/api/auth/reset-password", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          token,
          password,
          confirmPassword,
        }),
      });

      toast.dismiss(loadingToast);

      const result = await response.json();

      if (result.success) {
        setIsSuccess(true);
        setTokenValid(true);
        toast.success("Contraseña restablecida", {
          description: result.message || "Tu contraseña ha sido restablecida exitosamente",
          duration: 5000,
        });
      } else {
        setError(result.error || "Error al restablecer la contraseña");
        setTokenValid(false);
        toast.error("Error", {
          description: result.error || "No se pudo restablecer la contraseña",
        });
      }
    } catch (error) {
      toast.dismiss(loadingToast);
      const errorMessage = error instanceof Error ? error.message : "Error desconocido";
      setError(errorMessage);
      setTokenValid(false);
      toast.error("Error", {
        description: "Ocurrió un error inesperado",
      });
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <section className="relative min-h-screen flex items-center justify-center overflow-hidden">
      {/* Background gradient */}
      <div className="absolute inset-0 bg-gradient-to-br from-blue-50 via-white to-purple-50" />

      {/* Grid pattern overlay */}
      <div className="absolute inset-0 bg-[url('/grid-pattern.svg')] opacity-20" />

      {/* Decorative elements */}
      <div className="absolute top-1/4 left-10 w-32 h-32 bg-blue-200 rounded-full opacity-20 blur-3xl animate-pulse" />
      <div
        className="absolute top-1/3 right-10 w-40 h-40 bg-purple-200 rounded-full opacity-20 blur-3xl animate-pulse"
        style={{ animationDelay: "1s" }}
      />
      <div
        className="absolute bottom-1/4 left-1/3 w-36 h-36 bg-pink-200 rounded-full opacity-20 blur-3xl animate-pulse"
        style={{ animationDelay: "2s" }}
      />

      {/* Decorative image - pieza01.png - Esquina inferior derecha */}
      <div className="absolute bottom-20 right-8 w-96 h-96 opacity-70 pointer-events-none hidden lg:block">
        <Image
          src="/optimized/pieza01_xl.webp"
          alt="Decoración"
          width={384}
          height={384}
          className="object-contain"
          style={{ width: "auto", height: "auto" }}
        />
      </div>

      {/* Decorative image - pieza01.png - Lado izquierdo del formulario */}
      <div className="absolute top-1/2 left-8 w-80 h-80 opacity-60 pointer-events-none hidden lg:block transform -translate-y-1/2">
        <Image
          src="/optimized/pieza01_lg.webp"
          alt="Decoración"
          width={320}
          height={320}
          className="object-contain transform rotate-180"
          style={{ width: "auto", height: "auto" }}
        />
      </div>

      {/* Back button */}
      <motion.div
        initial={{ opacity: 0, x: -20 }}
        animate={{ opacity: 1, x: 0 }}
        className="absolute top-8 left-8 z-20"
      >
        <Button
          variant="ghost"
          onClick={() => router.push("/login")}
          className="text-gray-600 hover:text-gray-900"
        >
          <ArrowLeft className="mr-2 h-4 w-4" />
          Volver al login
        </Button>
      </motion.div>

      {/* Content container */}
      <div className="container relative z-10 mx-auto px-4 py-12">
        <div className="flex flex-col items-center">
          {/* Logo y título */}
          <motion.div
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
            className="text-center mb-8"
          >
            <div className="inline-flex items-center justify-center mb-4">
              <Image
                src="/amasoftLogoRec.svg"
                alt="Amaxoft Logo"
                width={140}
                height={56}
                className="w-32 h-auto md:w-36 md:h-auto drop-shadow-lg"
                priority
              />
            </div>

            <div className="bg-white/90 backdrop-blur-sm rounded-2xl px-6 py-4 shadow-lg">
              <h1 className="text-3xl sm:text-4xl font-bold text-gray-900 mb-2">
                Restablecer Contraseña
              </h1>
              <p className="text-gray-600">
                Ingresa tu nueva contraseña para completar la recuperación
              </p>
            </div>
          </motion.div>

          {/* Form card */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.1 }}
            className="w-full max-w-md"
          >
            <Card className="border-[3px] border-slate-300 rounded-2xl shadow-2xl bg-white/90 backdrop-blur-md hover:border-amaxoft-blue/70 transition-all duration-300 group">
              <CardContent className="pt-6">
                {isSuccess ? (
                  <div className="text-center space-y-4 py-4">
                    <div className="flex justify-center">
                      <div className="bg-green-100 rounded-full p-4">
                        <CheckCircle className="w-12 h-12 text-green-600" />
                      </div>
                    </div>
                    <h2 className="text-2xl font-bold text-gray-900">Contraseña Restablecida</h2>
                    <p className="text-gray-600">
                      Tu contraseña ha sido restablecida exitosamente. Ya puedes iniciar sesión con
                      tu nueva contraseña.
                    </p>
                    <div className="pt-4">
                      <Button
                        onClick={() => router.push("/login")}
                        className="w-full h-12 text-base bg-gradient-to-r from-blue-600 to-blue-700 hover:from-blue-700 hover:to-blue-800 shadow-lg hover:shadow-xl transition-all duration-200"
                      >
                        Ir al Login
                      </Button>
                    </div>
                  </div>
                ) : tokenValid === false && error ? (
                  <div className="text-center space-y-4 py-4">
                    <div className="flex justify-center">
                      <div className="bg-red-100 rounded-full p-4">
                        <AlertCircle className="w-12 h-12 text-red-600" />
                      </div>
                    </div>
                    <h2 className="text-2xl font-bold text-gray-900">Enlace Inválido</h2>
                    <Alert variant="destructive" className="border-red-200">
                      <AlertDescription>{error}</AlertDescription>
                    </Alert>
                    <p className="text-sm text-gray-600">
                      El enlace de recuperación no es válido o ha expirado. Por favor solicita un
                      nuevo enlace.
                    </p>
                    <div className="pt-4 space-y-2">
                      <Button
                        onClick={() => router.push("/forgot-password")}
                        className="w-full bg-gradient-to-r from-blue-600 to-blue-700 hover:from-blue-700 hover:to-blue-800"
                      >
                        Solicitar Nuevo Enlace
                      </Button>
                      <Button
                        variant="outline"
                        onClick={() => router.push("/login")}
                        className="w-full"
                      >
                        Volver al Login
                      </Button>
                    </div>
                  </div>
                ) : (
                  <form onSubmit={handleSubmit} className="space-y-5">
                    {error && (
                      <motion.div
                        initial={{ opacity: 0, scale: 0.95 }}
                        animate={{ opacity: 1, scale: 1 }}
                      >
                        <Alert variant="destructive" className="border-red-200">
                          <AlertDescription>{error}</AlertDescription>
                        </Alert>
                      </motion.div>
                    )}

                    <div className="space-y-2">
                      <Label htmlFor="password" className="text-gray-700 font-medium">
                        Nueva Contraseña <span className="text-red-500">*</span>
                      </Label>
                      <div className="relative">
                        <Lock className="absolute left-3 top-1/2 transform -translate-y-1/2 h-5 w-5 text-gray-400" />
                        <Input
                          id="password"
                          name="password"
                          type={showPassword ? "text" : "password"}
                          value={password}
                          onChange={(e) => setPassword(e.target.value)}
                          placeholder="Mínimo 8 caracteres"
                          className="pl-10 pr-12 h-12 bg-white border-gray-200 focus:border-blue-500 focus:ring-blue-500"
                          required
                          disabled={isLoading}
                          minLength={8}
                        />
                        <Button
                          type="button"
                          variant="ghost"
                          size="sm"
                          className="absolute right-0 top-0 h-full px-3 hover:bg-transparent"
                          onClick={() => setShowPassword(!showPassword)}
                          disabled={isLoading}
                        >
                          {showPassword ? (
                            <EyeOff className="h-4 w-4 text-gray-400" />
                          ) : (
                            <Eye className="h-4 w-4 text-gray-400" />
                          )}
                        </Button>
                      </div>
                      <p className="text-xs text-gray-500">
                        La contraseña debe tener al menos 8 caracteres
                      </p>
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="confirmPassword" className="text-gray-700 font-medium">
                        Confirmar Contraseña <span className="text-red-500">*</span>
                      </Label>
                      <div className="relative">
                        <Lock className="absolute left-3 top-1/2 transform -translate-y-1/2 h-5 w-5 text-gray-400" />
                        <Input
                          id="confirmPassword"
                          name="confirmPassword"
                          type={showConfirmPassword ? "text" : "password"}
                          value={confirmPassword}
                          onChange={(e) => setConfirmPassword(e.target.value)}
                          placeholder="Confirma tu contraseña"
                          className="pl-10 pr-12 h-12 bg-white border-gray-200 focus:border-blue-500 focus:ring-blue-500"
                          required
                          disabled={isLoading}
                          minLength={8}
                        />
                        <Button
                          type="button"
                          variant="ghost"
                          size="sm"
                          className="absolute right-0 top-0 h-full px-3 hover:bg-transparent"
                          onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                          disabled={isLoading}
                        >
                          {showConfirmPassword ? (
                            <EyeOff className="h-4 w-4 text-gray-400" />
                          ) : (
                            <Eye className="h-4 w-4 text-gray-400" />
                          )}
                        </Button>
                      </div>
                    </div>

                    <Button
                      type="submit"
                      className="w-full h-12 text-base bg-gradient-to-r from-blue-600 to-blue-700 hover:from-blue-700 hover:to-blue-800 shadow-lg hover:shadow-xl transition-all duration-200"
                      disabled={isLoading}
                    >
                      {isLoading ? (
                        <>
                          <Loader2 className="mr-2 h-5 w-5 animate-spin" />
                          Restableciendo...
                        </>
                      ) : (
                        "Restablecer Contraseña"
                      )}
                    </Button>
                  </form>
                )}
              </CardContent>
            </Card>
          </motion.div>

          {/* Trust indicators */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.3 }}
            className="mt-8 text-center"
          >
            <p className="text-xs text-gray-500">
              🔒 Conexión segura y cifrada • Protegemos tus datos
            </p>
          </motion.div>
        </div>
      </div>
    </section>
  );
}

export default function ResetPasswordPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen flex items-center justify-center">
          <Loader2 className="h-8 w-8 animate-spin text-blue-600" />
        </div>
      }
    >
      <ResetPasswordContent />
    </Suspense>
  );
}
