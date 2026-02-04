/**
 * Crear Nuevo Proyecto
 *
 * Página para crear un nuevo proyecto (modo sencillo, sin Scrum).
 * Redirige al modal si está disponible, o muestra formulario completo.
 */

"use client";

import React from "react";
import { useParams, useRouter } from "next/navigation";
import { ProyectoFormModal } from "@/components/proyectos";
import { ProtectedTenantPage } from "@/components/tenant/ProtectedTenantPage";
import { PermissionGate } from "@/components/auth/PermissionGate";

export default function NuevoProyectoPage() {
  const params = useParams();
  const router = useRouter();
  const slug = (params?.slug as string) || "";

  const handleClose = () => {
    router.push(`/tenant/${slug}/proyectos`);
  };

  const handleSave = () => {
    router.push(`/tenant/${slug}/proyectos`);
  };

  return (
    <ProtectedTenantPage permission="proyectos.crear" pageTitle="Nuevo Proyecto">
      <PermissionGate permission="proyectos.crear">
        <ProyectoFormModal
          isOpen={true}
          onClose={handleClose}
          onSave={handleSave}
          proyecto={null}
          tenantSlug={slug}
        />
      </PermissionGate>
    </ProtectedTenantPage>
  );
}
