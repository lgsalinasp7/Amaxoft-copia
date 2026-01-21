"use client";

import { useEffect, useState, useCallback, Suspense } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { motion } from "framer-motion";
import { useAuthStore } from "@/stores/auth-store";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import {
  Loader2,
  ArrowLeft,
  Building2,
  Calendar,
  ChevronRight,
  AlertCircle,
  Mail,
} from "lucide-react";
import Image from "next/image";
import { toast } from "sonner";

interface TenantAccess {
  tenantId: string;
  tenantSlug: string;
  tenantName: string;
  tenantStatus: string;
  appType: string;
  rolTenant: string;
  lastAccessAt: string | null;
  mustChangePassword: boolean;
}

interface PendingInvitation {
  id: string;
  token: string;
  tenantName: string;
  tenantSlug: string;
  rolTenant: string;
  invitedBy: string;
  expiresAt: string;
}

// Componente interno que usa useSearchParams
function SelectTenantContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { user, isAuthenticated, checkAuth } = useAuthStore();

  const [tenants, setTenants] = useState<TenantAccess[]>([]);
  const [invitations, setInvitations] = useState<PendingInvitation[]>([]);
  const [loading, setLoading] = useState(true);
  const [entering, setEntering] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const redirectTo = searchParams?.get("redirect") ?? null;
  const targetTenant = searchParams?.get("tenant") ?? null;

  const handleEnterTenant = useCallback(
    async (tenantSlug: string) => {
      setEntering(tenantSlug);
      setError(null);

      try {
        const response = await fetch("/api/tenant-auth/enter", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ tenantSlug }),
        });

        const data = await response.json();

        if (data.success) {
          // Guardar token en localStorage para el tenant
          if (data.data.accessToken) {
            localStorage.setItem("tenant_session", data.data.accessToken);
          }

          toast.success(`Entrando a ${data.data.session?.tenantName || tenantSlug}`);

          // Redirigir al tenant
          const finalRedirect = redirectTo || `/tenant/${tenantSlug}`;
          router.push(finalRedirect);
        } else {
          setError(data.error || "No se pudo acceder al tenant");
          toast.error(data.error || "Error de acceso");
        }
      } catch (err) {
        setError("Error de conexión");
        toast.error("Error de conexión");
      } finally {
        setEntering(null);
      }
    },
    [redirectTo, router]
  );

  const fetchTenants = useCallback(async () => {
    try {
      const response = await fetch("/api/tenant-auth/my-tenants");
      const data = await response.json();

      if (data.success) {
        setTenants(data.data);

        // Si solo hay un tenant y hay redirect, entrar automáticamente
        if (data.data.length === 1 && targetTenant === data.data[0].tenantSlug) {
          handleEnterTenant(data.data[0].tenantSlug);
        }
      } else {
        setError(data.error || "Error al cargar tenants");
      }
    } catch (err) {
      setError("Error de conexión");
    } finally {
      setLoading(false);
    }
  }, [targetTenant, handleEnterTenant]);

  const fetchInvitations = useCallback(async () => {
    try {
      const response = await fetch("/api/tenant-auth/invitations");
      const data = await response.json();

      if (data.success) {
        setInvitations(data.data);
      }
    } catch (err) {
      // Silent fail for invitations
    }
  }, []);

  useEffect(() => {
    const init = async () => {
      await checkAuth();
    };
    init();
  }, [checkAuth]);

  useEffect(() => {
    if (!isAuthenticated) {
      router.push(`/login?redirect=${encodeURIComponent(redirectTo || "/select-tenant")}`);
      return;
    }

    fetchTenants();
    fetchInvitations();
  }, [isAuthenticated, router, redirectTo, fetchTenants, fetchInvitations]);

  const handleAcceptInvitation = async (token: string) => {
    try {
      const response = await fetch("/api/tenant-auth/invitations/accept", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ token }),
      });

      const data = await response.json();

      if (data.success) {
        toast.success(`¡Invitación aceptada! Entrando a ${data.data.tenantName}`);

        // Guardar token
        if (data.data.accessToken) {
          localStorage.setItem("tenant_session", data.data.accessToken);
        }

        router.push(`/tenant/${data.data.tenantSlug}`);
      } else {
        toast.error(data.error || "Error al aceptar invitación");
      }
    } catch (err) {
      toast.error("Error de conexión");
    }
  };

  const getRoleBadgeColor = (role: string) => {
    const colors: Record<string, string> = {
      PROPIETARIO: "bg-purple-100 text-purple-800",
      CEO1: "bg-blue-100 text-blue-800",
      ADM2: "bg-green-100 text-green-800",
      ADM1: "bg-teal-100 text-teal-800",
      SUPERVISOR: "bg-yellow-100 text-yellow-800",
      COLABORADOR: "bg-gray-100 text-gray-800",
    };
    return colors[role] || "bg-gray-100 text-gray-800";
  };

  const getAppTypeLabel = (appType: string) => {
    const labels: Record<string, string> = {
      "gestion-adm": "Gestión ADM",
      reservas: "Reservas",
      pos: "Punto de Venta",
    };
    return labels[appType] || appType;
  };

  if (loading) {
    return (
      <section className="relative min-h-screen flex items-center justify-center bg-gradient-to-br from-blue-50 via-white to-purple-50">
        <div className="flex flex-col items-center gap-4">
          <Loader2 className="h-8 w-8 animate-spin text-blue-600" />
          <p className="text-gray-600">Cargando tus espacios de trabajo...</p>
        </div>
      </section>
    );
  }

  return (
    <section className="relative min-h-screen flex items-center justify-center overflow-hidden">
      {/* Background */}
      <div className="absolute inset-0 bg-gradient-to-br from-blue-50 via-white to-purple-50" />
      <div className="absolute inset-0 bg-[url('/grid-pattern.svg')] opacity-20" />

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

      <div className="container relative z-10 mx-auto px-4 py-12 max-w-4xl">
        {/* Header */}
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

          <h1 className="text-3xl font-bold text-gray-900 mb-2">
            Selecciona tu espacio de trabajo
          </h1>
          <p className="text-gray-600">
            Hola <span className="font-medium">{user?.name || user?.email}</span>, elige a cuál
            empresa deseas acceder
          </p>
        </motion.div>

        {/* Error */}
        {error && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="mb-6">
            <Alert variant="destructive">
              <AlertCircle className="h-4 w-4" />
              <AlertDescription>{error}</AlertDescription>
            </Alert>
          </motion.div>
        )}

        {/* Pending Invitations */}
        {invitations.length > 0 && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="mb-8"
          >
            <h2 className="text-lg font-semibold text-gray-900 mb-4 flex items-center gap-2">
              <Mail className="h-5 w-5 text-blue-600" />
              Invitaciones pendientes
            </h2>
            <div className="grid gap-4">
              {invitations.map((invitation) => (
                <Card
                  key={invitation.id}
                  className="border-blue-200 bg-blue-50/50 hover:border-blue-400 transition-colors"
                >
                  <CardContent className="p-4 flex items-center justify-between">
                    <div>
                      <p className="font-medium text-gray-900">{invitation.tenantName}</p>
                      <p className="text-sm text-gray-600">
                        Invitado por {invitation.invitedBy} como{" "}
                        <Badge variant="secondary" className="ml-1">
                          {invitation.rolTenant}
                        </Badge>
                      </p>
                    </div>
                    <Button
                      onClick={() => handleAcceptInvitation(invitation.token)}
                      className="bg-blue-600 hover:bg-blue-700"
                    >
                      Aceptar
                    </Button>
                  </CardContent>
                </Card>
              ))}
            </div>
          </motion.div>
        )}

        {/* Tenant List */}
        {tenants.length === 0 && invitations.length === 0 ? (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
            <Card className="text-center py-12">
              <CardContent>
                <Building2 className="h-16 w-16 mx-auto text-gray-300 mb-4" />
                <h3 className="text-lg font-medium text-gray-900 mb-2">
                  No tienes acceso a ningún espacio de trabajo
                </h3>
                <p className="text-gray-600 mb-6">
                  Solicita una invitación a tu administrador o adquiere un plan para crear tu propio
                  espacio.
                </p>
                <Button onClick={() => router.push("/#productos")}>Ver planes disponibles</Button>
              </CardContent>
            </Card>
          </motion.div>
        ) : (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
          >
            <h2 className="text-lg font-semibold text-gray-900 mb-4 flex items-center gap-2">
              <Building2 className="h-5 w-5 text-gray-600" />
              Tus espacios de trabajo
            </h2>
            <div className="grid gap-4">
              {tenants.map((tenant, index) => (
                <motion.div
                  key={tenant.tenantId}
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: index * 0.1 }}
                >
                  <Card
                    className={`cursor-pointer hover:border-blue-400 hover:shadow-md transition-all ${
                      entering === tenant.tenantSlug ? "border-blue-500 bg-blue-50/50" : ""
                    } ${tenant.tenantStatus === "PENDING" ? "border-yellow-200 bg-yellow-50/30" : ""}`}
                    onClick={() => {
                      if (entering) return;
                      if (tenant.tenantStatus === "PENDING") {
                        toast.info(
                          "Este espacio de trabajo está siendo configurado. Por favor espera a que nuestro equipo lo active.",
                          { duration: 5000 }
                        );
                        return;
                      }
                      handleEnterTenant(tenant.tenantSlug);
                    }}
                  >
                    <CardContent className="p-4 flex items-center justify-between">
                      <div className="flex items-center gap-4">
                        <div
                          className={`w-12 h-12 rounded-lg flex items-center justify-center text-white font-bold text-lg ${
                            tenant.tenantStatus === "PENDING"
                              ? "bg-gradient-to-br from-yellow-400 to-orange-500"
                              : "bg-gradient-to-br from-blue-500 to-purple-600"
                          }`}
                        >
                          {tenant.tenantName.charAt(0).toUpperCase()}
                        </div>
                        <div>
                          <p className="font-medium text-gray-900">{tenant.tenantName}</p>
                          <div className="flex items-center gap-2 mt-1 flex-wrap">
                            <Badge variant="outline" className="text-xs">
                              {getAppTypeLabel(tenant.appType)}
                            </Badge>
                            <Badge className={`text-xs ${getRoleBadgeColor(tenant.rolTenant)}`}>
                              {tenant.rolTenant}
                            </Badge>
                            {tenant.tenantStatus === "PENDING" && (
                              <Badge
                                variant="outline"
                                className="text-xs text-yellow-700 border-yellow-400 bg-yellow-100"
                              >
                                Pendiente de activación
                              </Badge>
                            )}
                          </div>
                          {tenant.lastAccessAt && (
                            <p className="text-xs text-gray-500 mt-1 flex items-center gap-1">
                              <Calendar className="h-3 w-3" />
                              Último acceso:{" "}
                              {new Date(tenant.lastAccessAt).toLocaleDateString("es-CO")}
                            </p>
                          )}
                        </div>
                      </div>
                      <div className="flex items-center gap-2">
                        {tenant.mustChangePassword && (
                          <Badge variant="destructive" className="text-xs">
                            Cambiar contraseña
                          </Badge>
                        )}
                        {entering === tenant.tenantSlug ? (
                          <Loader2 className="h-5 w-5 animate-spin text-blue-600" />
                        ) : tenant.tenantStatus === "PENDING" ? (
                          <AlertCircle className="h-5 w-5 text-yellow-500" />
                        ) : (
                          <ChevronRight className="h-5 w-5 text-gray-400" />
                        )}
                      </div>
                    </CardContent>
                  </Card>
                </motion.div>
              ))}
            </div>
          </motion.div>
        )}
      </div>
    </section>
  );
}

// Componente de loading mientras se carga useSearchParams
function SelectTenantLoading() {
  return (
    <section className="relative min-h-screen flex items-center justify-center bg-gradient-to-br from-blue-50 via-white to-purple-50">
      <div className="flex flex-col items-center gap-4">
        <Loader2 className="h-8 w-8 animate-spin text-blue-600" />
        <p className="text-gray-600">Cargando...</p>
      </div>
    </section>
  );
}

// Componente principal envuelto en Suspense para Next.js 15
export default function SelectTenantPage() {
  return (
    <Suspense fallback={<SelectTenantLoading />}>
      <SelectTenantContent />
    </Suspense>
  );
}
