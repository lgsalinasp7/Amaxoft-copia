/**
 * Página Recursos - Index
 *
 * Muestra un resumen de los recursos disponibles: equipo, materiales y horas.
 * Redirige a las sub-secciones correspondientes.
 */

"use client";

import React from "react";
import { useParams, useRouter } from "next/navigation";
import { Users, Package, Clock } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { ProtectedTenantPage } from "@/components/tenant/ProtectedTenantPage";

const resourceSections = [
  {
    title: "Equipo",
    description: "Gestiona los miembros de tu equipo y sus roles",
    icon: Users,
    href: "recursos/equipo",
    color: "bg-blue-50 text-blue-600",
  },
  {
    title: "Materiales",
    description: "Administra los recursos materiales disponibles",
    icon: Package,
    href: "recursos/materiales",
    color: "bg-green-50 text-green-600",
  },
  {
    title: "Registro de Horas",
    description: "Controla las horas trabajadas y su asignación",
    icon: Clock,
    href: "recursos/horas",
    color: "bg-amber-50 text-amber-600",
  },
];

export default function RecursosPage() {
  const params = useParams();
  const slug = (params?.slug as string) || "";
  const router = useRouter();

  return (
    <ProtectedTenantPage permission="recursos.equipo.ver" pageTitle="Recursos">
      <div className="space-y-6">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Recursos</h1>
          <p className="text-gray-500">
            Gestiona los recursos de tu empresa: equipo, materiales y horas de trabajo
          </p>
        </div>

        <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
          {resourceSections.map((section) => (
            <Card
              key={section.href}
              className="cursor-pointer transition-shadow hover:shadow-md"
              onClick={() => router.push(`/tenant/${slug}/${section.href}`)}
            >
              <CardHeader className="flex flex-row items-center gap-4 pb-2">
                <div className={`rounded-lg p-3 ${section.color}`}>
                  <section.icon className="h-6 w-6" />
                </div>
                <CardTitle className="text-lg">{section.title}</CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-sm text-gray-500">{section.description}</p>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    </ProtectedTenantPage>
  );
}
