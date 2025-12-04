"use client";

import React from "react";
import { useRouter } from "next/navigation";
import { Users, Package, Briefcase, MessageSquare, Settings } from "lucide-react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { ProtectedSettingsPage } from "@/components/dashboard/settings/ProtectedSettingsPage";

const settingsSections = [
  {
    id: "memberships",
    title: "Membresías",
    description: "Gestiona las membresías disponibles, sus características, precios y beneficios",
    icon: Users,
    href: "/dashboard/settings/memberships",
    color: "from-blue-500 to-blue-700",
  },
  {
    id: "products",
    title: "Productos",
    description: "Administra el catálogo de productos, precios, imágenes y características",
    icon: Package,
    href: "/dashboard/settings/products",
    color: "from-green-500 to-green-700",
  },
  {
    id: "services",
    title: "Servicios",
    description: "Gestiona los servicios disponibles organizados por categorías",
    icon: Briefcase,
    href: "/dashboard/settings/services",
    color: "from-purple-500 to-purple-700",
  },
  {
    id: "advertisements",
    title: "Publicidades",
    description: "Configura las publicidades del hero de la landing page",
    icon: MessageSquare,
    href: "/dashboard/settings/advertisements",
    color: "from-orange-500 to-orange-700",
  },
];

function SettingsPageContent() {
  const router = useRouter();

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold text-gray-900 flex items-center gap-3">
          <Settings className="w-8 h-8 text-[#166099]" />
          Configuración
        </h1>
        <p className="text-gray-600 mt-2">
          Gestiona los contenidos principales de la plataforma
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {settingsSections.map((section) => {
          const Icon = section.icon;
          return (
            <Card
              key={section.id}
              className="hover:shadow-lg transition-all duration-200 cursor-pointer border-2 hover:border-[#166099]"
              onClick={() => router.push(section.href)}
            >
              <CardHeader>
                <div className="flex items-center gap-4">
                  <div
                    className={`p-3 rounded-lg bg-gradient-to-br ${section.color} text-white`}
                  >
                    <Icon className="w-6 h-6" />
                  </div>
                  <div className="flex-1">
                    <CardTitle className="text-xl">{section.title}</CardTitle>
                    <CardDescription className="mt-1">
                      {section.description}
                    </CardDescription>
                  </div>
                </div>
              </CardHeader>
              <CardContent>
                <Button
                  className="w-full bg-gradient-to-r from-[#166099] to-[#3698d0] hover:from-[#145080] hover:to-[#2d7fb0]"
                  onClick={(e) => {
                    e.stopPropagation();
                    router.push(section.href);
                  }}
                >
                  Gestionar {section.title}
                </Button>
              </CardContent>
            </Card>
          );
        })}
      </div>
    </div>
  );
}

export default function SettingsPage() {
  return (
    <ProtectedSettingsPage>
      <SettingsPageContent />
    </ProtectedSettingsPage>
  );
}

