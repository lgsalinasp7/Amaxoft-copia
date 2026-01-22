/**
 * Página de Gestión de Accesos del Tenant
 *
 * Permite al propietario/admins del tenant gestionar quién puede
 * acceder al sistema e invitar nuevos usuarios.
 */

"use client";

import React, { useState } from "react";
import { useParams } from "next/navigation";
import { UserPlus, ArrowLeft, Shield } from "lucide-react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { TenantUsersList } from "@/components/tenant-auth/TenantUsersList";
import { InviteUserModal } from "@/components/tenant-auth/InviteUserModal";
import { useTenantSession } from "@/hooks/useTenantSession";
import { ProtectedTenantPage } from "@/components/tenant/ProtectedTenantPage";
import { PermissionGate } from "@/components/auth/PermissionGate";

export default function AccesosPage() {
  const params = useParams();
  const slug = (params?.slug as string) || "";
  const basePath = `/tenant/${slug}`;

  const [showInviteModal, setShowInviteModal] = useState(false);
  const [usersListKey, setUsersListKey] = useState(0);

  // Obtener información del tenant y rol del usuario actual
  const { tenant, userRole, isLoading: sessionLoading } = useTenantSession();

  // Determinar si el usuario puede invitar (ADM1 o superior)
  const canInvite = ["ADM1", "ADM2", "CEO1", "PROPIETARIO"].includes(userRole || "");

  if (sessionLoading) {
    return (
      <div className="flex h-[50vh] items-center justify-center">
        <div className="h-8 w-8 animate-spin rounded-full border-4 border-blue-600 border-t-transparent" />
      </div>
    );
  }

  return (
    <ProtectedTenantPage permission="usuarios.ver" pageTitle="Accesos al Sistema">
      <div className="space-y-6">
        {/* Header */}
        <div className="flex items-center gap-4">
          <Link href={`${basePath}/configuracion`}>
            <Button variant="ghost" size="icon">
              <ArrowLeft className="h-4 w-4" />
            </Button>
          </Link>
          <div className="flex-1">
            <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Accesos al Sistema</h1>
            <p className="text-gray-500 dark:text-gray-400">
              Gestiona quién puede acceder a {tenant?.name || "tu empresa"}
            </p>
          </div>
          <PermissionGate permission="usuarios.invitar">
            {canInvite && (
              <Button onClick={() => setShowInviteModal(true)}>
                <UserPlus className="mr-2 h-4 w-4" />
                Invitar Usuario
              </Button>
            )}
          </PermissionGate>
        </div>

        {/* Info Card */}
        <Card className="border-blue-200 bg-blue-50 dark:border-blue-800 dark:bg-blue-900/20">
          <CardContent className="flex items-start gap-4 p-4">
            <div className="rounded-lg bg-blue-100 p-2 dark:bg-blue-800">
              <Shield className="h-5 w-5 text-blue-600 dark:text-blue-300" />
            </div>
            <div>
              <p className="font-medium text-blue-900 dark:text-blue-100">
                Sobre los accesos al sistema
              </p>
              <p className="text-sm text-blue-700 dark:text-blue-300">
                Aquí puedes ver y gestionar quién tiene acceso a tu espacio de trabajo. Los usuarios
                invitados recibirán un email con un enlace para unirse. Una vez acepten, podrán
                acceder con su cuenta de Amaxoft.
              </p>
            </div>
          </CardContent>
        </Card>

        {/* Lista de usuarios */}
        <Card>
          <CardHeader>
            <CardTitle>Usuarios con acceso</CardTitle>
            <CardDescription>
              Lista de personas que pueden acceder a este espacio de trabajo
            </CardDescription>
          </CardHeader>
          <CardContent>
            {tenant?.id ? (
              <TenantUsersList
                key={usersListKey}
                tenantId={tenant.id}
                currentUserRole={userRole || "COLABORADOR"}
              />
            ) : (
              <p className="text-center text-gray-500 py-8">
                No se pudo cargar la información del tenant
              </p>
            )}
          </CardContent>
        </Card>

        {/* Modal de invitación */}
        {tenant && (
          <InviteUserModal
            open={showInviteModal}
            onOpenChange={setShowInviteModal}
            tenantId={tenant.id}
            tenantName={tenant.name}
            currentUserRole={userRole || "COLABORADOR"}
            onSuccess={() => {
              setUsersListKey((k) => k + 1);
            }}
          />
        )}
      </div>
    </ProtectedTenantPage>
  );
}
