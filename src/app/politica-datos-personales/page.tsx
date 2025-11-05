"use client";

import Link from "next/link";
import { Button } from "@/components/ui/button";
import { ArrowLeft, Mail, Phone, MapPin, Shield } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import Image from "next/image";

export default function PoliticaDatosPersonales() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-purple-50">
      {/* Header */}
      <header className="bg-white shadow-sm sticky top-0 z-10">
        <div className="container mx-auto px-4 py-4">
          <Link href="/register">
            <Button variant="ghost" className="gap-2">
              <ArrowLeft className="h-4 w-4" />
              Volver al registro
            </Button>
          </Link>
        </div>
      </header>

      {/* Content */}
      <main className="container mx-auto px-4 py-12 max-w-4xl">
        <div className="bg-white rounded-2xl shadow-xl p-8 md:p-12">
          {/* Logo y Título */}
          <div className="text-center mb-8">
            {/* Logo de Amaxoft */}
            <div className="inline-flex items-center justify-center mb-6">
              <Image
                src="/amasoftLogoRec.svg"
                alt="Amaxoft Logo"
                width={140}
                height={56}
                className="drop-shadow-lg w-32 h-12 md:w-36 md:h-14 lg:w-40 lg:h-16"
                style={{ height: "auto" }}
                priority
              />
            </div>

            <h1 className="text-4xl font-bold text-gray-900 mb-2">
              Política de Tratamiento de Datos Personales
            </h1>
            <p className="text-gray-600">Conforme a la Ley 1581 de 2012 de Colombia</p>
            <p className="text-sm text-gray-500 mt-2">
              Última actualización: {new Date().toLocaleDateString("es-CO")}
            </p>
          </div>

          <div className="space-y-8">
            {/* 1. RESPONSABLE */}
            <section>
              <h2 className="text-2xl font-bold text-gray-900 mb-4">
                1. Responsable del Tratamiento
              </h2>
              <Card>
                <CardContent className="pt-6">
                  <div className="space-y-3">
                    <div className="flex items-start gap-3">
                      <MapPin className="h-5 w-5 text-blue-600 mt-1" />
                      <div>
                        <p className="font-semibold">Razón Social</p>
                        <p className="text-gray-600">[NOMBRE COMPLETO DE LA EMPRESA]</p>
                      </div>
                    </div>
                    <div className="flex items-start gap-3">
                      <Mail className="h-5 w-5 text-blue-600 mt-1" />
                      <div>
                        <p className="font-semibold">Email para Datos Personales</p>
                        <a
                          href="mailto:datospersonales@amaxoft.com"
                          className="text-blue-600 hover:text-blue-700 underline"
                        >
                          datospersonales@amaxoft.com
                        </a>
                      </div>
                    </div>
                    <div className="flex items-start gap-3">
                      <Phone className="h-5 w-5 text-blue-600 mt-1" />
                      <div>
                        <p className="font-semibold">Teléfono</p>
                        <p className="text-gray-600">[TELÉFONO DE CONTACTO]</p>
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </section>

            {/* 2. FINALIDADES */}
            <section>
              <h2 className="text-2xl font-bold text-gray-900 mb-4">
                2. Finalidades del Tratamiento
              </h2>
              <p className="text-gray-700 mb-4">
                Los datos personales recolectados serán utilizados para:
              </p>
              <ul className="list-disc list-inside space-y-2 text-gray-700">
                <li>Gestión de registro y creación de cuenta de usuario</li>
                <li>Procesamiento y gestión de cotizaciones</li>
                <li>Generación de facturas electrónicas</li>
                <li>Gestión de pagos y cuentas por cobrar</li>
                <li>Comunicación sobre el estado de servicios</li>
                <li>Atención de consultas y reclamos</li>
                <li>Cumplimiento de obligaciones legales</li>
                <li>Envío de información comercial (con autorización expresa)</li>
              </ul>
            </section>

            {/* 3. DERECHOS DEL TITULAR */}
            <section>
              <h2 className="text-2xl font-bold text-gray-900 mb-4">
                3. Derechos del Titular (Derechos ARCO)
              </h2>
              <p className="text-gray-700 mb-4">
                Como titular de datos personales, tienes derecho a:
              </p>
              <div className="grid md:grid-cols-2 gap-4">
                <Card>
                  <CardContent className="pt-6">
                    <h3 className="font-semibold mb-2">Acceder</h3>
                    <p className="text-sm text-gray-600">
                      Conocer qué datos tuyos tenemos almacenados
                    </p>
                  </CardContent>
                </Card>
                <Card>
                  <CardContent className="pt-6">
                    <h3 className="font-semibold mb-2">Rectificar</h3>
                    <p className="text-sm text-gray-600">
                      Corregir información inexacta o incompleta
                    </p>
                  </CardContent>
                </Card>
                <Card>
                  <CardContent className="pt-6">
                    <h3 className="font-semibold mb-2">Actualizar</h3>
                    <p className="text-sm text-gray-600">Mantener tus datos al día</p>
                  </CardContent>
                </Card>
                <Card>
                  <CardContent className="pt-6">
                    <h3 className="font-semibold mb-2">Suprimir</h3>
                    <p className="text-sm text-gray-600">Solicitar la eliminación de tus datos</p>
                  </CardContent>
                </Card>
              </div>
            </section>

            {/* 4. PROCEDIMIENTO */}
            <section>
              <h2 className="text-2xl font-bold text-gray-900 mb-4">
                4. Cómo Ejercer tus Derechos
              </h2>
              <Card className="bg-blue-50 border-blue-200">
                <CardContent className="pt-6">
                  <p className="text-gray-700 mb-4">
                    Para ejercer cualquiera de tus derechos, contáctanos en:
                  </p>
                  <div className="space-y-3">
                    <div className="flex items-center gap-3">
                      <Mail className="h-5 w-5 text-blue-600" />
                      <a
                        href="mailto:datospersonales@amaxoft.com"
                        className="text-blue-600 hover:text-blue-700 underline font-medium"
                      >
                        datospersonales@amaxoft.com
                      </a>
                    </div>
                    <div className="flex items-center gap-3">
                      <Phone className="h-5 w-5 text-blue-600" />
                      <p className="text-gray-700">[TELÉFONO DE CONTACTO]</p>
                    </div>
                  </div>
                  <p className="text-sm text-gray-600 mt-4">
                    <strong>Plazo de respuesta:</strong> Máximo 15 días hábiles
                  </p>
                </CardContent>
              </Card>
            </section>

            {/* 5. MEDIDAS DE SEGURIDAD */}
            <section>
              <h2 className="text-2xl font-bold text-gray-900 mb-4">5. Medidas de Seguridad</h2>
              <p className="text-gray-700 mb-4">
                Implementamos medidas técnicas y administrativas para proteger tus datos:
              </p>
              <div className="grid md:grid-cols-2 gap-4">
                <div className="p-4 bg-gray-50 rounded-lg">
                  <h4 className="font-semibold text-gray-900 mb-2">🔒 Medidas Técnicas</h4>
                  <ul className="list-disc list-inside space-y-1 text-sm text-gray-700">
                    <li>Cifrado SSL/TLS</li>
                    <li>Cifrado de contraseñas</li>
                    <li>Servidores seguros</li>
                    <li>Copias de seguridad</li>
                  </ul>
                </div>
                <div className="p-4 bg-gray-50 rounded-lg">
                  <h4 className="font-semibold text-gray-900 mb-2">👥 Medidas Administrativas</h4>
                  <ul className="list-disc list-inside space-y-1 text-sm text-gray-700">
                    <li>Acceso basado en roles</li>
                    <li>Capacitación del personal</li>
                    <li>Acuerdos de confidencialidad</li>
                    <li>Auditorías periódicas</li>
                  </ul>
                </div>
              </div>
            </section>

            {/* 6. TRANSFERENCIA A TERCEROS */}
            <section>
              <h2 className="text-2xl font-bold text-gray-900 mb-4">
                6. Transferencia de Datos a Terceros
              </h2>
              <p className="text-gray-700 mb-4">Tus datos pueden ser compartidos con:</p>
              <div className="space-y-3">
                <div className="p-4 border-l-4 border-blue-600 bg-blue-50">
                  <h4 className="font-semibold text-gray-900 mb-1">Proveedores de Servicios</h4>
                  <p className="text-sm text-gray-700">
                    Vercel (hosting), Neon (base de datos). Todos cumplen con estándares de
                    seguridad.
                  </p>
                </div>
                <div className="p-4 border-l-4 border-yellow-600 bg-yellow-50">
                  <h4 className="font-semibold text-gray-900 mb-1">Entidades Gubernamentales</h4>
                  <p className="text-sm text-gray-700">
                    Cuando sea requerido por ley o autoridad competente.
                  </p>
                </div>
              </div>
            </section>

            {/* 7. CONTACTO */}
            <section>
              <h2 className="text-2xl font-bold text-gray-900 mb-4">7. Contacto</h2>
              <Card className="bg-gradient-to-br from-blue-50 to-purple-50">
                <CardContent className="pt-6">
                  <p className="text-gray-700 mb-4">Para cualquier consulta sobre esta política:</p>
                  <div className="space-y-3">
                    <div className="flex items-center gap-3">
                      <Mail className="h-5 w-5 text-blue-600" />
                      <a
                        href="mailto:datospersonales@amaxoft.com"
                        className="text-blue-600 hover:text-blue-700 underline font-medium"
                      >
                        datospersonales@amaxoft.com
                      </a>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </section>

            {/* 8. AUTORIDAD DE CONTROL */}
            <section>
              <h2 className="text-2xl font-bold text-gray-900 mb-4">8. Autoridad de Control</h2>
              <Card>
                <CardContent className="pt-6">
                  <p className="text-gray-700 mb-3">
                    Si consideras que tus derechos han sido vulnerados, puedes presentar una queja
                    ante:
                  </p>
                  <div className="p-4 bg-gray-50 rounded-lg">
                    <h4 className="font-semibold text-gray-900 mb-2">
                      Superintendencia de Industria y Comercio (SIC)
                    </h4>
                    <div className="space-y-2 text-sm text-gray-700">
                      <p>
                        <strong>Sitio web:</strong>{" "}
                        <a
                          href="https://www.sic.gov.co"
                          target="_blank"
                          rel="noopener noreferrer"
                          className="text-blue-600 hover:text-blue-700 underline"
                        >
                          www.sic.gov.co
                        </a>
                      </p>
                      <p>
                        <strong>Línea gratuita:</strong> 018000 910165
                      </p>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </section>

            {/* FIRMA */}
            <div className="mt-12 pt-8 border-t text-center">
              <p className="text-gray-600">
                Esta Política ha sido elaborada en cumplimiento de la Ley 1581 de 2012
              </p>
              <p className="text-sm text-gray-500 mt-4">
                Última actualización:{" "}
                {new Date().toLocaleDateString("es-CO", {
                  year: "numeric",
                  month: "long",
                  day: "numeric",
                })}
              </p>
              <p className="text-sm text-gray-500">Versión 1.0</p>
            </div>
          </div>
        </div>
      </main>

      {/* Footer */}
      <footer className="bg-gray-900 text-white py-8 mt-12">
        <div className="container mx-auto px-4 text-center">
          <p className="text-sm text-gray-400">
            © {new Date().getFullYear()} Amaxoft. Todos los derechos reservados.
          </p>
          <div className="flex gap-6 justify-center mt-4">
            <Link
              href="/politica-datos-personales"
              className="text-sm text-gray-400 hover:text-white transition"
            >
              Política de Datos
            </Link>
            <Link
              href="/terminos-condiciones"
              className="text-sm text-gray-400 hover:text-white transition"
            >
              Términos y Condiciones
            </Link>
          </div>
        </div>
      </footer>
    </div>
  );
}
