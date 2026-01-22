/**
 * Página de Configuración del Tenant
 *
 * Permite configurar preferencias del sistema de órdenes de trabajo.
 */

"use client";

import React from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import {
  Settings,
  Users,
  Package,
  FileText,
  Building2,
  Bell,
  Palette,
  ChevronRight,
  Shield,
} from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { ProtectedTenantPage } from "@/components/tenant/ProtectedTenantPage";

const configSections = [
  {
    title: "Accesos al Sistema",
    description: "Invita usuarios y gestiona quién puede acceder a tu empresa",
    href: "/configuracion/accesos",
    icon: Shield,
    color: "bg-indigo-100 text-indigo-600",
  },
  {
    title: "Recursos Humanos",
    description: "Gestiona los empleados y su disponibilidad para proyectos",
    href: "/configuracion/usuarios",
    icon: Users,
    color: "bg-blue-100 text-blue-600",
  },
  {
    title: "Recursos Materiales",
    description: "Administra el inventario de materiales",
    href: "/configuracion/materiales",
    icon: Package,
    color: "bg-green-100 text-green-600",
  },
  {
    title: "Plantillas",
    description: "Crea y gestiona plantillas de órdenes de trabajo",
    href: "/configuracion/plantillas",
    icon: FileText,
    color: "bg-purple-100 text-purple-600",
  },
  {
    title: "Datos de la Empresa",
    description: "Configura la información de tu empresa",
    href: "/configuracion/empresa",
    icon: Building2,
    color: "bg-orange-100 text-orange-600",
  },
  {
    title: "Notificaciones",
    description: "Configura las alertas y notificaciones del sistema",
    href: "/configuracion/notificaciones",
    icon: Bell,
    color: "bg-yellow-100 text-yellow-600",
  },
  {
    title: "Personalización",
    description: "Personaliza colores y apariencia del sistema",
    href: "/configuracion/personalizacion",
    icon: Palette,
    color: "bg-pink-100 text-pink-600",
  },
];

export default function ConfiguracionPage() {
  const params = useParams();
  const slug = (params?.slug as string) || "";
  const basePath = `/tenant/${slug}`;

  return (
    <ProtectedTenantPage permission="configuracion.ver" pageTitle="Configuración">
      <div className="space-y-6">
        {/* Header */}
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Configuración</h1>
          <p className="text-gray-500">
            Administra las preferencias de tu sistema de órdenes de trabajo
          </p>
        </div>

        {/* Secciones de configuración */}
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {configSections.map((section) => {
            const Icon = section.icon;

            return (
              <Link key={section.href} href={`${basePath}${section.href}`}>
                <Card className="cursor-pointer transition-shadow hover:shadow-md">
                  <CardContent className="p-6">
                    <div className="flex items-start justify-between">
                      <div className={`rounded-lg p-3 ${section.color}`}>
                        <Icon className="h-6 w-6" />
                      </div>
                      <ChevronRight className="h-5 w-5 text-gray-400" />
                    </div>
                    <h3 className="mt-4 font-semibold text-gray-900">{section.title}</h3>
                    <p className="mt-1 text-sm text-gray-500">{section.description}</p>
                  </CardContent>
                </Card>
              </Link>
            );
          })}
        </div>

        {/* Información del plan */}
        <Card>
          <CardHeader>
            <CardTitle>Tu Plan</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex items-center justify-between">
              <div>
                <p className="font-semibold text-gray-900">Plan PRO</p>
                <p className="text-sm text-gray-500">15 usuarios · 500 órdenes/mes</p>
              </div>
              <span className="rounded-full bg-green-100 px-3 py-1 text-sm font-medium text-green-700">
                Activo
              </span>
            </div>
            <div className="mt-4 grid grid-cols-2 gap-4">
              <div className="rounded-lg bg-gray-50 p-3">
                <p className="text-2xl font-bold text-gray-900">4</p>
                <p className="text-sm text-gray-500">Usuarios activos</p>
              </div>
              <div className="rounded-lg bg-gray-50 p-3">
                <p className="text-2xl font-bold text-gray-900">23</p>
                <p className="text-sm text-gray-500">Órdenes este mes</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </ProtectedTenantPage>
  );
}
