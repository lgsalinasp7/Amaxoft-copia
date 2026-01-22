"use client";

/**
 * Carga Histórica - Hub
 *
 * Opciones para cargar reservas históricas
 */

import React from "react";
import { useParams, useRouter } from "next/navigation";
import { History, FileText, FileSpreadsheet, ArrowRight } from "lucide-react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { ProtectedTenantPage } from "@/components/tenant/ProtectedTenantPage";

export default function CargaHistoricaPage() {
  const params = useParams();
  const router = useRouter();
  const slug = (params?.slug as string) ?? "";

  return (
    <ProtectedTenantPage permission="configuracion.editar" pageTitle="Carga Histórica">
      <div className="space-y-4 max-w-4xl">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {/* Carga Manual */}
          <Card className="cursor-pointer hover:border-violet-300 transition-colors">
            <CardHeader>
              <div className="flex items-center gap-3 mb-2">
                <div className="p-2 rounded-lg bg-blue-100">
                  <FileText className="h-6 w-6 text-blue-600" />
                </div>
                <CardTitle className="text-lg">Carga Manual</CardTitle>
              </div>
              <CardDescription>
                Registre reservas históricas una por una mediante un formulario detallado
              </CardDescription>
            </CardHeader>
            <CardContent>
              <ul className="space-y-2 text-sm text-gray-600 mb-4">
                <li className="flex items-center gap-2">
                  <span className="w-1.5 h-1.5 rounded-full bg-blue-500" />
                  Ideal para pocas reservas
                </li>
                <li className="flex items-center gap-2">
                  <span className="w-1.5 h-1.5 rounded-full bg-blue-500" />
                  Validación en tiempo real
                </li>
                <li className="flex items-center gap-2">
                  <span className="w-1.5 h-1.5 rounded-full bg-blue-500" />
                  Control total de los datos
                </li>
              </ul>
              <Button
                className="w-full"
                variant="outline"
                onClick={() => router.push(`/tenant/${slug}/carga-historica/manual`)}
              >
                Ir a Carga Manual
                <ArrowRight className="h-4 w-4 ml-2" />
              </Button>
            </CardContent>
          </Card>

          {/* Importar Excel */}
          <Card className="cursor-pointer hover:border-violet-300 transition-colors">
            <CardHeader>
              <div className="flex items-center gap-3 mb-2">
                <div className="p-2 rounded-lg bg-green-100">
                  <FileSpreadsheet className="h-6 w-6 text-green-600" />
                </div>
                <CardTitle className="text-lg">Importar desde Excel</CardTitle>
              </div>
              <CardDescription>
                Cargue múltiples reservas históricas desde un archivo Excel
              </CardDescription>
            </CardHeader>
            <CardContent>
              <ul className="space-y-2 text-sm text-gray-600 mb-4">
                <li className="flex items-center gap-2">
                  <span className="w-1.5 h-1.5 rounded-full bg-green-500" />
                  Ideal para grandes volúmenes
                </li>
                <li className="flex items-center gap-2">
                  <span className="w-1.5 h-1.5 rounded-full bg-green-500" />
                  Plantilla descargable
                </li>
                <li className="flex items-center gap-2">
                  <span className="w-1.5 h-1.5 rounded-full bg-green-500" />
                  Reporte de errores detallado
                </li>
              </ul>
              <Button
                className="w-full bg-green-600 hover:bg-green-700"
                onClick={() => router.push(`/tenant/${slug}/carga-historica/excel`)}
              >
                Ir a Importación Excel
                <ArrowRight className="h-4 w-4 ml-2" />
              </Button>
            </CardContent>
          </Card>
        </div>

        {/* Estadísticas de carga */}
        <Card className="mt-4">
          <CardHeader>
            <CardTitle className="text-lg">Historial de Cargas</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-center py-8 text-gray-500">
              <History className="h-12 w-12 mx-auto mb-3 text-gray-300" />
              <p>No hay cargas históricas registradas</p>
              <p className="text-sm mt-1">Las cargas realizadas aparecerán aquí</p>
            </div>
          </CardContent>
        </Card>
      </div>
    </ProtectedTenantPage>
  );
}
