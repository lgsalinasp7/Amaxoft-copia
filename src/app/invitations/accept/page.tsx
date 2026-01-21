"use client";

/**
 * Página de Aceptación de Invitación
 *
 * Esta página maneja el flujo de aceptación de invitaciones a tenants.
 * El usuario llega aquí desde el enlace del correo de invitación.
 *
 * Flujo:
 * 1. Valida el token de invitación
 * 2. Si el usuario no está autenticado, redirige a login con redirect
 * 3. Si el usuario está autenticado pero el email no coincide, muestra error
 * 4. Si todo está bien, acepta la invitación y redirige al tenant
 */

import { useEffect, useState, Suspense } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { motion } from "framer-motion";
import { useAuthStore } from "@/stores/auth-store";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import {
  Loader2,
  CheckCircle2,
  XCircle,
  AlertCircle,
  Building2,
  Mail,
  User,
  Clock,
  ArrowRight,
} from "lucide-react";
import Image from "next/image";
import { toast } from "sonner";
import { buildLoginUrl, buildRegisterUrl } from "@/lib/auth-utils";

interface InvitationData {
  email: string;
  tenantName: string;
  tenantSlug: string;
  rolTenant: string;
  invitedBy: string;
  expiresAt: string;
}

type InvitationStatus =
  | "loading"
  | "validating"
  | "valid"
  | "invalid"
  | "expired"
  | "email_mismatch"
  | "accepting"
  | "accepted"
  | "error"
  | "requires_login"
  | "requires_registration";

function AcceptInvitationContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { user, isAuthenticated, checkAuth } = useAuthStore();

  const [status, setStatus] = useState<InvitationStatus>("loading");
  const [invitation, setInvitation] = useState<InvitationData | null>(null);
  const [errorMessage, setErrorMessage] = useState<string>("");
  const [autoAccepting, setAutoAccepting] = useState(false);

  const token = searchParams?.get("token") ?? null;

  // Verificar autenticación al cargar
  useEffect(() => {
    const init = async () => {
      await checkAuth();
    };
    init();
  }, [checkAuth]);

  // Validar token y estado de autenticación
  useEffect(() => {
    if (!token) {
      setStatus("invalid");
      setErrorMessage("No se proporcionó token de invitación");
      return;
    }

    const validateAndProcess = async () => {
      setStatus("validating");

      try {
        // 1. Validar el token
        const response = await fetch(`/api/tenant-auth/invitations/validate?token=${token}`);
        const data = await response.json();

        if (!data.success || !data.valid) {
          const reason = data.reason || "Invitación inválida";
          if (reason.toLowerCase().includes("expirado") || reason.toLowerCase().includes("expired")) {
            setStatus("expired");
          } else {
            setStatus("invalid");
          }
          setErrorMessage(reason);
          return;
        }

        // Guardar datos de la invitación
        setInvitation(data.data);

        // 2. Verificar autenticación
        if (!isAuthenticated) {
          setStatus("requires_login");
          return;
        }

        // 3. Verificar que el email coincida
        const userEmail = user?.email?.toLowerCase();
        const invitationEmail = data.data.email?.toLowerCase();

        if (userEmail !== invitationEmail) {
          setStatus("email_mismatch");
          setErrorMessage(
            `Esta invitación es para ${data.data.email}. Estás autenticado como ${user?.email}.`
          );
          return;
        }

        // 4. Todo está bien - auto-aceptar la invitación
        // Si el usuario está autenticado y el email coincide, aceptar automáticamente
        setAutoAccepting(true);
        setStatus("accepting");
      } catch (error) {
        console.error("Error validating invitation:", error);
        setStatus("error");
        setErrorMessage("Error al validar la invitación. Por favor, intenta de nuevo.");
      }
    };

    validateAndProcess();
  }, [token, isAuthenticated, user]);

  // Efecto para auto-aceptar cuando todo está listo
  useEffect(() => {
    if (autoAccepting && status === "accepting" && token) {
      const acceptInvitation = async () => {
        try {
          const response = await fetch("/api/tenant-auth/invitations/accept", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ token }),
          });

          const data = await response.json();

          if (data.success) {
            setStatus("accepted");
            toast.success(`¡Invitación aceptada! Entrando a ${data.data.tenantName}`);

            // Guardar token
            if (data.data.accessToken) {
              localStorage.setItem("tenant_session", data.data.accessToken);
            }

            // Redirigir al tenant
            setTimeout(() => {
              router.push(`/tenant/${data.data.tenantSlug}`);
            }, 1500);
          } else if (data.requiresRegistration) {
            setAutoAccepting(false);
            setStatus("requires_registration");
            if (invitation) {
              setInvitation({
                ...invitation,
                email: data.email || invitation.email,
              });
            }
          } else {
            setAutoAccepting(false);
            setStatus("error");
            setErrorMessage(data.error || "Error al aceptar la invitación");
            toast.error(data.error || "Error al aceptar la invitación");
          }
        } catch (error) {
          console.error("Error auto-accepting invitation:", error);
          setAutoAccepting(false);
          setStatus("error");
          setErrorMessage("Error de conexión. Por favor, intenta de nuevo.");
          toast.error("Error de conexión");
        }
      };

      acceptInvitation();
    }
  }, [autoAccepting, status, token, invitation, router]);

  // Función para aceptar la invitación
  const handleAcceptInvitation = async () => {
    if (!token) return;

    setStatus("accepting");

    try {
      const response = await fetch("/api/tenant-auth/invitations/accept", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ token }),
      });

      const data = await response.json();

      if (data.success) {
        setStatus("accepted");
        toast.success(`¡Invitación aceptada! Entrando a ${data.data.tenantName}`);

        // Guardar token
        if (data.data.accessToken) {
          localStorage.setItem("tenant_session", data.data.accessToken);
        }

        // Redirigir al tenant después de un momento
        setTimeout(() => {
          router.push(`/tenant/${data.data.tenantSlug}`);
        }, 1500);
      } else if (data.requiresRegistration) {
        // Usuario no tiene cuenta, necesita registrarse primero
        setStatus("requires_registration");
        if (invitation) {
          setInvitation({
            ...invitation,
            email: data.email || invitation.email,
          });
        }
      } else {
        setStatus("error");
        setErrorMessage(data.error || "Error al aceptar la invitación");
        toast.error(data.error || "Error al aceptar la invitación");
      }
    } catch (error) {
      console.error("Error accepting invitation:", error);
      setStatus("error");
      setErrorMessage("Error de conexión. Por favor, intenta de nuevo.");
      toast.error("Error de conexión");
    }
  };

  // Redirigir a login con redirect de vuelta
  const handleGoToLogin = () => {
    const currentUrl = `/invitations/accept?token=${token}`;
    router.push(buildLoginUrl(currentUrl));
  };

  // Ir a select-tenant si hay email mismatch
  const handleGoToSelectTenant = () => {
    router.push("/select-tenant");
  };

  // Ir a registro con el email pre-llenado
  const handleGoToRegister = () => {
    const email = invitation?.email || "";
    const currentUrl = `/invitations/accept?token=${token}`;
    router.push(buildRegisterUrl({ email, redirect: currentUrl }));
  };

  // Calcular días restantes para expiración
  const getDaysUntilExpiry = () => {
    if (!invitation?.expiresAt) return 0;
    const expiresAt = new Date(invitation.expiresAt);
    const now = new Date();
    const diffTime = expiresAt.getTime() - now.getTime();
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    return Math.max(0, diffDays);
  };

  const getRoleBadgeColor = (role: string) => {
    const colors: Record<string, string> = {
      PROPIETARIO: "bg-purple-100 text-purple-800",
      CEO1: "bg-blue-100 text-blue-800",
      ADM2: "bg-green-100 text-green-800",
      ADM1: "bg-teal-100 text-teal-800",
      ADMIN: "bg-green-100 text-green-800",
      SUPERVISOR: "bg-yellow-100 text-yellow-800",
      COLABORADOR: "bg-gray-100 text-gray-800",
    };
    return colors[role] || "bg-gray-100 text-gray-800";
  };

  // Renderizar contenido según el estado
  const renderContent = () => {
    switch (status) {
      case "loading":
      case "validating":
        return (
          <Card className="text-center py-12">
            <CardContent>
              <Loader2 className="h-12 w-12 mx-auto animate-spin text-blue-600 mb-4" />
              <h3 className="text-lg font-medium text-gray-900 mb-2">
                Validando invitación...
              </h3>
              <p className="text-gray-600">Por favor espera mientras verificamos tu invitación</p>
            </CardContent>
          </Card>
        );

      case "requires_login":
        return (
          <Card>
            <CardHeader className="text-center">
              <div className="mx-auto w-16 h-16 bg-blue-100 rounded-full flex items-center justify-center mb-4">
                <Mail className="h-8 w-8 text-blue-600" />
              </div>
              <CardTitle>Inicia sesión para continuar</CardTitle>
              <CardDescription>
                Necesitas iniciar sesión con tu cuenta de Amaxoft para aceptar esta invitación
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              {invitation && (
                <div className="bg-gray-50 rounded-lg p-4 space-y-3">
                  <div className="flex items-center gap-2">
                    <Building2 className="h-4 w-4 text-gray-500" />
                    <span className="text-sm text-gray-600">Organización:</span>
                    <span className="font-medium">{invitation.tenantName}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <User className="h-4 w-4 text-gray-500" />
                    <span className="text-sm text-gray-600">Invitado por:</span>
                    <span className="font-medium">{invitation.invitedBy}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <Mail className="h-4 w-4 text-gray-500" />
                    <span className="text-sm text-gray-600">Email de invitación:</span>
                    <span className="font-medium">{invitation.email}</span>
                  </div>
                </div>
              )}

              <Alert>
                <AlertCircle className="h-4 w-4" />
                <AlertDescription>
                  Asegúrate de iniciar sesión con el email <strong>{invitation?.email}</strong>
                </AlertDescription>
              </Alert>

              <Button onClick={handleGoToLogin} className="w-full" size="lg">
                Iniciar sesión
                <ArrowRight className="ml-2 h-4 w-4" />
              </Button>

              <div className="relative">
                <div className="absolute inset-0 flex items-center">
                  <span className="w-full border-t" />
                </div>
                <div className="relative flex justify-center text-xs uppercase">
                  <span className="bg-white px-2 text-gray-500">¿No tienes cuenta?</span>
                </div>
              </div>

              <Button onClick={handleGoToRegister} variant="outline" className="w-full">
                Crear cuenta nueva
              </Button>
            </CardContent>
          </Card>
        );

      case "requires_registration":
        return (
          <Card className="border-blue-200">
            <CardHeader className="text-center">
              <div className="mx-auto w-16 h-16 bg-blue-100 rounded-full flex items-center justify-center mb-4">
                <User className="h-8 w-8 text-blue-600" />
              </div>
              <CardTitle>Crea tu cuenta</CardTitle>
              <CardDescription>
                Para aceptar esta invitación, primero necesitas crear una cuenta en Amaxoft
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              {invitation && (
                <div className="bg-blue-50 rounded-lg p-4 space-y-3">
                  <div className="flex items-center gap-2">
                    <Building2 className="h-4 w-4 text-blue-600" />
                    <span className="text-sm text-gray-600">Te invitaron a:</span>
                    <span className="font-medium">{invitation.tenantName}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <Mail className="h-4 w-4 text-blue-600" />
                    <span className="text-sm text-gray-600">Email:</span>
                    <span className="font-medium">{invitation.email}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <Badge className={getRoleBadgeColor(invitation.rolTenant)}>
                      {invitation.rolTenant}
                    </Badge>
                  </div>
                </div>
              )}

              <Alert className="border-blue-200 bg-blue-50">
                <AlertCircle className="h-4 w-4 text-blue-600" />
                <AlertDescription className="text-blue-800">
                  Usa el email <strong>{invitation?.email}</strong> al registrarte para poder aceptar la invitación.
                </AlertDescription>
              </Alert>

              <Button
                onClick={handleGoToRegister}
                className="w-full bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700"
                size="lg"
              >
                Crear cuenta
                <ArrowRight className="ml-2 h-4 w-4" />
              </Button>

              <p className="text-center text-sm text-gray-500">
                Después de crear tu cuenta, regresa a este enlace para aceptar la invitación
              </p>
            </CardContent>
          </Card>
        );

      case "email_mismatch":
        return (
          <Card className="border-yellow-200">
            <CardHeader className="text-center">
              <div className="mx-auto w-16 h-16 bg-yellow-100 rounded-full flex items-center justify-center mb-4">
                <AlertCircle className="h-8 w-8 text-yellow-600" />
              </div>
              <CardTitle className="text-yellow-800">Email no coincide</CardTitle>
              <CardDescription className="text-yellow-700">{errorMessage}</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              {invitation && (
                <div className="bg-yellow-50 rounded-lg p-4 space-y-2 text-sm">
                  <p>
                    <strong>Invitación para:</strong> {invitation.email}
                  </p>
                  <p>
                    <strong>Sesión actual:</strong> {user?.email}
                  </p>
                </div>
              )}

              <div className="flex flex-col gap-2">
                <Button onClick={handleGoToLogin} variant="outline" className="w-full">
                  Iniciar sesión con otra cuenta
                </Button>
                <Button onClick={handleGoToSelectTenant} variant="ghost" className="w-full">
                  Ir a mis espacios de trabajo
                </Button>
              </div>
            </CardContent>
          </Card>
        );

      case "valid":
        return (
          <Card>
            <CardHeader className="text-center">
              <div className="mx-auto w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mb-4">
                <CheckCircle2 className="h-8 w-8 text-green-600" />
              </div>
              <CardTitle>¡Invitación válida!</CardTitle>
              <CardDescription>Has sido invitado a unirte a un espacio de trabajo</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              {invitation && (
                <div className="bg-gradient-to-r from-blue-50 to-purple-50 rounded-lg p-5 space-y-4">
                  <div className="flex items-center gap-3">
                    <div className="w-12 h-12 bg-gradient-to-br from-blue-500 to-purple-600 rounded-lg flex items-center justify-center text-white font-bold text-lg">
                      {invitation.tenantName.charAt(0).toUpperCase()}
                    </div>
                    <div>
                      <h4 className="font-semibold text-gray-900">{invitation.tenantName}</h4>
                      <p className="text-sm text-gray-600">Invitado por {invitation.invitedBy}</p>
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-4 pt-3 border-t border-gray-200">
                    <div>
                      <p className="text-xs text-gray-500 uppercase tracking-wider">Rol asignado</p>
                      <Badge className={`mt-1 ${getRoleBadgeColor(invitation.rolTenant)}`}>
                        {invitation.rolTenant}
                      </Badge>
                    </div>
                    <div>
                      <p className="text-xs text-gray-500 uppercase tracking-wider">Expira en</p>
                      <div className="flex items-center gap-1 mt-1">
                        <Clock className="h-4 w-4 text-gray-500" />
                        <span className="font-medium">
                          {getDaysUntilExpiry()} {getDaysUntilExpiry() === 1 ? "día" : "días"}
                        </span>
                      </div>
                    </div>
                  </div>
                </div>
              )}

              <Button
                onClick={handleAcceptInvitation}
                className="w-full bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700"
                size="lg"
              >
                Aceptar invitación
                <ArrowRight className="ml-2 h-4 w-4" />
              </Button>
            </CardContent>
          </Card>
        );

      case "accepting":
        return (
          <Card className="text-center py-12">
            <CardContent>
              <Loader2 className="h-12 w-12 mx-auto animate-spin text-blue-600 mb-4" />
              <h3 className="text-lg font-medium text-gray-900 mb-2">
                Aceptando invitación...
              </h3>
              <p className="text-gray-600">Por favor espera mientras te unimos al equipo</p>
            </CardContent>
          </Card>
        );

      case "accepted":
        return (
          <Card className="text-center py-12 border-green-200 bg-green-50">
            <CardContent>
              <motion.div
                initial={{ scale: 0 }}
                animate={{ scale: 1 }}
                transition={{ type: "spring", stiffness: 200, damping: 15 }}
              >
                <CheckCircle2 className="h-16 w-16 mx-auto text-green-600 mb-4" />
              </motion.div>
              <h3 className="text-lg font-medium text-green-800 mb-2">
                ¡Invitación aceptada!
              </h3>
              <p className="text-green-700">
                Redirigiendo a {invitation?.tenantName}...
              </p>
            </CardContent>
          </Card>
        );

      case "invalid":
      case "expired":
        return (
          <Card className="border-red-200">
            <CardHeader className="text-center">
              <div className="mx-auto w-16 h-16 bg-red-100 rounded-full flex items-center justify-center mb-4">
                <XCircle className="h-8 w-8 text-red-600" />
              </div>
              <CardTitle className="text-red-800">
                {status === "expired" ? "Invitación expirada" : "Invitación inválida"}
              </CardTitle>
              <CardDescription className="text-red-700">{errorMessage}</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <Alert variant="destructive">
                <AlertCircle className="h-4 w-4" />
                <AlertDescription>
                  {status === "expired"
                    ? "Esta invitación ha expirado. Solicita una nueva invitación al administrador."
                    : "El enlace de invitación no es válido. Puede que ya haya sido utilizado o no exista."}
                </AlertDescription>
              </Alert>

              <div className="flex flex-col gap-2">
                <Button onClick={() => router.push("/select-tenant")} className="w-full">
                  Ir a mis espacios de trabajo
                </Button>
                <Button onClick={() => router.push("/")} variant="ghost" className="w-full">
                  Volver al inicio
                </Button>
              </div>
            </CardContent>
          </Card>
        );

      case "error":
      default:
        return (
          <Card className="border-red-200">
            <CardHeader className="text-center">
              <div className="mx-auto w-16 h-16 bg-red-100 rounded-full flex items-center justify-center mb-4">
                <AlertCircle className="h-8 w-8 text-red-600" />
              </div>
              <CardTitle className="text-red-800">Error</CardTitle>
              <CardDescription className="text-red-700">{errorMessage}</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex flex-col gap-2">
                <Button
                  onClick={() => window.location.reload()}
                  variant="outline"
                  className="w-full"
                >
                  Intentar de nuevo
                </Button>
                <Button onClick={() => router.push("/")} variant="ghost" className="w-full">
                  Volver al inicio
                </Button>
              </div>
            </CardContent>
          </Card>
        );
    }
  };

  return (
    <section className="relative min-h-screen flex items-center justify-center overflow-hidden">
      {/* Background */}
      <div className="absolute inset-0 bg-gradient-to-br from-blue-50 via-white to-purple-50" />
      <div className="absolute inset-0 bg-[url('/grid-pattern.svg')] opacity-20" />

      <div className="container relative z-10 mx-auto px-4 py-12 max-w-lg">
        {/* Logo */}
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-center mb-8"
        >
          <div className="inline-flex items-center justify-center mb-4">
            <Image
              src="/amasoftLogoRec.svg"
              alt="Amaxoft Logo"
              width={120}
              height={48}
              className="h-auto"
              priority
            />
          </div>
        </motion.div>

        {/* Content */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
        >
          {renderContent()}
        </motion.div>
      </div>
    </section>
  );
}

export default function AcceptInvitationPage() {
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
      <AcceptInvitationContent />
    </Suspense>
  );
}
