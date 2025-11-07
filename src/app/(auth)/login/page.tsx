"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { motion } from "framer-motion";
import { useAuth } from "@/hooks/useAuth";
import { useAuthStore } from "@/stores/auth-store";
import { LoginCredentials } from "@/types/auth";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent } from "@/components/ui/card";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Loader2, Eye, EyeOff, ArrowLeft, Lock, Mail } from "lucide-react";
import Image from "next/image";
import { toast } from "sonner";

export default function LoginPage() {
  const router = useRouter();
  const { signIn, loading: isLoading } = useAuth();
  const { checkAuth } = useAuthStore();

  const [formData, setFormData] = useState<LoginCredentials>({
    email: "",
    password: "",
  });
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState<string>("");

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");

    if (!formData.email || !formData.password) {
      toast.error("Campos incompletos", {
        description: "Por favor completa todos los campos",
      });
      return;
    }

    // Toast de loading
    const loadingToast = toast.loading("Iniciando sesión...", {
      description: "Verificando tus credenciales",
    });

    const result = await signIn(formData.email, formData.password);

    // Dismiss loading toast
    toast.dismiss(loadingToast);

    if (result.success) {
      // Actualizar el store de autenticación para que el Header detecte la sesión
      await checkAuth();
      
      // Toast de éxito
      const hasCompletedPurchase = 'hasCompletedPurchase' in result ? result.hasCompletedPurchase : false;
      
      toast.success("¡Bienvenido de nuevo!", {
        description: hasCompletedPurchase 
          ? "Ingresando al dashboard..." 
          : "Redirigiendo a la página principal...",
        duration: 2000,
      });

      setTimeout(() => {
        // Redirigir según estado de compra
        if (hasCompletedPurchase) {
          router.push("/dashboard");
        } else {
          router.push("/"); // Landing page para usuarios sin compra
        }
      }, 1000);
    } else {
      // Toast de error
      toast.error("Error al iniciar sesión", {
        description: result.error || "Credenciales inválidas",
        duration: 5000,
      });

      setError(result.error || "Error al iniciar sesión");
    }
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  return (
    <section className="relative min-h-screen flex items-center justify-center overflow-hidden">
      {/* Background gradient - igual que landing page */}
      <div className="absolute inset-0 bg-gradient-to-br from-blue-50 via-white to-purple-50" />

      {/* Grid pattern overlay */}
      <div className="absolute inset-0 bg-[url('/grid-pattern.svg')] opacity-20" />

      {/* Decorative elements - círculos difuminados */}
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
          onClick={() => router.push("/")}
          className="text-gray-600 hover:text-gray-900"
        >
          <ArrowLeft className="mr-2 h-4 w-4" />
          Volver al inicio
        </Button>
      </motion.div>

      {/* Content container */}
      <div className="container relative z-10 mx-auto px-4 py-12">
        <div className="flex flex-col items-center">
          {/* Logo y título - Área transparente para mostrar pieza de fondo */}
          <motion.div
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
            className="text-center mb-8 relative z-10"
          >
            {/* Área transparente para mostrar la pieza de fondo */}
            <div className="relative">
              {/* Logo de Amaxoft */}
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

              {/* Título con fondo semi-transparente para mejor legibilidad */}
              <div className="bg-white/90 backdrop-blur-sm rounded-2xl px-6 py-4 shadow-lg">
                <h1 className="text-3xl sm:text-4xl font-bold text-gray-900 mb-2">
                  Iniciar Sesión
                </h1>
                <p className="text-gray-600">
                  Accede a tu cuenta de{" "}
                  <span className="bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent font-semibold">
                    Amaxoft
                  </span>
                </p>
              </div>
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
                        value={formData.email}
                        onChange={handleInputChange}
                        placeholder="tu@email.com"
                        className="pl-10 h-12 bg-white border-gray-200 focus:border-blue-500 focus:ring-blue-500"
                        required
                        disabled={isLoading}
                      />
                    </div>
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="password" className="text-gray-700 font-medium">
                      Contraseña
                    </Label>
                    <div className="relative">
                      <Lock className="absolute left-3 top-1/2 transform -translate-y-1/2 h-5 w-5 text-gray-400" />
                      <Input
                        id="password"
                        name="password"
                        type={showPassword ? "text" : "password"}
                        value={formData.password}
                        onChange={handleInputChange}
                        placeholder="••••••••"
                        className="pl-10 pr-12 h-12 bg-white border-gray-200 focus:border-blue-500 focus:ring-blue-500"
                        required
                        disabled={isLoading}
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
                  </div>

                  <Button
                    type="submit"
                    className="w-full h-12 text-base bg-gradient-to-r from-blue-600 to-blue-700 hover:from-blue-700 hover:to-blue-800 shadow-lg hover:shadow-xl transition-all duration-200"
                    disabled={isLoading}
                  >
                    {isLoading ? (
                      <>
                        <Loader2 className="mr-2 h-5 w-5 animate-spin" />
                        Iniciando sesión...
                      </>
                    ) : (
                      "Iniciar Sesión"
                    )}
                  </Button>
                </form>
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
