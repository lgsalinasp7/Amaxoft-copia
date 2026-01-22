"use client";

/**
 * Importación desde Excel
 *
 * Carga masiva de reservas históricas desde archivo Excel
 */

import React, { useState, useCallback } from "react";
import { useParams, useRouter } from "next/navigation";
import {
  Upload,
  Download,
  CheckCircle,
  XCircle,
  AlertCircle,
  Loader2,
  FileDown,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { cn } from "@/lib/utils";
import { ProtectedTenantPage } from "@/components/tenant/ProtectedTenantPage";

// Tipos
interface ImportResult {
  totalRegistros: number;
  exitosos: number;
  fallidos: number;
  errores: {
    fila: number;
    campo: string;
    mensaje: string;
    valor?: string;
  }[];
}

// Estados del proceso
type ImportStep = "upload" | "preview" | "processing" | "result";

export default function ImportarExcelPage() {
  const params = useParams();
  const router = useRouter();
  const slug = (params?.slug as string) ?? "";

  const [step, setStep] = useState<ImportStep>("upload");
  const [file, setFile] = useState<File | null>(null);
  const [previewData, setPreviewData] = useState<unknown[]>([]);
  const [progress, setProgress] = useState(0);
  const [result, setResult] = useState<ImportResult | null>(null);
  const [isDragging, setIsDragging] = useState(false);

  // Manejo de archivo
  const handleFileSelect = useCallback((selectedFile: File) => {
    if (!selectedFile.name.match(/\.(xlsx|xls)$/i)) {
      alert("Solo se permiten archivos Excel (.xlsx, .xls)");
      return;
    }

    setFile(selectedFile);
    // Simular carga y preview
    setTimeout(() => {
      setPreviewData([
        {
          fecha: "2024-01-15",
          hora: "19:30",
          responsable: "Juan Pérez",
          personas: 4,
          motivo: "Cumpleaños",
        },
        {
          fecha: "2024-01-16",
          hora: "20:00",
          responsable: "Empresa ABC",
          personas: 25,
          motivo: "Cena Empresarial",
        },
        {
          fecha: "2024-01-17",
          hora: "13:00",
          responsable: "María Rodriguez",
          personas: 2,
          motivo: "Aniversario",
        },
      ]);
      setStep("preview");
    }, 500);
  }, []);

  const handleDrop = useCallback(
    (e: React.DragEvent) => {
      e.preventDefault();
      setIsDragging(false);
      const droppedFile = e.dataTransfer.files[0];
      if (droppedFile) {
        handleFileSelect(droppedFile);
      }
    },
    [handleFileSelect]
  );

  const handleDragOver = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(true);
  }, []);

  const handleDragLeave = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
  }, []);

  if (!slug) {
    return null;
  }

  // Procesar importación
  const processImport = async () => {
    setStep("processing");
    setProgress(0);

    // Simular procesamiento
    for (let i = 0; i <= 100; i += 10) {
      await new Promise((resolve) => setTimeout(resolve, 200));
      setProgress(i);
    }

    // Resultado simulado
    setResult({
      totalRegistros: previewData.length,
      exitosos: previewData.length - 1,
      fallidos: 1,
      errores: [
        {
          fila: 2,
          campo: "telefono",
          mensaje: "El teléfono es obligatorio",
          valor: "",
        },
      ],
    });

    setStep("result");
  };

  // Descargar plantilla
  const downloadTemplate = () => {
    // TODO: Implementar descarga de plantilla real
    alert("Descargando plantilla...");
  };

  // Descargar errores
  const downloadErrors = () => {
    // TODO: Implementar descarga de errores
    alert("Descargando reporte de errores...");
  };

  const resetImport = () => {
    setStep("upload");
    setFile(null);
    setPreviewData([]);
    setProgress(0);
    setResult(null);
  };

  return (
    <ProtectedTenantPage permission="configuracion.editar" pageTitle="Importar Excel">
      <div className="space-y-4 max-w-4xl">
        {/* Pasos */}
        <div className="flex items-center justify-center mb-8">
          {["upload", "preview", "processing", "result"].map((s, i) => (
            <React.Fragment key={s}>
              <div
                className={cn(
                  "flex items-center justify-center w-8 h-8 rounded-full text-sm font-medium",
                  step === s || ["preview", "processing", "result"].indexOf(step) >= i
                    ? "bg-green-600 text-white"
                    : "bg-gray-200 text-gray-500"
                )}
              >
                {i + 1}
              </div>
              {i < 3 && (
                <div
                  className={cn(
                    "w-16 h-1 mx-2",
                    ["preview", "processing", "result"].indexOf(step) > i
                      ? "bg-green-600"
                      : "bg-gray-200"
                  )}
                />
              )}
            </React.Fragment>
          ))}
        </div>

        {/* Step: Upload */}
        {step === "upload" && (
          <div className="space-y-6">
            {/* Plantilla */}
            <Card>
              <CardHeader>
                <CardTitle className="text-lg">Paso 1: Descargue la plantilla</CardTitle>
                <CardDescription>
                  Use nuestra plantilla para asegurar el formato correcto de los datos
                </CardDescription>
              </CardHeader>
              <CardContent>
                <Button variant="outline" onClick={downloadTemplate}>
                  <Download className="h-4 w-4 mr-2" />
                  Descargar Plantilla Excel
                </Button>
              </CardContent>
            </Card>

            {/* Upload */}
            <Card>
              <CardHeader>
                <CardTitle className="text-lg">Paso 2: Cargue su archivo</CardTitle>
              </CardHeader>
              <CardContent>
                <div
                  className={cn(
                    "border-2 border-dashed rounded-lg p-8 text-center transition-colors",
                    isDragging
                      ? "border-green-500 bg-green-50"
                      : "border-gray-300 hover:border-gray-400"
                  )}
                  onDrop={handleDrop}
                  onDragOver={handleDragOver}
                  onDragLeave={handleDragLeave}
                >
                  <Upload className="h-12 w-12 mx-auto mb-4 text-gray-400" />
                  <p className="text-lg font-medium text-gray-700 mb-2">
                    Arrastre su archivo Excel aquí
                  </p>
                  <p className="text-sm text-gray-500 mb-4">o haga clic para seleccionar</p>
                  <input
                    type="file"
                    accept=".xlsx,.xls"
                    className="hidden"
                    id="file-upload"
                    onChange={(e) => {
                      const selectedFile = e.target.files?.[0];
                      if (selectedFile) {
                        handleFileSelect(selectedFile);
                      }
                    }}
                  />
                  <label htmlFor="file-upload">
                    <Button variant="outline" className="cursor-pointer" asChild>
                      <span>Seleccionar archivo</span>
                    </Button>
                  </label>
                  <p className="text-xs text-gray-400 mt-4">
                    Formatos soportados: .xlsx, .xls (máx. 10MB)
                  </p>
                </div>
              </CardContent>
            </Card>
          </div>
        )}

        {/* Step: Preview */}
        {step === "preview" && file && (
          <Card>
            <CardHeader>
              <CardTitle className="text-lg flex items-center gap-2">
                <CheckCircle className="h-5 w-5 text-green-500" />
                Vista Previa: {file.name}
              </CardTitle>
              <CardDescription>
                Se encontraron {previewData.length} registros. Verifique los datos antes de
                importar.
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="overflow-x-auto mb-6">
                <table className="w-full text-sm">
                  <thead className="bg-gray-50">
                    <tr>
                      <th className="px-4 py-2 text-left font-medium text-gray-600">Fecha</th>
                      <th className="px-4 py-2 text-left font-medium text-gray-600">Hora</th>
                      <th className="px-4 py-2 text-left font-medium text-gray-600">Responsable</th>
                      <th className="px-4 py-2 text-left font-medium text-gray-600">Personas</th>
                      <th className="px-4 py-2 text-left font-medium text-gray-600">Motivo</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y">
                    {(previewData as Record<string, unknown>[]).map((row, i) => (
                      <tr key={i} className="hover:bg-gray-50">
                        <td className="px-4 py-2">{String(row.fecha ?? "")}</td>
                        <td className="px-4 py-2">{String(row.hora ?? "")}</td>
                        <td className="px-4 py-2">{String(row.responsable ?? "")}</td>
                        <td className="px-4 py-2">{String(row.personas ?? "")}</td>
                        <td className="px-4 py-2">{String(row.motivo ?? "")}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              <div className="flex justify-between">
                <Button variant="outline" onClick={resetImport}>
                  Cancelar
                </Button>
                <Button className="bg-green-600 hover:bg-green-700" onClick={processImport}>
                  Importar {previewData.length} registros
                </Button>
              </div>
            </CardContent>
          </Card>
        )}

        {/* Step: Processing */}
        {step === "processing" && (
          <Card>
            <CardContent className="py-12 text-center">
              <Loader2 className="h-12 w-12 mx-auto mb-4 text-green-600 animate-spin" />
              <h3 className="text-lg font-semibold mb-2">Procesando importación...</h3>
              <p className="text-gray-500 mb-6">Esto puede tomar unos momentos</p>
              <Progress value={progress} className="w-full max-w-md mx-auto" />
              <p className="text-sm text-gray-400 mt-2">{progress}%</p>
            </CardContent>
          </Card>
        )}

        {/* Step: Result */}
        {step === "result" && result && (
          <div className="space-y-6">
            <Card>
              <CardContent className="py-8">
                <div className="text-center mb-6">
                  {result.fallidos === 0 ? (
                    <CheckCircle className="h-16 w-16 mx-auto mb-4 text-green-500" />
                  ) : (
                    <AlertCircle className="h-16 w-16 mx-auto mb-4 text-yellow-500" />
                  )}
                  <h3 className="text-xl font-semibold mb-2">
                    Importación {result.fallidos === 0 ? "Completada" : "Completada con errores"}
                  </h3>
                </div>

                <div className="grid grid-cols-3 gap-4 max-w-md mx-auto">
                  <div className="text-center p-4 bg-gray-50 rounded-lg">
                    <div className="text-2xl font-bold text-gray-900">{result.totalRegistros}</div>
                    <div className="text-sm text-gray-500">Total</div>
                  </div>
                  <div className="text-center p-4 bg-green-50 rounded-lg">
                    <div className="text-2xl font-bold text-green-600">{result.exitosos}</div>
                    <div className="text-sm text-green-600">Exitosos</div>
                  </div>
                  <div className="text-center p-4 bg-red-50 rounded-lg">
                    <div className="text-2xl font-bold text-red-600">{result.fallidos}</div>
                    <div className="text-sm text-red-600">Fallidos</div>
                  </div>
                </div>
              </CardContent>
            </Card>

            {result.errores.length > 0 && (
              <Card>
                <CardHeader>
                  <div className="flex items-center justify-between">
                    <CardTitle className="text-lg flex items-center gap-2">
                      <XCircle className="h-5 w-5 text-red-500" />
                      Errores encontrados
                    </CardTitle>
                    <Button variant="outline" size="sm" onClick={downloadErrors}>
                      <FileDown className="h-4 w-4 mr-2" />
                      Descargar errores
                    </Button>
                  </div>
                </CardHeader>
                <CardContent>
                  <div className="overflow-x-auto">
                    <table className="w-full text-sm">
                      <thead className="bg-gray-50">
                        <tr>
                          <th className="px-4 py-2 text-left font-medium text-gray-600">Fila</th>
                          <th className="px-4 py-2 text-left font-medium text-gray-600">Campo</th>
                          <th className="px-4 py-2 text-left font-medium text-gray-600">Error</th>
                          <th className="px-4 py-2 text-left font-medium text-gray-600">Valor</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y">
                        {result.errores.map((error, i) => (
                          <tr key={i} className="hover:bg-red-50">
                            <td className="px-4 py-2">{error.fila}</td>
                            <td className="px-4 py-2 font-medium">{error.campo}</td>
                            <td className="px-4 py-2 text-red-600">{error.mensaje}</td>
                            <td className="px-4 py-2 text-gray-500">{error.valor || "-"}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </CardContent>
              </Card>
            )}

            <div className="flex justify-between">
              <Button variant="outline" onClick={resetImport}>
                Importar otro archivo
              </Button>
              <Button
                className="bg-violet-600 hover:bg-violet-700"
                onClick={() => router.push(`/tenant/${slug}/carga-historica`)}
              >
                Finalizar
              </Button>
            </div>
          </div>
        )}
      </div>
    </ProtectedTenantPage>
  );
}
