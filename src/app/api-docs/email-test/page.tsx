"use client";

import { useState } from "react";
import { motion } from "framer-motion";

export default function EmailTestPage() {
  const [testEmail, setTestEmail] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [result, setResult] = useState<any>(null);
  const [error, setError] = useState<string | null>(null);
  const [testType, setTestType] = useState<"single" | "all">("single");

  const handleTestEmail = async () => {
    if (!testEmail) {
      setError("Por favor ingresa un email válido");
      return;
    }

    setIsLoading(true);
    setError(null);
    setResult(null);

    try {
      const endpoint = testType === "all" ? "/api/test-all-emails" : "/api/test-email";
      const body =
        testType === "all" ? { email: testEmail, testTypes: ["all"] } : { email: testEmail };

      const response = await fetch(endpoint, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(body),
      });

      const data = await response.json();

      if (data.success) {
        setResult(data);
      } else {
        setError(data.error || "Error enviando email");
      }
    } catch (err) {
      setError("Error de conexión");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100">
      <div className="container mx-auto px-4 py-8">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-center mb-8"
        >
          <h1 className="text-4xl font-bold text-gray-900 mb-4">📧 Prueba de Sistema de Emails</h1>
          <p className="text-xl text-gray-600">
            Prueba la configuración de Resend y el envío de emails
          </p>
        </motion.div>

        {/* Test Form */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          className="max-w-2xl mx-auto"
        >
          <div className="bg-white rounded-xl shadow-lg p-8">
            <h2 className="text-2xl font-semibold text-gray-900 mb-6">Enviar Email de Prueba</h2>

            <div className="space-y-6">
              {/* Test Type Selection */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-3">
                  Tipo de prueba
                </label>
                <div className="grid grid-cols-2 gap-4">
                  <label
                    className={`relative flex cursor-pointer rounded-lg p-4 focus:outline-none ${
                      testType === "single"
                        ? "ring-2 ring-blue-500 bg-blue-50"
                        : "ring-1 ring-gray-300 bg-white"
                    }`}
                  >
                    <input
                      type="radio"
                      name="testType"
                      value="single"
                      checked={testType === "single"}
                      onChange={(e) => setTestType(e.target.value as "single" | "all")}
                      className="sr-only"
                    />
                    <div className="flex w-full items-center justify-between">
                      <div className="flex items-center">
                        <div className="text-sm">
                          <p className="font-medium text-gray-900">Email Simple</p>
                          <p className="text-gray-500">Solo email de prueba</p>
                        </div>
                      </div>
                    </div>
                  </label>

                  <label
                    className={`relative flex cursor-pointer rounded-lg p-4 focus:outline-none ${
                      testType === "all"
                        ? "ring-2 ring-blue-500 bg-blue-50"
                        : "ring-1 ring-gray-300 bg-white"
                    }`}
                  >
                    <input
                      type="radio"
                      name="testType"
                      value="all"
                      checked={testType === "all"}
                      onChange={(e) => setTestType(e.target.value as "single" | "all")}
                      className="sr-only"
                    />
                    <div className="flex w-full items-center justify-between">
                      <div className="flex items-center">
                        <div className="text-sm">
                          <p className="font-medium text-gray-900">Todos los Emails</p>
                          <p className="text-gray-500">
                            Confirmación, cotización, PIN, escalamiento
                          </p>
                        </div>
                      </div>
                    </div>
                  </label>
                </div>
              </div>

              {/* Email Input */}
              <div>
                <label htmlFor="email" className="block text-sm font-medium text-gray-700 mb-2">
                  Email de destino
                </label>
                <input
                  type="email"
                  id="email"
                  value={testEmail}
                  onChange={(e) => setTestEmail(e.target.value)}
                  placeholder="tu-email@ejemplo.com"
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  disabled={isLoading}
                />
              </div>

              {/* Submit Button */}
              <motion.button
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                onClick={handleTestEmail}
                disabled={isLoading || !testEmail}
                className="w-full bg-gradient-to-r from-blue-600 to-indigo-600 text-white py-3 px-6 rounded-lg font-semibold disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {isLoading ? (
                  <div className="flex items-center justify-center">
                    <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white mr-2"></div>
                    {testType === "all" ? "Enviando todos los emails..." : "Enviando..."}
                  </div>
                ) : testType === "all" ? (
                  "Enviar Todos los Emails de Prueba"
                ) : (
                  "Enviar Email de Prueba"
                )}
              </motion.button>
            </div>

            {/* Error Message */}
            {error && (
              <motion.div
                initial={{ opacity: 0, y: -10 }}
                animate={{ opacity: 1, y: 0 }}
                className="mt-4 p-4 bg-red-50 border border-red-200 rounded-lg"
              >
                <div className="flex">
                  <div className="flex-shrink-0">
                    <svg className="h-5 w-5 text-red-400" viewBox="0 0 20 20" fill="currentColor">
                      <path
                        fillRule="evenodd"
                        d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z"
                        clipRule="evenodd"
                      />
                    </svg>
                  </div>
                  <div className="ml-3">
                    <h3 className="text-sm font-medium text-red-800">Error</h3>
                    <div className="mt-2 text-sm text-red-700">{error}</div>
                  </div>
                </div>
              </motion.div>
            )}

            {/* Success Result */}
            {result && (
              <motion.div
                initial={{ opacity: 0, y: -10 }}
                animate={{ opacity: 1, y: 0 }}
                className="mt-4 p-4 bg-green-50 border border-green-200 rounded-lg"
              >
                <div className="flex">
                  <div className="flex-shrink-0">
                    <svg className="h-5 w-5 text-green-400" viewBox="0 0 20 20" fill="currentColor">
                      <path
                        fillRule="evenodd"
                        d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z"
                        clipRule="evenodd"
                      />
                    </svg>
                  </div>
                  <div className="ml-3">
                    <h3 className="text-sm font-medium text-green-800">
                      {testType === "all"
                        ? "¡Todos los emails enviados exitosamente!"
                        : "¡Email enviado exitosamente!"}
                    </h3>
                    <div className="mt-2 text-sm text-green-700">
                      <p>
                        <strong>Email:</strong> {result.data?.email}
                      </p>
                      <p>
                        <strong>Timestamp:</strong>{" "}
                        {new Date(result.data?.timestamp).toLocaleString()}
                      </p>

                      {/* Mostrar resultados de todos los emails */}
                      {testType === "all" && result.data?.results && (
                        <div className="mt-3">
                          <p className="font-medium mb-2">Resultados por tipo:</p>
                          <div className="grid grid-cols-2 gap-2">
                            {Object.entries(result.data.results).map(([type, success]) => (
                              <div key={type} className="flex items-center">
                                <span
                                  className={`w-2 h-2 rounded-full mr-2 ${
                                    success ? "bg-green-500" : "bg-red-500"
                                  }`}
                                ></span>
                                <span className="capitalize">
                                  {type}: {success ? "✅" : "❌"}
                                </span>
                              </div>
                            ))}
                          </div>
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              </motion.div>
            )}
          </div>
        </motion.div>

        {/* Information Cards */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.4 }}
          className="max-w-6xl mx-auto mt-12 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6"
        >
          {/* Email Types Card */}
          <div className="bg-white rounded-xl shadow-lg p-6">
            <div className="flex items-center mb-4">
              <div className="p-2 bg-blue-100 rounded-lg">
                <svg
                  className="h-6 w-6 text-blue-600"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M3 8l7.89 4.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z"
                  />
                </svg>
              </div>
              <h3 className="text-lg font-semibold text-gray-900 ml-3">Tipos de Email</h3>
            </div>
            <ul className="space-y-2 text-sm text-gray-600">
              <li>✅ Confirmación de cuenta</li>
              <li>✅ Notificación de cotización</li>
              <li>✅ PIN de autorización</li>
              <li>✅ Alertas de escalamiento</li>
            </ul>
          </div>

          {/* Configuration Card */}
          <div className="bg-white rounded-xl shadow-lg p-6">
            <div className="flex items-center mb-4">
              <div className="p-2 bg-green-100 rounded-lg">
                <svg
                  className="h-6 w-6 text-green-600"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z"
                  />
                </svg>
              </div>
              <h3 className="text-lg font-semibold text-gray-900 ml-3">Configuración</h3>
            </div>
            <ul className="space-y-2 text-sm text-gray-600">
              <li>✅ Resend configurado</li>
              <li>✅ API Key segura</li>
              <li>✅ Templates HTML</li>
              <li>✅ Variables de entorno</li>
            </ul>
          </div>

          {/* Testing Card */}
          <div className="bg-white rounded-xl shadow-lg p-6">
            <div className="flex items-center mb-4">
              <div className="p-2 bg-purple-100 rounded-lg">
                <svg
                  className="h-6 w-6 text-purple-600"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M9.663 17h4.673M12 3v1m6.364 1.636l-.707.707M21 12h-1M4 12H3m3.343-5.657l-.707-.707m2.828 9.9a5 5 0 117.072 0l-.548.547A3.374 3.374 0 0014 18.469V19a2 2 0 11-4 0v-.531c0-.895-.356-1.754-.988-2.386l-.548-.547z"
                  />
                </svg>
              </div>
              <h3 className="text-lg font-semibold text-gray-900 ml-3">Pruebas</h3>
            </div>
            <ul className="space-y-2 text-sm text-gray-600">
              <li>✅ Email de prueba</li>
              <li>✅ Registro de usuario</li>
              <li>✅ Creación de cotización</li>
              <li>✅ Sistema de PIN</li>
            </ul>
          </div>
        </motion.div>

        {/* API Documentation Link */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.6 }}
          className="max-w-2xl mx-auto mt-12"
        >
          <div className="bg-gradient-to-r from-blue-600 to-indigo-600 rounded-xl shadow-lg p-8 text-white text-center">
            <h3 className="text-2xl font-bold mb-4">📚 Documentación Completa</h3>
            <p className="text-blue-100 mb-6">
              Accede a la documentación completa de la API con Swagger UI
            </p>
            <a
              href="/api-docs"
              className="inline-block bg-white text-blue-600 px-6 py-3 rounded-lg font-semibold hover:bg-gray-100 transition-colors"
            >
              Ver Documentación API
            </a>
          </div>
        </motion.div>
      </div>
    </div>
  );
}
