"use client";

import { useState, useEffect, Suspense } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { motion } from "framer-motion";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent } from "@/components/ui/card";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Loader2, ArrowLeft, Mail, CheckCircle } from "lucide-react";
import Image from "next/image";
import { toast } from "sonner";

function ForgotPasswordContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const emailParam = searchParams?.get("email") || "";

  const [email, setEmail] = useState(emailParam);
  const [isLoading, setIsLoading] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);
  const [error, setError] = useState<string>("");

  useEffect(() => {
    // Prellenar email si viene como parámetro
    if (emailParam) {
      setEmail(emailParam);
    }
  }, [emailParam]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setIsSuccess(false);

    if (!email) {
      toast.error("Email requerido", {
        description: "Por favor ingresa tu email",
      });
      return;
    }

    // Validar formato de email
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
      toast.error("Email inválido", {
        description: "Por favor ingresa un email válido",
      });
      return;
    }

    setIsLoading(true);

    const loadingToast = toast.loading("Enviando solicitud...", {
      description: "Por favor espera un momento",
    });

    try {
      const response = await fetch("/api/auth/forgot-password", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ email }),
      });

      toast.dismiss(loadingToast);

      const result = await response.json();

      if (result.success) {
        setIsSuccess(true);
        toast.success("Email enviado", {
          description: result.message || "Revisa tu bandeja de entrada",
          duration: 5000,
        });
      } else {
        setError(result.error || "Error al enviar el email");
        toast.error("Error", {
          description: result.error || "No se pudo enviar el email de recuperación",
        });
      }
    } catch (error) {
      toast.dismiss(loadingToast);
      const errorMessage = error instanceof Error ? error.message : "Error desconocido";
      setError(errorMessage);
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
                Recuperar Contraseña
              </h1>
              <p className="text-gray-600">
                Ingresa tu email para recibir un enlace de recuperación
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
            <Card className="border-[3px] border-slate-300 rounded-2xl shadow-2xl bg-white/90 backdrop-blur-md">
              <CardContent className="pt-6">
                {isSuccess ? (
                  <div className="text-center space-y-4 py-4">
                    <div className="flex justify-center">
                      <div className="bg-green-100 rounded-full p-4">
                        <CheckCircle className="w-12 h-12 text-green-600" />
                      </div>
                    </div>
                    <h2 className="text-2xl font-bold text-gray-900">Email Enviado</h2>
                    <p className="text-gray-600">
                      Si el email está registrado, recibirás un enlace para recuperar tu contraseña.
                    </p>
                    <p className="text-sm text-gray-500">
                      Revisa tu bandeja de entrada y la carpeta de spam.
                    </p>
                    <div className="pt-4 space-y-2">
                      <Button
                        onClick={() => router.push("/login")}
                        className="w-full bg-gradient-to-r from-blue-600 to-blue-700 hover:from-blue-700 hover:to-blue-800"
                      >
                        Volver al Login
                      </Button>
                      <Button
                        variant="outline"
                        onClick={() => {
                          setIsSuccess(false);
                          setEmail("");
                        }}
                        className="w-full"
                      >
                        Enviar otro email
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
                      <Label htmlFor="email" className="text-gray-700 font-medium">
                        Correo electrónico
                      </Label>
                      <div className="relative">
                        <Mail className="absolute left-3 top-1/2 transform -translate-y-1/2 h-5 w-5 text-gray-400" />
                        <Input
                          id="email"
                          name="email"
                          type="email"
                          value={email}
                          onChange={(e) => setEmail(e.target.value)}
                          placeholder="tu@email.com"
                          className="pl-10 h-12 bg-white border-gray-200 focus:border-blue-500 focus:ring-blue-500"
                          required
                          disabled={isLoading}
                        />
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
                          Enviando...
                        </>
                      ) : (
                        "Enviar Enlace de Recuperación"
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

export default function ForgotPasswordPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen flex items-center justify-center">
          <Loader2 className="h-8 w-8 animate-spin text-blue-600" />
        </div>
      }
    >
      <ForgotPasswordContent />
    </Suspense>
  );
}
