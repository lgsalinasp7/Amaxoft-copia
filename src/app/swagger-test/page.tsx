"use client";

import { useEffect, useState } from "react";

// Deshabilitar pre-rendering para desarrollo
export const dynamic = "force-dynamic";

export default function SwaggerTestPage() {
  const [swaggerSpec, setSwaggerSpec] = useState<any>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    // Cargar la especificación de Swagger
    fetch("/api/swagger.json")
      .then((response) => response.json())
      .then((data) => {
        setSwaggerSpec(data);
        setIsLoading(false);
      })
      .catch((error) => {
        console.error("Error cargando Swagger spec:", error);
        setIsLoading(false);
      });
  }, []);

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-blue-600 mx-auto"></div>
          <p className="mt-4 text-gray-600">Cargando documentación de la API...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-white">
      <div className="bg-blue-600 text-white p-4">
        <div className="max-w-7xl mx-auto">
          <h1 className="text-2xl font-bold">AMAXOFT API Documentation - Test</h1>
          <p className="mt-2 opacity-90">
            Documentación completa de la API REST del sistema de gestión empresarial AMAXOFT
          </p>
        </div>
      </div>

      <div className="max-w-7xl mx-auto p-4">
        <div className="bg-green-50 border border-green-200 rounded-lg p-4 mb-6">
          <h3 className="text-lg font-medium text-green-800 mb-2">Información de Debug</h3>
          <p className="text-green-700">
            <strong>Endpoints en JSON:</strong>{" "}
            {swaggerSpec?.paths ? Object.keys(swaggerSpec.paths).length : 0}
          </p>
          <p className="text-green-700">
            <strong>Endpoints encontrados:</strong>
          </p>
          <ul className="text-green-600 mt-2">
            {swaggerSpec?.paths &&
              Object.keys(swaggerSpec.paths).map((path, index) => <li key={index}>• {path}</li>)}
          </ul>
        </div>

        {/* SwaggerUI usando iframe para evitar problemas de React 19 */}
        <div className="swagger-container">
          <iframe
            src="/api/swagger-ui"
            className="w-full h-screen border-0"
            title="API Documentation"
            onLoad={() => setIsLoading(false)}
          />
        </div>
      </div>
    </div>
  );
}
