"use client";

/**
 * Página de Registro
 *
 * Permite a usuarios nuevos crear una cuenta en Amaxoft.
 * Soporta pre-llenado de email desde query params (para invitaciones).
 */

import { useState, useEffect, Suspense } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useRouter, useSearchParams } from "next/navigation";
import { motion } from "framer-motion";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent } from "@/components/ui/card";
import { Alert, AlertDescription } from "@/components/ui/alert";
import {
  Form,
  FormField,
  FormItem,
  FormLabel,
  FormControl,
  FormMessage,
} from "@/components/ui/form";
import {
  Loader2,
  Eye,
  EyeOff,
  ArrowLeft,
  Lock,
  Mail,
  User,
  AlertCircle,
  Phone,
} from "lucide-react";
import { Checkbox } from "@/components/ui/checkbox";
import Image from "next/image";
import Link from "next/link";
import { toast } from "sonner";
import { z } from "zod";
import { isValidRedirect } from "@/lib/auth-utils";

const registerSchema = z
  .object({
    name: z
      .string()
      .min(2, "El nombre debe tener al menos 2 caracteres")
      .max(100, "El nombre es muy largo"),
    email: z.string().email("Email inválido").min(1, "El email es requerido"),
    phone: z.string().min(7, "El teléfono debe tener al menos 7 dígitos"),
    password: z
      .string()
      .min(8, "La contraseña debe tener al menos 8 caracteres")
      .max(100, "La contraseña es muy larga"),
    confirmPassword: z.string().min(1, "Confirma tu contraseña"),
    acceptDataPolicy: z.boolean().refine((val) => val === true, {
      message: "Debes aceptar la Política de Datos",
    }),
    acceptTerms: z.boolean().refine((val) => val === true, {
      message: "Debes aceptar los Términos y Condiciones",
    }),
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: "Las contraseñas no coinciden",
    path: ["confirmPassword"],
  });

type RegisterFormData = z.infer<typeof registerSchema>;

function RegisterContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);

  const emailFromParams = searchParams?.get("email") ?? "";
  const redirectParam = searchParams?.get("redirect") ?? "";
  // Validar que el redirect sea una URL interna segura
  const redirectTo = isValidRedirect(redirectParam) ? redirectParam : "";

  const form = useForm<RegisterFormData>({
    resolver: zodResolver(registerSchema),
    defaultValues: {
      name: "",
      email: emailFromParams,
      phone: "",
      password: "",
      confirmPassword: "",
      acceptDataPolicy: false,
      acceptTerms: false,
    },
    mode: "onBlur",
  });

  // Pre-llenar email si viene en los params
  useEffect(() => {
    if (emailFromParams) {
      form.setValue("email", emailFromParams);
    }
  }, [emailFromParams, form]);

  const onSubmit = async (data: RegisterFormData) => {
    setIsLoading(true);

    const loadingToast = toast.loading("Creando tu cuenta...", {
      description: "Por favor espera",
    });

    try {
      const response = await fetch("/api/auth/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: data.name,
          email: data.email,
          phone: data.phone,
          password: data.password,
          acceptDataPolicy: data.acceptDataPolicy,
          acceptTerms: data.acceptTerms,
        }),
      });

      const result = await response.json();

      toast.dismiss(loadingToast);

      if (result.success) {
        toast.success("¡Cuenta creada exitosamente!", {
          description: "Ahora puedes iniciar sesión",
          duration: 3000,
        });

        // Redirigir a login con el redirect original si existe
        const loginUrl = redirectTo
          ? `/login?redirect=${encodeURIComponent(redirectTo)}`
          : "/login";

        setTimeout(() => {
          router.push(loginUrl);
        }, 1000);
      } else {
        // Manejar errores específicos
        if (result.error?.includes("ya existe") || result.error?.includes("already exists")) {
          form.setError("email", {
            type: "server",
            message: "Este email ya está registrado",
          });
          toast.error("Email ya registrado", {
            description: "Intenta iniciar sesión o usa otro email",
          });
        } else {
          form.setError("root", {
            message: result.error || "Error al crear la cuenta",
          });
          toast.error("Error al registrar", {
            description: result.error || "Por favor intenta de nuevo",
          });
        }
      }
    } catch (error) {
      toast.dismiss(loadingToast);
      toast.error("Error de conexión", {
        description: "Por favor verifica tu conexión e intenta de nuevo",
      });
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <section className="relative min-h-screen flex items-center justify-center overflow-hidden">
      {/* Background gradient */}
      <div className="absolute inset-0 bg-gradient-to-br from-blue-50 via-white to-purple-50" />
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
          {/* Logo y título */}
          <motion.div
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
            className="text-center mb-8 relative z-10"
          >
            <div className="relative">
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
                <h1 className="text-3xl sm:text-4xl font-bold text-gray-900 mb-2">Crear Cuenta</h1>
                <p className="text-gray-600">
                  Únete a{" "}
                  <span className="bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent font-semibold">
                    Amaxoft
                  </span>
                </p>
              </div>
            </div>
          </motion.div>

          {/* Info de invitación si viene con email */}
          {emailFromParams && (
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              className="w-full max-w-md mb-4"
            >
              <Alert className="border-blue-200 bg-blue-50">
                <Mail className="h-4 w-4 text-blue-600" />
                <AlertDescription className="text-blue-800">
                  Crea tu cuenta con el email <strong>{emailFromParams}</strong> para aceptar la
                  invitación pendiente.
                </AlertDescription>
              </Alert>
            </motion.div>
          )}

          {/* Form card */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.1 }}
            className="w-full max-w-md"
          >
            <Card className="border-[3px] border-slate-300 rounded-2xl shadow-2xl bg-white/90 backdrop-blur-md hover:border-blue-400/70 transition-all duration-300">
              <CardContent className="pt-6">
                <Form {...form}>
                  <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
                    {/* Error general */}
                    {form.formState.errors.root && (
                      <motion.div
                        initial={{ opacity: 0, scale: 0.95 }}
                        animate={{ opacity: 1, scale: 1 }}
                      >
                        <Alert variant="destructive" className="border-red-200">
                          <AlertCircle className="h-4 w-4" />
                          <AlertDescription>{form.formState.errors.root.message}</AlertDescription>
                        </Alert>
                      </motion.div>
                    )}

                    {/* Nombre */}
                    <FormField
                      control={form.control}
                      name="name"
                      render={({ field, fieldState }) => (
                        <FormItem>
                          <FormLabel className="text-gray-700 font-medium">
                            Nombre completo
                          </FormLabel>
                          <FormControl>
                            <div className="relative">
                              <User
                                className={`absolute left-3 top-1/2 transform -translate-y-1/2 h-5 w-5 ${
                                  fieldState.error ? "text-red-500" : "text-gray-400"
                                }`}
                              />
                              <Input
                                {...field}
                                placeholder="Tu nombre"
                                className={`pl-10 h-12 bg-white border-gray-200 focus:border-blue-500 focus:ring-blue-500 ${
                                  fieldState.error
                                    ? "border-red-500 focus-visible:border-red-500"
                                    : ""
                                }`}
                                disabled={isLoading}
                              />
                            </div>
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />

                    {/* Email */}
                    <FormField
                      control={form.control}
                      name="email"
                      render={({ field, fieldState }) => (
                        <FormItem>
                          <FormLabel className="text-gray-700 font-medium">
                            Correo electrónico
                          </FormLabel>
                          <FormControl>
                            <div className="relative">
                              <Mail
                                className={`absolute left-3 top-1/2 transform -translate-y-1/2 h-5 w-5 ${
                                  fieldState.error ? "text-red-500" : "text-gray-400"
                                }`}
                              />
                              <Input
                                {...field}
                                type="email"
                                placeholder="tu@email.com"
                                className={`pl-10 h-12 bg-white border-gray-200 focus:border-blue-500 focus:ring-blue-500 ${
                                  fieldState.error
                                    ? "border-red-500 focus-visible:border-red-500"
                                    : ""
                                } ${emailFromParams ? "bg-gray-50" : ""}`}
                                disabled={isLoading || !!emailFromParams}
                              />
                            </div>
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />

                    {/* Teléfono */}
                    <FormField
                      control={form.control}
                      name="phone"
                      render={({ field, fieldState }) => (
                        <FormItem>
                          <FormLabel className="text-gray-700 font-medium">Teléfono</FormLabel>
                          <FormControl>
                            <div className="relative">
                              <Phone
                                className={`absolute left-3 top-1/2 transform -translate-y-1/2 h-5 w-5 ${
                                  fieldState.error ? "text-red-500" : "text-gray-400"
                                }`}
                              />
                              <Input
                                {...field}
                                type="tel"
                                placeholder="+57 300 123 4567"
                                className={`pl-10 h-12 bg-white border-gray-200 focus:border-blue-500 focus:ring-blue-500 ${
                                  fieldState.error
                                    ? "border-red-500 focus-visible:border-red-500"
                                    : ""
                                }`}
                                disabled={isLoading}
                              />
                            </div>
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />

                    {/* Contraseña */}
                    <FormField
                      control={form.control}
                      name="password"
                      render={({ field, fieldState }) => (
                        <FormItem>
                          <FormLabel className="text-gray-700 font-medium">Contraseña</FormLabel>
                          <FormControl>
                            <div className="relative">
                              <Lock
                                className={`absolute left-3 top-1/2 transform -translate-y-1/2 h-5 w-5 ${
                                  fieldState.error ? "text-red-500" : "text-gray-400"
                                }`}
                              />
                              <Input
                                {...field}
                                type={showPassword ? "text" : "password"}
                                placeholder="Mínimo 6 caracteres"
                                className={`pl-10 pr-12 h-12 bg-white border-gray-200 focus:border-blue-500 focus:ring-blue-500 ${
                                  fieldState.error
                                    ? "border-red-500 focus-visible:border-red-500"
                                    : ""
                                }`}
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
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />

                    {/* Confirmar contraseña */}
                    <FormField
                      control={form.control}
                      name="confirmPassword"
                      render={({ field, fieldState }) => (
                        <FormItem>
                          <FormLabel className="text-gray-700 font-medium">
                            Confirmar contraseña
                          </FormLabel>
                          <FormControl>
                            <div className="relative">
                              <Lock
                                className={`absolute left-3 top-1/2 transform -translate-y-1/2 h-5 w-5 ${
                                  fieldState.error ? "text-red-500" : "text-gray-400"
                                }`}
                              />
                              <Input
                                {...field}
                                type={showConfirmPassword ? "text" : "password"}
                                placeholder="Repite tu contraseña"
                                className={`pl-10 pr-12 h-12 bg-white border-gray-200 focus:border-blue-500 focus:ring-blue-500 ${
                                  fieldState.error
                                    ? "border-red-500 focus-visible:border-red-500"
                                    : ""
                                }`}
                                disabled={isLoading}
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
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />

                    {/* Consentimientos legales */}
                    <div className="space-y-3 pt-2">
                      <FormField
                        control={form.control}
                        name="acceptDataPolicy"
                        render={({ field }) => (
                          <FormItem className="flex flex-row items-start space-x-3 space-y-0">
                            <FormControl>
                              <Checkbox
                                checked={field.value}
                                onCheckedChange={field.onChange}
                                disabled={isLoading}
                              />
                            </FormControl>
                            <div className="space-y-1 leading-none">
                              <FormLabel className="text-sm text-gray-600 font-normal cursor-pointer">
                                Acepto la{" "}
                                <Link
                                  href="/politica-datos-personales"
                                  target="_blank"
                                  className="text-blue-600 hover:underline"
                                >
                                  Política de Tratamiento de Datos Personales
                                </Link>
                              </FormLabel>
                              <FormMessage />
                            </div>
                          </FormItem>
                        )}
                      />

                      <FormField
                        control={form.control}
                        name="acceptTerms"
                        render={({ field }) => (
                          <FormItem className="flex flex-row items-start space-x-3 space-y-0">
                            <FormControl>
                              <Checkbox
                                checked={field.value}
                                onCheckedChange={field.onChange}
                                disabled={isLoading}
                              />
                            </FormControl>
                            <div className="space-y-1 leading-none">
                              <FormLabel className="text-sm text-gray-600 font-normal cursor-pointer">
                                Acepto los{" "}
                                <Link
                                  href="/terminos-condiciones"
                                  target="_blank"
                                  className="text-blue-600 hover:underline"
                                >
                                  Términos y Condiciones
                                </Link>
                              </FormLabel>
                              <FormMessage />
                            </div>
                          </FormItem>
                        )}
                      />
                    </div>

                    <Button
                      type="submit"
                      className="w-full h-12 text-base bg-gradient-to-r from-blue-600 to-blue-700 hover:from-blue-700 hover:to-blue-800 shadow-lg hover:shadow-xl transition-all duration-200"
                      disabled={isLoading}
                    >
                      {isLoading ? (
                        <>
                          <Loader2 className="mr-2 h-5 w-5 animate-spin" />
                          Creando cuenta...
                        </>
                      ) : (
                        "Crear cuenta"
                      )}
                    </Button>
                  </form>
                </Form>

                {/* Link a login */}
                <div className="mt-6 text-center">
                  <p className="text-sm text-gray-600">
                    ¿Ya tienes cuenta?{" "}
                    <Link
                      href={
                        redirectTo ? `/login?redirect=${encodeURIComponent(redirectTo)}` : "/login"
                      }
                      className="text-blue-600 hover:text-blue-700 font-medium"
                    >
                      Iniciar sesión
                    </Link>
                  </p>
                </div>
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

export default function RegisterPage() {
  return (
    <Suspense
      fallback={
        <section className="relative min-h-screen flex items-center justify-center">
          <div className="flex flex-col items-center gap-4">
            <Loader2 className="h-8 w-8 animate-spin text-blue-600" />
            <p className="text-gray-600">Cargando...</p>
          </div>
        </section>
      }
    >
      <RegisterContent />
    </Suspense>
  );
}
