/**
 * Layout del Dashboard de Tenant
 *
 * Este layout se aplica a todas las páginas del tenant.
 * Incluye sidebar y header específicos del tenant.
 */

import { Metadata } from "next";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { TenantProvider } from "@/shared/components/TenantProvider";
import { TenantSidebar } from "./components/TenantSidebar";
import { TenantHeader } from "./components/TenantHeader";

export const metadata: Metadata = {
  title: "Órdenes de Trabajo | Tenant Dashboard",
  description: "Sistema de gestión de órdenes de trabajo",
};

interface TenantLayoutProps {
  children: React.ReactNode;
  params: { slug: string };
}

export default async function TenantLayout({
  children,
  params,
}: TenantLayoutProps) {
  const { slug } = await params;

  // Verificar que el tenant existe y está activo
  const tenant = await prisma.tenant.findUnique({
    where: { slug },
    select: {
      id: true,
      name: true,
      slug: true,
      status: true,
      plan: true,
      connectionUrl: true,
      logoUrl: true,
    },
  });

  if (!tenant) {
    redirect("/404");
  }

  if (tenant.status !== "ACTIVE") {
    // Tenant no activo - mostrar página de mantenimiento
    return (
      <div className="flex min-h-screen items-center justify-center bg-gray-100">
        <div className="text-center">
          <h1 className="text-2xl font-bold text-gray-900">
            Sistema en Mantenimiento
          </h1>
          <p className="mt-2 text-gray-600">
            El sistema de {tenant.name} no está disponible en este momento.
          </p>
          <p className="mt-4 text-sm text-gray-500">
            Contacta a tu administrador para más información.
          </p>
        </div>
      </div>
    );
  }

  if (!tenant.connectionUrl) {
    // Tenant sin BD configurada
    return (
      <div className="flex min-h-screen items-center justify-center bg-gray-100">
        <div className="text-center">
          <h1 className="text-2xl font-bold text-gray-900">
            Configuración Pendiente
          </h1>
          <p className="mt-2 text-gray-600">
            Tu cuenta está siendo configurada. Por favor espera unos minutos.
          </p>
        </div>
      </div>
    );
  }

  return (
    <TenantProvider
      tenantId={tenant.id}
      tenantSlug={tenant.slug}
      tenantName={tenant.name}
    >
      <div className="flex min-h-screen bg-gray-50">
        {/* Sidebar */}
        <TenantSidebar tenant={tenant} />

        {/* Contenido principal */}
        <div className="flex flex-1 flex-col lg:ml-64">
          {/* Header */}
          <TenantHeader tenant={tenant} />

          {/* Contenido de la página */}
          <main className="flex-1 p-6">{children}</main>
        </div>
      </div>
    </TenantProvider>
  );
}

