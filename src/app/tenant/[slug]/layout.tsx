/**
 * Layout del Dashboard de Tenant
 *
 * Este layout se aplica a todas las paginas del tenant.
 * Incluye sidebar y header especificos del tenant.
 *
 * Soporta múltiples tipos de aplicación (appType) para mostrar
 * diferentes dashboards según el producto adquirido.
 */

import { Metadata } from "next";
import { redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { TenantProvider } from "@/shared/components/TenantProvider";
import { TenantLayoutClient } from "./components/TenantLayoutClient";
import { getProduct } from "@/registry";

export const metadata: Metadata = {
  title: "Dashboard | Amaxoft",
  description: "Sistema de gestión empresarial",
};

interface TenantLayoutProps {
  children: React.ReactNode;
  params: { slug: string };
}

export default async function TenantLayout({ children, params }: TenantLayoutProps) {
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
      appType: true, // Incluir el tipo de aplicación
      productId: true,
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
          <h1 className="text-2xl font-bold text-gray-900">Sistema en Mantenimiento</h1>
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
          <h1 className="text-2xl font-bold text-gray-900">Configuración Pendiente</h1>
          <p className="mt-2 text-gray-600">
            Tu cuenta está siendo configurada. Por favor espera unos minutos.
          </p>
        </div>
      </div>
    );
  }

  // Obtener información del producto desde el registry
  const appType = tenant.appType || "gestion-adm";
  const productConfig = getProduct(appType);
  const productName = productConfig?.name || "Gestión Empresarial ADM";

  return (
    <TenantProvider
      tenantId={tenant.id}
      tenantSlug={tenant.slug}
      tenantName={tenant.name}
      appType={appType}
    >
      <TenantLayoutClient tenant={tenant} productName={productName} appType={appType}>
        {children}
      </TenantLayoutClient>
    </TenantProvider>
  );
}
