"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { motion } from "framer-motion";
import { useAuth } from "@/hooks/useAuth";
import {
  RegisterCredentials,
  UserType,
  DocumentType,
  TaxRegime,
  CompanyTaxRegime,
} from "@/types/auth";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent } from "@/components/ui/card";
import { Alert, AlertDescription } from "@/components/ui/alert";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  Loader2,
  Eye,
  EyeOff,
  Building2,
  User,
  ArrowLeft,
  UserPlus,
  Mail,
  Lock,
  Phone,
  MapPin,
  FileText,
  Building,
  ShieldCheck,
} from "lucide-react";
import Image from "next/image";
import { toast } from "sonner";
import { Checkbox } from "@/components/ui/checkbox";

export default function RegisterPage() {
  const router = useRouter();
  const { signUp, loading: isLoading } = useAuth();

  const [userType, setUserType] = useState<UserType>(UserType.NATURAL);
  const [formData, setFormData] = useState<Partial<RegisterCredentials>>({
    email: "",
    password: "",
    confirmPassword: "",
    phone: "",
    address: "",
    city: "",
    department: "",
    // Natural
    fullName: "",
    documentType: DocumentType.CEDULA_CIUDADANIA,
    documentNumber: "",
    taxRegime: TaxRegime.SIMPLIFICADO,
    rutNumber: "",
    // Juridica
    companyName: "",
    nit: "",
    companyTaxRegime: CompanyTaxRegime.NO_RESPONSABLE_IVA,
    legalRepresentativeName: "",
    legalRepresentativeDocument: "",
    // Consentimientos legales (Ley 1581/2012)
    acceptDataPolicy: false,
    acceptTerms: false,
    acceptMarketing: false,
  });

  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [error, setError] = useState<string>("");

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");

    if (process.env.NODE_ENV === "development") {
      console.log("[REGISTER-FORM] Starting registration process");
    }

    // Validar aceptación de políticas (Ley 1581/2012)
    if (!formData.acceptDataPolicy) {
      if (process.env.NODE_ENV === "development") {
        console.warn("[REGISTER-FORM] Data policy not accepted");
      }
      toast.error("Políticas requeridas", {
        description: "Debes aceptar la Política de Tratamiento de Datos Personales para continuar",
      });
      return;
    }

    if (!formData.acceptTerms) {
      if (process.env.NODE_ENV === "development") {
        console.warn("[REGISTER-FORM] Terms not accepted");
      }
      toast.error("Términos requeridos", {
        description: "Debes aceptar los Términos y Condiciones para continuar",
      });
      return;
    }

    // Validaciones básicas
    if (!formData.email || !formData.password || !formData.confirmPassword) {
      if (process.env.NODE_ENV === "development") {
        console.warn("[REGISTER-FORM] Required fields missing");
      }
      toast.error("Campos incompletos", {
        description: "Por favor completa todos los campos obligatorios",
      });
      return;
    }

    if (formData.password !== formData.confirmPassword) {
      if (process.env.NODE_ENV === "development") {
        console.warn("[REGISTER-FORM] Passwords do not match");
      }
      toast.error("Error en contraseñas", {
        description: "Las contraseñas no coinciden",
      });
      return;
    }

    if (formData.password.length < 8) {
      if (process.env.NODE_ENV === "development") {
        console.warn("[REGISTER-FORM] Password too short");
      }
      toast.error("Contraseña insegura", {
        description: "La contraseña debe tener al menos 8 caracteres",
      });
      return;
    }

    // Validar campos según tipo de persona
    if (userType === UserType.NATURAL) {
      if (!formData.fullName || !formData.documentNumber) {
        if (process.env.NODE_ENV === "development") {
          console.warn("[REGISTER-FORM] Natural person data incomplete");
        }
        toast.error("Datos incompletos", {
          description: "Por favor completa nombre completo y número de documento",
        });
        return;
      }
    } else {
      if (!formData.companyName || !formData.nit || !formData.legalRepresentativeName) {
        if (process.env.NODE_ENV === "development") {
          console.warn("[REGISTER-FORM] Legal entity data incomplete");
        }
        toast.error("Datos de empresa incompletos", {
          description: "Por favor completa los datos de la empresa",
        });
        return;
      }
    }

    const credentials: RegisterCredentials = {
      ...(formData as RegisterCredentials),
      userType,
    };

    if (process.env.NODE_ENV === "development") {
      console.log("[REGISTER-FORM] Validations passed, data:", {
        email: credentials.email,
        userType: credentials.userType,
        fullName: credentials.fullName,
        companyName: credentials.companyName,
      });
    }

    if (process.env.NODE_ENV === "development") {
      console.log("[REGISTER-FORM] Calling signUp...");
    }

    // Mostrar toast de loading
    const loadingToast = toast.loading("Creando tu cuenta...", {
      description: "Por favor espera un momento",
    });

    const result = await signUp(credentials);
    if (process.env.NODE_ENV === "development") {
      console.log("[REGISTER-FORM] signUp result:", result);
    }

    // Dismiss loading toast
    toast.dismiss(loadingToast);

    if (result.success) {
      if (process.env.NODE_ENV === "development") {
        console.log("[REGISTER-FORM] Registration successful, redirecting to dashboard");
      }

      // Toast de éxito
      toast.success("¡Cuenta creada exitosamente!", {
        description: `Bienvenido a Amaxoft. Redirigiendo al dashboard...`,
        duration: 3000,
      });

      // Esperar un momento antes de redirigir para que se vea el toast
      setTimeout(() => {
        router.push("/dashboard");
      }, 1500);
    } else {
      if (process.env.NODE_ENV === "development") {
        console.error("[REGISTER-FORM] Registration error:", result.error);
      }

      // Toast de error
      toast.error("Error al crear cuenta", {
        description: result.error || "Ocurrió un error al registrarse",
        duration: 5000,
      });

      setError(result.error || "Error al registrarse");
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

      {/* Decorative image - pieza01.png - Esquina superior izquierda */}
      <div className="absolute top-0 left-0 w-96 h-96 opacity-40 pointer-events-none hidden lg:block">
        <Image
          src="/optimized/pieza01_xl.webp"
          alt="Decoración"
          width={384}
          height={384}
          className="object-contain transform rotate-180"
          style={{ width: "auto", height: "auto" }}
        />
      </div>

      {/* Decorative image - pieza01.png - Lado derecho del formulario */}
      <div className="absolute top-1/2 right-0 w-80 h-80 opacity-30 pointer-events-none hidden lg:block transform -translate-y-1/2">
        <Image
          src="/optimized/pieza01_lg.webp"
          alt="Decoración"
          width={320}
          height={320}
          className="object-contain"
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
                <h1 className="text-3xl sm:text-4xl font-bold text-gray-900 mb-2">Crear Cuenta</h1>
                <p className="text-gray-600">
                  Únete a{" "}
                  <span className="bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent font-semibold">
                    Amaxoft
                  </span>{" "}
                  y comienza hoy
                </p>
              </div>
            </div>
          </motion.div>

          {/* Form card */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.1 }}
            className="w-full max-w-3xl"
          >
            <Card className="border-none shadow-2xl bg-white/30 backdrop-blur-sm">
              <CardContent className="pt-6">
                <form onSubmit={handleSubmit} className="space-y-6">
                  {error && (
                    <Alert variant="destructive">
                      <AlertDescription>{error}</AlertDescription>
                    </Alert>
                  )}

                  {/* Tipo de Persona */}
                  <Tabs value={userType} onValueChange={(value) => setUserType(value as UserType)}>
                    <TabsList className="grid w-full grid-cols-2">
                      <TabsTrigger value={UserType.NATURAL} className="flex items-center gap-2">
                        <User className="h-4 w-4" />
                        Persona Natural
                      </TabsTrigger>
                      <TabsTrigger value={UserType.JURIDICA} className="flex items-center gap-2">
                        <Building2 className="h-4 w-4" />
                        Persona Jurídica
                      </TabsTrigger>
                    </TabsList>

                    {/* Datos Comunes */}
                    <div className="mt-6 space-y-4">
                      <div className="grid grid-cols-2 gap-4">
                        <div className="col-span-2 space-y-2">
                          <Label htmlFor="email" className="text-gray-700 font-medium">
                            Correo electrónico *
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
                              className="pl-10 h-11 bg-white border-gray-200 focus:border-blue-500"
                              required
                              disabled={isLoading}
                            />
                          </div>
                        </div>

                        <div className="space-y-2">
                          <Label htmlFor="password" className="text-gray-700 font-medium">
                            Contraseña *
                          </Label>
                          <div className="relative">
                            <Lock className="absolute left-3 top-1/2 transform -translate-y-1/2 h-5 w-5 text-gray-400" />
                            <Input
                              id="password"
                              name="password"
                              type={showPassword ? "text" : "password"}
                              value={formData.password}
                              onChange={handleInputChange}
                              placeholder="Mínimo 8 caracteres"
                              className="pl-10 pr-12 h-11 bg-white border-gray-200 focus:border-blue-500"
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

                        <div className="space-y-2">
                          <Label htmlFor="confirmPassword" className="text-gray-700 font-medium">
                            Confirmar contraseña *
                          </Label>
                          <div className="relative">
                            <Lock className="absolute left-3 top-1/2 transform -translate-y-1/2 h-5 w-5 text-gray-400" />
                            <Input
                              id="confirmPassword"
                              name="confirmPassword"
                              type={showConfirmPassword ? "text" : "password"}
                              value={formData.confirmPassword}
                              onChange={handleInputChange}
                              placeholder="Repite tu contraseña"
                              className="pl-10 pr-12 h-11 bg-white border-gray-200 focus:border-blue-500"
                              required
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
                        </div>

                        <div className="space-y-2">
                          <Label htmlFor="phone" className="text-gray-700 font-medium">
                            Teléfono *
                          </Label>
                          <div className="relative">
                            <Phone className="absolute left-3 top-1/2 transform -translate-y-1/2 h-5 w-5 text-gray-400" />
                            <Input
                              id="phone"
                              name="phone"
                              type="tel"
                              value={formData.phone}
                              onChange={handleInputChange}
                              placeholder="+57 300 123 4567"
                              className="pl-10 h-11 bg-white border-gray-200 focus:border-blue-500"
                              required
                              disabled={isLoading}
                            />
                          </div>
                        </div>

                        <div className="space-y-2">
                          <Label htmlFor="city" className="text-gray-700 font-medium">
                            Ciudad *
                          </Label>
                          <div className="relative">
                            <MapPin className="absolute left-3 top-1/2 transform -translate-y-1/2 h-5 w-5 text-gray-400" />
                            <Input
                              id="city"
                              name="city"
                              value={formData.city}
                              onChange={handleInputChange}
                              placeholder="Bogotá"
                              className="pl-10 h-11 bg-white border-gray-200 focus:border-blue-500"
                              required
                              disabled={isLoading}
                            />
                          </div>
                        </div>

                        <div className="space-y-2">
                          <Label htmlFor="department" className="text-gray-700 font-medium">
                            Departamento *
                          </Label>
                          <div className="relative">
                            <MapPin className="absolute left-3 top-1/2 transform -translate-y-1/2 h-5 w-5 text-gray-400" />
                            <Input
                              id="department"
                              name="department"
                              value={formData.department}
                              onChange={handleInputChange}
                              placeholder="Cundinamarca"
                              className="pl-10 h-11 bg-white border-gray-200 focus:border-blue-500"
                              required
                              disabled={isLoading}
                            />
                          </div>
                        </div>

                        <div className="col-span-2 space-y-2">
                          <Label htmlFor="address" className="text-gray-700 font-medium">
                            Dirección *
                          </Label>
                          <div className="relative">
                            <Building className="absolute left-3 top-1/2 transform -translate-y-1/2 h-5 w-5 text-gray-400" />
                            <Input
                              id="address"
                              name="address"
                              value={formData.address}
                              onChange={handleInputChange}
                              placeholder="Calle 123 #45-67"
                              className="pl-10 h-11 bg-white border-gray-200 focus:border-blue-500"
                              required
                              disabled={isLoading}
                            />
                          </div>
                        </div>
                      </div>
                    </div>

                    {/* Datos Persona Natural */}
                    <TabsContent value={UserType.NATURAL} className="space-y-4 mt-4">
                      <div className="grid grid-cols-2 gap-4">
                        <div className="col-span-2 space-y-2">
                          <Label htmlFor="fullName" className="text-gray-700 font-medium">
                            Nombre completo *
                          </Label>
                          <div className="relative">
                            <User className="absolute left-3 top-1/2 transform -translate-y-1/2 h-5 w-5 text-gray-400" />
                            <Input
                              id="fullName"
                              name="fullName"
                              value={formData.fullName}
                              onChange={handleInputChange}
                              placeholder="Juan Pérez González"
                              className="pl-10 h-11 bg-white border-gray-200 focus:border-blue-500"
                              required={userType === UserType.NATURAL}
                              disabled={isLoading}
                            />
                          </div>
                        </div>

                        <div className="space-y-2">
                          <Label htmlFor="documentType" className="text-gray-700 font-medium">
                            Tipo de documento *
                          </Label>
                          <Select
                            value={formData.documentType}
                            onValueChange={(value) =>
                              setFormData((prev) => ({
                                ...prev,
                                documentType: value as DocumentType,
                              }))
                            }
                            disabled={isLoading}
                          >
                            <SelectTrigger className="h-11 bg-white border-gray-200">
                              <SelectValue />
                            </SelectTrigger>
                            <SelectContent>
                              <SelectItem value={DocumentType.CEDULA_CIUDADANIA}>
                                Cédula de Ciudadanía
                              </SelectItem>
                              <SelectItem value={DocumentType.CEDULA_EXTRANJERIA}>
                                Cédula de Extranjería
                              </SelectItem>
                              <SelectItem value={DocumentType.PASAPORTE}>Pasaporte</SelectItem>
                            </SelectContent>
                          </Select>
                        </div>

                        <div className="space-y-2">
                          <Label htmlFor="documentNumber" className="text-gray-700 font-medium">
                            Número de documento *
                          </Label>
                          <div className="relative">
                            <FileText className="absolute left-3 top-1/2 transform -translate-y-1/2 h-5 w-5 text-gray-400" />
                            <Input
                              id="documentNumber"
                              name="documentNumber"
                              value={formData.documentNumber}
                              onChange={handleInputChange}
                              placeholder="1234567890"
                              className="pl-10 h-11 bg-white border-gray-200 focus:border-blue-500"
                              required={userType === UserType.NATURAL}
                              disabled={isLoading}
                            />
                          </div>
                        </div>

                        <div className="space-y-2">
                          <Label htmlFor="taxRegime" className="text-gray-700 font-medium">
                            Régimen tributario
                          </Label>
                          <Select
                            value={formData.taxRegime}
                            onValueChange={(value) =>
                              setFormData((prev) => ({ ...prev, taxRegime: value as TaxRegime }))
                            }
                            disabled={isLoading}
                          >
                            <SelectTrigger className="h-11 bg-white border-gray-200">
                              <SelectValue />
                            </SelectTrigger>
                            <SelectContent>
                              <SelectItem value={TaxRegime.SIMPLIFICADO}>Simplificado</SelectItem>
                              <SelectItem value={TaxRegime.COMUN}>Común</SelectItem>
                            </SelectContent>
                          </Select>
                        </div>

                        <div className="space-y-2">
                          <Label htmlFor="rutNumber" className="text-gray-700 font-medium">
                            Número RUT (opcional)
                          </Label>
                          <div className="relative">
                            <FileText className="absolute left-3 top-1/2 transform -translate-y-1/2 h-5 w-5 text-gray-400" />
                            <Input
                              id="rutNumber"
                              name="rutNumber"
                              value={formData.rutNumber}
                              onChange={handleInputChange}
                              placeholder="123456789-0"
                              className="pl-10 h-11 bg-white border-gray-200 focus:border-blue-500"
                              disabled={isLoading}
                            />
                          </div>
                        </div>
                      </div>
                    </TabsContent>

                    {/* Datos Persona Jurídica */}
                    <TabsContent value={UserType.JURIDICA} className="space-y-4 mt-4">
                      <div className="grid grid-cols-2 gap-4">
                        <div className="col-span-2 space-y-2">
                          <Label htmlFor="companyName" className="text-gray-700 font-medium">
                            Razón social *
                          </Label>
                          <div className="relative">
                            <Building2 className="absolute left-3 top-1/2 transform -translate-y-1/2 h-5 w-5 text-gray-400" />
                            <Input
                              id="companyName"
                              name="companyName"
                              value={formData.companyName}
                              onChange={handleInputChange}
                              placeholder="Empresa S.A.S."
                              className="pl-10 h-11 bg-white border-gray-200 focus:border-blue-500"
                              required={userType === UserType.JURIDICA}
                              disabled={isLoading}
                            />
                          </div>
                        </div>

                        <div className="space-y-2">
                          <Label htmlFor="nit" className="text-gray-700 font-medium">
                            NIT *
                          </Label>
                          <div className="relative">
                            <FileText className="absolute left-3 top-1/2 transform -translate-y-1/2 h-5 w-5 text-gray-400" />
                            <Input
                              id="nit"
                              name="nit"
                              value={formData.nit}
                              onChange={handleInputChange}
                              placeholder="900123456-7"
                              className="pl-10 h-11 bg-white border-gray-200 focus:border-blue-500"
                              required={userType === UserType.JURIDICA}
                              disabled={isLoading}
                            />
                          </div>
                        </div>

                        <div className="space-y-2">
                          <Label htmlFor="companyTaxRegime" className="text-gray-700 font-medium">
                            Régimen tributario *
                          </Label>
                          <Select
                            value={formData.companyTaxRegime}
                            onValueChange={(value) =>
                              setFormData((prev) => ({
                                ...prev,
                                companyTaxRegime: value as CompanyTaxRegime,
                              }))
                            }
                            disabled={isLoading}
                          >
                            <SelectTrigger className="h-11 bg-white border-gray-200">
                              <SelectValue />
                            </SelectTrigger>
                            <SelectContent>
                              <SelectItem value={CompanyTaxRegime.RESPONSABLE_IVA}>
                                Responsable de IVA
                              </SelectItem>
                              <SelectItem value={CompanyTaxRegime.NO_RESPONSABLE_IVA}>
                                No Responsable de IVA
                              </SelectItem>
                              <SelectItem value={CompanyTaxRegime.GRAN_CONTRIBUYENTE}>
                                Gran Contribuyente
                              </SelectItem>
                            </SelectContent>
                          </Select>
                        </div>

                        <div className="col-span-2 space-y-2">
                          <Label
                            htmlFor="legalRepresentativeName"
                            className="text-gray-700 font-medium"
                          >
                            Nombre del representante legal *
                          </Label>
                          <div className="relative">
                            <User className="absolute left-3 top-1/2 transform -translate-y-1/2 h-5 w-5 text-gray-400" />
                            <Input
                              id="legalRepresentativeName"
                              name="legalRepresentativeName"
                              value={formData.legalRepresentativeName}
                              onChange={handleInputChange}
                              placeholder="María González"
                              className="pl-10 h-11 bg-white border-gray-200 focus:border-blue-500"
                              required={userType === UserType.JURIDICA}
                              disabled={isLoading}
                            />
                          </div>
                        </div>

                        <div className="col-span-2 space-y-2">
                          <Label
                            htmlFor="legalRepresentativeDocument"
                            className="text-gray-700 font-medium"
                          >
                            Cédula del representante legal *
                          </Label>
                          <div className="relative">
                            <FileText className="absolute left-3 top-1/2 transform -translate-y-1/2 h-5 w-5 text-gray-400" />
                            <Input
                              id="legalRepresentativeDocument"
                              name="legalRepresentativeDocument"
                              value={formData.legalRepresentativeDocument}
                              onChange={handleInputChange}
                              placeholder="1234567890"
                              className="pl-10 h-11 bg-white border-gray-200 focus:border-blue-500"
                              required={userType === UserType.JURIDICA}
                              disabled={isLoading}
                            />
                          </div>
                        </div>
                      </div>
                    </TabsContent>
                  </Tabs>

                  {/* Consentimientos Legales - Ley 1581/2012 */}
                  <div className="space-y-4 mt-6 pt-6 border-t border-gray-200">
                    <h3 className="text-sm font-semibold text-gray-900 flex items-center gap-2">
                      <ShieldCheck className="h-4 w-4 text-blue-600" />
                      Consentimientos y Políticas
                    </h3>

                    {/* Política de Datos Personales - OBLIGATORIO */}
                    <div className="space-y-2">
                      <div className="flex items-start space-x-3">
                        <Checkbox
                          id="acceptDataPolicy"
                          checked={formData.acceptDataPolicy}
                          onCheckedChange={(checked) =>
                            setFormData((prev) => ({ ...prev, acceptDataPolicy: !!checked }))
                          }
                          disabled={isLoading}
                          className="mt-1 flex-shrink-0"
                        />
                        <div className="flex-1 min-w-0">
                          <Label
                            htmlFor="acceptDataPolicy"
                            className="text-sm text-gray-700 leading-relaxed cursor-pointer block"
                          >
                            <span className="block">
                              He leído y acepto la{" "}
                              <Link
                                href="/politica-datos-personales"
                                target="_blank"
                                className="text-blue-600 hover:text-blue-700 underline font-medium"
                              >
                                Política de Tratamiento de Datos Personales
                              </Link>{" "}
                              y autorizo a Amaxoft a recolectar, almacenar, usar, circular y tratar
                              mis datos personales conforme a la Ley 1581 de 2012 de Colombia. *
                            </span>
                          </Label>
                        </div>
                      </div>
                    </div>

                    {/* Términos y Condiciones - OBLIGATORIO */}
                    <div className="space-y-2">
                      <div className="flex items-start space-x-3">
                        <Checkbox
                          id="acceptTerms"
                          checked={formData.acceptTerms}
                          onCheckedChange={(checked) =>
                            setFormData((prev) => ({ ...prev, acceptTerms: !!checked }))
                          }
                          disabled={isLoading}
                          className="mt-1 flex-shrink-0"
                        />
                        <div className="flex-1 min-w-0">
                          <Label
                            htmlFor="acceptTerms"
                            className="text-sm text-gray-700 leading-relaxed cursor-pointer block"
                          >
                            <span className="block">
                              He leído y acepto los{" "}
                              <Link
                                href="/terminos-condiciones"
                                target="_blank"
                                className="text-blue-600 hover:text-blue-700 underline font-medium"
                              >
                                Términos y Condiciones
                              </Link>{" "}
                              de uso de la plataforma. *
                            </span>
                          </Label>
                        </div>
                      </div>
                    </div>

                    {/* Comunicaciones comerciales - OPCIONAL */}
                    <div className="space-y-2">
                      <div className="flex items-start space-x-3">
                        <Checkbox
                          id="acceptMarketing"
                          checked={formData.acceptMarketing}
                          onCheckedChange={(checked) =>
                            setFormData((prev) => ({ ...prev, acceptMarketing: !!checked }))
                          }
                          disabled={isLoading}
                          className="mt-1 flex-shrink-0"
                        />
                        <div className="flex-1 min-w-0">
                          <Label
                            htmlFor="acceptMarketing"
                            className="text-sm text-gray-600 leading-relaxed cursor-pointer block"
                          >
                            <span className="block">
                              Deseo recibir comunicaciones comerciales, promociones y novedades de
                              Amaxoft (Opcional)
                            </span>
                          </Label>
                        </div>
                      </div>
                    </div>

                    {/* Aviso de Derechos - INFORMATIVO */}
                    <Alert className="bg-blue-50 border-blue-200">
                      <ShieldCheck className="h-4 w-4 text-blue-600" />
                      <AlertDescription className="text-xs text-gray-600 leading-relaxed">
                        <strong>Protección de datos:</strong> Tus datos personales serán tratados
                        conforme a la Ley 1581 de 2012. Tienes derecho a conocer, actualizar,
                        rectificar y suprimir tu información. Para ejercer estos derechos,
                        contáctanos en{" "}
                        <a
                          href="mailto:datospersonales@amaxoft.com"
                          className="text-blue-600 hover:text-blue-700 underline font-medium"
                        >
                          datospersonales@amaxoft.com
                        </a>
                      </AlertDescription>
                    </Alert>
                  </div>

                  <Button
                    type="submit"
                    className="w-full h-12 text-base bg-gradient-to-r from-blue-600 to-blue-700 hover:from-blue-700 hover:to-blue-800 shadow-lg hover:shadow-xl transition-all duration-200"
                    disabled={isLoading}
                  >
                    {isLoading ? (
                      <>
                        <Loader2 className="mr-2 h-5 w-5 animate-spin" />
                        Registrando...
                      </>
                    ) : (
                      "Crear cuenta"
                    )}
                  </Button>
                </form>

                {/* Divider */}
                <div className="relative my-6">
                  <div className="absolute inset-0 flex items-center">
                    <div className="w-full border-t border-gray-200"></div>
                  </div>
                  <div className="relative flex justify-center text-sm">
                    <span className="px-4 bg-white text-gray-500">¿Ya tienes cuenta?</span>
                  </div>
                </div>

                {/* Login link */}
                <div className="text-center">
                  <p className="text-sm text-gray-600">
                    ¿Ya tienes una cuenta?{" "}
                    <Link
                      href="/login"
                      className="font-semibold text-blue-600 hover:text-blue-700 transition-colors"
                    >
                      Inicia sesión aquí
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
              🔒 Conexión segura y cifrada • Tus datos están protegidos
            </p>
          </motion.div>
        </div>
      </div>
    </section>
  );
}
