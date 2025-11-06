"use client";

import { useEffect, useState } from "react";

// Deshabilitar pre-rendering para desarrollo
export const dynamic = "force-dynamic";

export default function ApiDocsPage() {
  const [swaggerSpec, setSwaggerSpec] = useState(null);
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
          <h1 className="text-2xl font-bold">AMAXOFT API Documentation</h1>
          <p className="mt-2 opacity-90">
            Documentación completa de la API REST del sistema de gestión empresarial AMAXOFT
          </p>
        </div>
      </div>

      <div className="max-w-7xl mx-auto p-4">
        <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4 mb-6">
          <div className="flex">
            <div className="flex-shrink-0">
              <svg className="h-5 w-5 text-yellow-400" viewBox="0 0 20 20" fill="currentColor">
                <path
                  fillRule="evenodd"
                  d="M8.257 3.099c.765-1.36 2.722-1.36 3.486 0l5.58 9.92c.75 1.334-.213 2.98-1.742 2.98H4.42c-1.53 0-2.493-1.646-1.743-2.98l5.58-9.92zM11 13a1 1 0 11-2 0 1 1 0 012 0zm-1-8a1 1 0 00-1 1v3a1 1 0 002 0V6a1 1 0 00-1-1z"
                  clipRule="evenodd"
                />
              </svg>
            </div>
            <div className="ml-3">
              <h3 className="text-sm font-medium text-yellow-800">Información importante</h3>
              <div className="mt-2 text-sm text-yellow-700">
                <ul className="list-disc list-inside space-y-1">
                  <li>Para usar la API, necesitas autenticarte usando NextAuth</li>
                  <li>Algunos endpoints requieren roles específicos (ADM1, CEO1, etc.)</li>
                  <li>Los endpoints están protegidos por rate limiting</li>
                  <li>Todas las acciones son auditadas automáticamente</li>
                </ul>
              </div>
            </div>
          </div>
        </div>

        <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 mb-6">
          <h3 className="text-lg font-medium text-blue-800 mb-2">Roles del sistema</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 text-sm">
            <div>
              <h4 className="font-medium text-blue-700">Usuarios</h4>
              <ul className="text-blue-600 mt-1">
                <li>• USST - Usuario Estándar</li>
                <li>• USPR - Usuario Pro</li>
                <li>• USPL - Usuario Plus</li>
              </ul>
            </div>
            <div>
              <h4 className="font-medium text-blue-700">Asesores</h4>
              <ul className="text-blue-600 mt-1">
                <li>• ASIN - Asesor Interno</li>
                <li>• ASEX - Asesor Externo</li>
              </ul>
            </div>
            <div>
              <h4 className="font-medium text-blue-700">Administradores</h4>
              <ul className="text-blue-600 mt-1">
                <li>• ADM1 - Admin General</li>
                <li>• ADM2 - Admin Comercial</li>
                <li>• CEO1 - Director General</li>
                <li>• CEO2 - Director Financiero</li>
                <li>• CEO3 - Director Comercial</li>
                <li>• CEOM - Gerente General</li>
              </ul>
            </div>
          </div>
        </div>

        {/* Quick Access Buttons */}
        <div className="mb-6 flex flex-wrap gap-4">
          <a
            href="/api-docs/email-test"
            className="inline-flex items-center px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
          >
            <svg className="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M3 8l7.89 4.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z"
              />
            </svg>
            Probar Sistema de Emails
          </a>
          <a
            href="/api/swagger.json"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center px-4 py-2 bg-gray-600 text-white rounded-lg hover:bg-gray-700 transition-colors"
          >
            <svg className="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14"
              />
            </svg>
            Descargar JSON
          </a>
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
