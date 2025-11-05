"use client";

import { useState } from "react";

export default function ApiExamplesPage() {
  const [selectedExample, setSelectedExample] = useState("auth");

  const examples = {
    auth: {
      title: "Autenticación",
      description: "Ejemplos de autenticación con NextAuth",
      examples: [
        {
          name: "Login",
          method: "POST",
          url: "/api/auth/signin",
          body: {
            email: "admin.general@amaxoft.com",
            password: "password123",
          },
          response: {
            success: true,
            user: {
              id: "user-id",
              email: "admin.general@amaxoft.com",
              role: "ADM1",
              customId: "ADM1-000001",
            },
          },
        },
      ],
    },
    users: {
      title: "Gestión de Usuarios",
      description: "Ejemplos de gestión de usuarios",
      examples: [
        {
          name: "Listar usuarios",
          method: "GET",
          url: "/api/users?page=1&limit=10&role=USST",
          response: {
            success: true,
            data: {
              users: [
                {
                  id: "user-id",
                  email: "juan.perez@email.com",
                  name: "Juan Pérez",
                  role: "USST",
                  customId: "USST-000001",
                  isActive: true,
                },
              ],
              total: 1,
              page: 1,
              limit: 10,
            },
          },
        },
        {
          name: "Crear usuario",
          method: "POST",
          url: "/api/users",
          body: {
            email: "nuevo.usuario@email.com",
            name: "Nuevo Usuario",
            role: "USST",
            userType: "NATURAL",
            phone: "+57 300 123 4567",
            address: "Calle 123 #45-67",
            city: "Bogotá",
            department: "Cundinamarca",
          },
          response: {
            success: true,
            data: {
              id: "new-user-id",
              email: "nuevo.usuario@email.com",
              customId: "USST-000002",
            },
          },
        },
      ],
    },
    quotations: {
      title: "Cotizaciones",
      description: "Ejemplos de gestión de cotizaciones",
      examples: [
        {
          name: "Crear cotización",
          method: "POST",
          url: "/api/quotations",
          body: {
            userId: "user-id",
            membershipId: "membership-id",
            contractPlanId: "plan-id",
            products: [
              {
                productId: "product-id",
                quantity: 1,
                unitPrice: 300000,
              },
            ],
            clientName: "Juan Pérez",
            clientEmail: "juan.perez@email.com",
            clientPhone: "+57 300 123 4567",
          },
          response: {
            success: true,
            data: {
              id: "quotation-id",
              consecutiveNumber: "COT-000001",
              finalTotal: 285000,
              status: "OPEN",
            },
          },
        },
        {
          name: "Autorizar cotización",
          method: "POST",
          url: "/api/quotations/{id}/authorize",
          response: {
            success: true,
            data: {
              status: "AUTHORIZED",
              authorizedAt: "2024-12-20T10:00:00Z",
            },
          },
        },
      ],
    },
    payments: {
      title: "Pagos",
      description: "Ejemplos de procesamiento de pagos",
      examples: [
        {
          name: "Crear intención de pago",
          method: "POST",
          url: "/api/payments",
          body: {
            orderId: "order-id",
            amount: 285000,
            currency: "COP",
            provider: "MERCADOPAGO",
            paymentMethod: "CREDIT_CARD",
            description: "Pago de cotización COT-000001",
            payerEmail: "juan.perez@email.com",
            payerIdentification: {
              type: "CC",
              number: "12345678",
            },
          },
          response: {
            success: true,
            data: {
              id: "payment-id",
              status: "PENDING",
              amount: 285000,
            },
          },
        },
        {
          name: "Procesar pago",
          method: "POST",
          url: "/api/payments/{id}/process",
          body: {
            paymentMethodId: "visa",
            payerData: {
              email: "juan.perez@email.com",
              identification: {
                type: "CC",
                number: "12345678",
              },
              first_name: "Juan",
              last_name: "Pérez",
            },
          },
          response: {
            success: true,
            data: {
              status: "COMPLETED",
              transactionId: "123456789",
            },
          },
        },
      ],
    },
  };

  const renderExample = (example: any) => (
    <div key={example.name} className="mb-6 p-4 border border-gray-200 rounded-lg">
      <h4 className="font-semibold text-lg mb-2">{example.name}</h4>

      <div className="mb-3">
        <span
          className={`inline-block px-2 py-1 rounded text-sm font-medium ${
            example.method === "GET"
              ? "bg-green-100 text-green-800"
              : example.method === "POST"
                ? "bg-blue-100 text-blue-800"
                : example.method === "PUT"
                  ? "bg-yellow-100 text-yellow-800"
                  : "bg-red-100 text-red-800"
          }`}
        >
          {example.method}
        </span>
        <code className="ml-2 text-sm bg-gray-100 px-2 py-1 rounded">{example.url}</code>
      </div>

      {example.body && (
        <div className="mb-3">
          <h5 className="font-medium text-sm text-gray-700 mb-1">Request Body:</h5>
          <pre className="bg-gray-50 p-3 rounded text-sm overflow-x-auto">
            {JSON.stringify(example.body, null, 2)}
          </pre>
        </div>
      )}

      <div>
        <h5 className="font-medium text-sm text-gray-700 mb-1">Response:</h5>
        <pre className="bg-green-50 p-3 rounded text-sm overflow-x-auto">
          {JSON.stringify(example.response, null, 2)}
        </pre>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="bg-blue-600 text-white p-4">
        <div className="max-w-7xl mx-auto">
          <h1 className="text-2xl font-bold">Ejemplos de API</h1>
          <p className="mt-2 opacity-90">Ejemplos prácticos de uso de la API REST de AMAXOFT</p>
        </div>
      </div>

      <div className="max-w-7xl mx-auto p-6">
        <div className="bg-white rounded-lg shadow-sm">
          <div className="border-b border-gray-200">
            <nav className="flex space-x-8 px-6">
              {Object.entries(examples).map(([key, example]) => (
                <button
                  key={key}
                  onClick={() => setSelectedExample(key)}
                  className={`py-4 px-1 border-b-2 font-medium text-sm ${
                    selectedExample === key
                      ? "border-blue-500 text-blue-600"
                      : "border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300"
                  }`}
                >
                  {example.title}
                </button>
              ))}
            </nav>
          </div>

          <div className="p-6">
            <div className="mb-6">
              <h2 className="text-xl font-semibold text-gray-900">
                {examples[selectedExample as keyof typeof examples].title}
              </h2>
              <p className="mt-2 text-gray-600">
                {examples[selectedExample as keyof typeof examples].description}
              </p>
            </div>

            <div className="space-y-6">
              {examples[selectedExample as keyof typeof examples].examples.map(renderExample)}
            </div>
          </div>
        </div>

        <div className="mt-8 bg-yellow-50 border border-yellow-200 rounded-lg p-4">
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
              <h3 className="text-sm font-medium text-yellow-800">Notas importantes</h3>
              <div className="mt-2 text-sm text-yellow-700">
                <ul className="list-disc list-inside space-y-1">
                  <li>Todos los endpoints requieren autenticación JWT</li>
                  <li>Reemplaza los IDs de ejemplo con IDs reales de tu base de datos</li>
                  <li>Algunos endpoints requieren roles específicos</li>
                  <li>Los pagos usan mocks de MercadoPago para desarrollo</li>
                  <li>Las facturas usan mocks de DIAN para desarrollo</li>
                </ul>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
