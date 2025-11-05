# Plantillas de Políticas Legales - Listas para Usar

## 📄 Política de Tratamiento de Datos Personales

### Archivo: `src/app/politica-datos-personales/page.tsx`

```tsx
"use client";

import Link from "next/link";
import { Button } from "@/components/ui/button";
import { ArrowLeft, Mail, Phone, MapPin, Shield } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

export default function PoliticaDatosPersonales() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-purple-50">
      {/* Header */}
      <header className="bg-white shadow-sm sticky top-0 z-10">
        <div className="container mx-auto px-4 py-4">
          <Link href="/auth/register">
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
          {/* Título */}
          <div className="text-center mb-8">
            <Shield className="h-16 w-16 mx-auto mb-4 text-blue-600" />
            <h1 className="text-4xl font-bold text-gray-900 mb-2">
              Política de Tratamiento de Datos Personales
            </h1>
            <p className="text-gray-600">Conforme a la Ley 1581 de 2012 de Colombia</p>
            <p className="text-sm text-gray-500 mt-2">
              Última actualización: {new Date().toLocaleDateString("es-CO")}
            </p>
          </div>

          <div className="prose prose-blue max-w-none">
            {/* 1. RESPONSABLE */}
            <section className="mb-8">
              <h2 className="text-2xl font-bold text-gray-900 mb-4 flex items-center gap-2">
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
                      <MapPin className="h-5 w-5 text-blue-600 mt-1" />
                      <div>
                        <p className="font-semibold">NIT</p>
                        <p className="text-gray-600">[NIT DE LA EMPRESA]</p>
                      </div>
                    </div>
                    <div className="flex items-start gap-3">
                      <MapPin className="h-5 w-5 text-blue-600 mt-1" />
                      <div>
                        <p className="font-semibold">Dirección</p>
                        <p className="text-gray-600">[DIRECCIÓN COMPLETA]</p>
                      </div>
                    </div>
                    <div className="flex items-start gap-3">
                      <Phone className="h-5 w-5 text-blue-600 mt-1" />
                      <div>
                        <p className="font-semibold">Teléfono</p>
                        <p className="text-gray-600">[TELÉFONO DE CONTACTO]</p>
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
                  </div>
                </CardContent>
              </Card>
            </section>

            {/* 2. FINALIDADES */}
            <section className="mb-8">
              <h2 className="text-2xl font-bold text-gray-900 mb-4">
                2. Finalidades del Tratamiento
              </h2>
              <p className="text-gray-700 mb-4">
                Los datos personales recolectados serán utilizados para las siguientes finalidades:
              </p>
              <ul className="list-disc list-inside space-y-2 text-gray-700">
                <li>Gestión de registro y creación de cuenta de usuario en la plataforma</li>
                <li>Identificación y autenticación de usuarios</li>
                <li>Procesamiento y gestión de cotizaciones de productos y servicios</li>
                <li>Generación de facturas electrónicas y documentos tributarios</li>
                <li>Gestión de pagos, cobros y cuentas por cobrar</li>
                <li>Comunicación sobre el estado de pedidos, cotizaciones y servicios</li>
                <li>Atención de consultas, peticiones, quejas y reclamos (PQRS)</li>
                <li>Mejora de la experiencia del usuario en la plataforma</li>
                <li>Cumplimiento de obligaciones legales, contables y tributarias</li>
                <li>
                  Envío de información comercial, promociones y novedades (solo con autorización
                  expresa)
                </li>
                <li>Análisis estadísticos y de comportamiento (datos anonimizados)</li>
                <li>Prevención de fraude y garantía de seguridad</li>
              </ul>
            </section>

            {/* 3. DATOS RECOLECTADOS */}
            <section className="mb-8">
              <h2 className="text-2xl font-bold text-gray-900 mb-4">
                3. Datos Personales Recolectados
              </h2>

              <h3 className="text-xl font-semibold text-gray-800 mb-3">Para Personas Naturales:</h3>
              <ul className="list-disc list-inside space-y-1 text-gray-700 mb-4">
                <li>Nombre completo</li>
                <li>Tipo y número de documento de identidad</li>
                <li>Correo electrónico</li>
                <li>Número de teléfono</li>
                <li>Dirección de residencia, ciudad y departamento</li>
                <li>Régimen tributario</li>
                <li>Número de RUT (opcional)</li>
                <li>Contraseña cifrada para acceso a la plataforma</li>
              </ul>

              <h3 className="text-xl font-semibold text-gray-800 mb-3">Para Personas Jurídicas:</h3>
              <ul className="list-disc list-inside space-y-1 text-gray-700">
                <li>Razón social de la empresa</li>
                <li>Número de Identificación Tributaria (NIT)</li>
                <li>Régimen tributario de la empresa</li>
                <li>Nombre completo del representante legal</li>
                <li>Cédula del representante legal</li>
                <li>Correo electrónico corporativo</li>
                <li>Teléfono corporativo</li>
                <li>Dirección comercial, ciudad y departamento</li>
                <li>Contraseña cifrada para acceso a la plataforma</li>
              </ul>
            </section>

            {/* 4. DERECHOS DEL TITULAR */}
            <section className="mb-8">
              <h2 className="text-2xl font-bold text-gray-900 mb-4">
                4. Derechos del Titular (Derechos ARCO)
              </h2>
              <p className="text-gray-700 mb-4">
                Como titular de datos personales, de conformidad con la Ley 1581 de 2012, tienes
                derecho a:
              </p>
              <div className="grid md:grid-cols-2 gap-4">
                <Card>
                  <CardHeader>
                    <CardTitle className="text-lg">Acceder</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <p className="text-sm text-gray-600">
                      Conocer qué datos tuyos tenemos almacenados y para qué los estamos usando
                    </p>
                  </CardContent>
                </Card>
                <Card>
                  <CardHeader>
                    <CardTitle className="text-lg">Rectificar</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <p className="text-sm text-gray-600">
                      Corregir información inexacta, incompleta o que no corresponda a la realidad
                    </p>
                  </CardContent>
                </Card>
                <Card>
                  <CardHeader>
                    <CardTitle className="text-lg">Actualizar</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <p className="text-sm text-gray-600">
                      Mantener tus datos personales al día y completos
                    </p>
                  </CardContent>
                </Card>
                <Card>
                  <CardHeader>
                    <CardTitle className="text-lg">Suprimir</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <p className="text-sm text-gray-600">
                      Solicitar la eliminación de tus datos cuando no sean necesarios para las
                      finalidades
                    </p>
                  </CardContent>
                </Card>
                <Card>
                  <CardHeader>
                    <CardTitle className="text-lg">Revocar</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <p className="text-sm text-gray-600">
                      Retirar tu autorización para el tratamiento de tus datos personales
                    </p>
                  </CardContent>
                </Card>
                <Card>
                  <CardHeader>
                    <CardTitle className="text-lg">Consultar</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <p className="text-sm text-gray-600">
                      Revisar el tratamiento que se ha dado a tus datos personales
                    </p>
                  </CardContent>
                </Card>
              </div>
            </section>

            {/* 5. PROCEDIMIENTO */}
            <section className="mb-8">
              <h2 className="text-2xl font-bold text-gray-900 mb-4">
                5. Procedimiento para Ejercer tus Derechos
              </h2>
              <Card className="bg-blue-50 border-blue-200">
                <CardContent className="pt-6">
                  <p className="text-gray-700 mb-4">
                    Para ejercer cualquiera de tus derechos, puedes contactarnos a través de:
                  </p>
                  <div className="space-y-3">
                    <div className="flex items-center gap-3">
                      <Mail className="h-5 w-5 text-blue-600" />
                      <div>
                        <p className="font-semibold text-gray-900">Email:</p>
                        <a
                          href="mailto:datospersonales@amaxoft.com"
                          className="text-blue-600 hover:text-blue-700 underline"
                        >
                          datospersonales@amaxoft.com
                        </a>
                      </div>
                    </div>
                    <div className="flex items-center gap-3">
                      <Phone className="h-5 w-5 text-blue-600" />
                      <div>
                        <p className="font-semibold text-gray-900">Teléfono:</p>
                        <p className="text-gray-700">[TELÉFONO DE CONTACTO]</p>
                      </div>
                    </div>
                    <div className="flex items-center gap-3">
                      <MapPin className="h-5 w-5 text-blue-600" />
                      <div>
                        <p className="font-semibold text-gray-900">Dirección física:</p>
                        <p className="text-gray-700">[DIRECCIÓN PARA CORRESPONDENCIA]</p>
                      </div>
                    </div>
                  </div>

                  <div className="mt-6 p-4 bg-white rounded-lg">
                    <p className="font-semibold text-gray-900 mb-2">Tu solicitud debe incluir:</p>
                    <ul className="list-disc list-inside space-y-1 text-sm text-gray-700">
                      <li>Nombre completo del titular</li>
                      <li>Número de documento de identidad</li>
                      <li>Descripción clara del derecho que deseas ejercer</li>
                      <li>Dirección física o electrónica para recibir respuesta</li>
                      <li>Documentos que soporten la solicitud (si aplica)</li>
                    </ul>
                    <p className="text-sm text-gray-600 mt-3">
                      <strong>Plazo de respuesta:</strong> Máximo 15 días hábiles contados desde la
                      recepción de la solicitud.
                    </p>
                  </div>
                </CardContent>
              </Card>
            </section>

            {/* 6. MEDIDAS DE SEGURIDAD */}
            <section className="mb-8">
              <h2 className="text-2xl font-bold text-gray-900 mb-4">6. Medidas de Seguridad</h2>
              <p className="text-gray-700 mb-4">
                Implementamos las siguientes medidas técnicas, humanas y administrativas para
                proteger tus datos personales contra pérdida, uso indebido, acceso no autorizado o
                divulgación:
              </p>
              <div className="grid md:grid-cols-2 gap-4">
                <div className="p-4 bg-gray-50 rounded-lg">
                  <h4 className="font-semibold text-gray-900 mb-2">🔒 Medidas Técnicas</h4>
                  <ul className="list-disc list-inside space-y-1 text-sm text-gray-700">
                    <li>Cifrado SSL/TLS en transmisión de datos</li>
                    <li>Cifrado de contraseñas con bcrypt</li>
                    <li>Almacenamiento en servidores seguros</li>
                    <li>Firewalls y sistemas de detección de intrusos</li>
                    <li>Copias de seguridad automáticas y periódicas</li>
                    <li>Certificados de seguridad actualizados</li>
                  </ul>
                </div>
                <div className="p-4 bg-gray-50 rounded-lg">
                  <h4 className="font-semibold text-gray-900 mb-2">👥 Medidas Humanas</h4>
                  <ul className="list-disc list-inside space-y-1 text-sm text-gray-700">
                    <li>Políticas de acceso basadas en roles</li>
                    <li>Capacitación del personal en protección de datos</li>
                    <li>Acuerdos de confidencialidad con empleados</li>
                    <li>Procedimientos de respuesta a incidentes</li>
                    <li>Auditorías periódicas de seguridad</li>
                    <li>Responsable designado de protección de datos</li>
                  </ul>
                </div>
              </div>
            </section>

            {/* 7. TRANSFERENCIA A TERCEROS */}
            <section className="mb-8">
              <h2 className="text-2xl font-bold text-gray-900 mb-4">
                7. Transferencia de Datos a Terceros
              </h2>
              <p className="text-gray-700 mb-4">
                Tus datos personales pueden ser compartidos con terceros únicamente en los
                siguientes casos:
              </p>
              <div className="space-y-3">
                <div className="p-4 border-l-4 border-blue-600 bg-blue-50">
                  <h4 className="font-semibold text-gray-900 mb-1">
                    Proveedores de Servicios Tecnológicos
                  </h4>
                  <p className="text-sm text-gray-700">
                    Vercel (hosting), Neon (base de datos), servicios de email. Todos cumplen con
                    estándares internacionales de seguridad.
                  </p>
                </div>
                <div className="p-4 border-l-4 border-green-600 bg-green-50">
                  <h4 className="font-semibold text-gray-900 mb-1">Pasarelas de Pago</h4>
                  <p className="text-sm text-gray-700">
                    Para procesar transacciones financieras de forma segura (cuando aplique).
                  </p>
                </div>
                <div className="p-4 border-l-4 border-yellow-600 bg-yellow-50">
                  <h4 className="font-semibold text-gray-900 mb-1">Entidades Gubernamentales</h4>
                  <p className="text-sm text-gray-700">
                    Cuando sea requerido por ley, orden judicial o autoridad competente (DIAN,
                    Superintendencias, etc.).
                  </p>
                </div>
              </div>
              <p className="text-sm text-gray-600 mt-4">
                ⚠️ Todos los terceros están obligados contractualmente a cumplir con la Ley 1581 de
                2012 y a mantener la confidencialidad de la información.
              </p>
            </section>

            {/* 8. TIEMPO DE CONSERVACIÓN */}
            <section className="mb-8">
              <h2 className="text-2xl font-bold text-gray-900 mb-4">
                8. Tiempo de Conservación de Datos
              </h2>
              <p className="text-gray-700 mb-4">
                Mantendremos tus datos personales durante el tiempo necesario para:
              </p>
              <ul className="list-disc list-inside space-y-2 text-gray-700">
                <li>Mientras tu cuenta de usuario esté activa en la plataforma</li>
                <li>
                  Mientras sea necesario para cumplir las finalidades para las cuales fueron
                  recolectados
                </li>
                <li>
                  Durante el tiempo que existan obligaciones legales de conservación (mínimo 5 años
                  para fines contables y tributarios)
                </li>
                <li>Para atender posibles reclamaciones o procesos judiciales</li>
              </ul>
              <p className="text-sm text-gray-600 mt-4">
                Una vez cumplidos estos plazos y finalidades, procederemos a la eliminación segura
                de tus datos personales.
              </p>
            </section>

            {/* 9. COOKIES Y TECNOLOGÍAS */}
            <section className="mb-8">
              <h2 className="text-2xl font-bold text-gray-900 mb-4">
                9. Cookies y Tecnologías de Seguimiento
              </h2>
              <p className="text-gray-700 mb-3">Utilizamos cookies y tecnologías similares para:</p>
              <ul className="list-disc list-inside space-y-1 text-gray-700 mb-3">
                <li>Mantener tu sesión activa</li>
                <li>Recordar tus preferencias</li>
                <li>Mejorar la experiencia de usuario</li>
                <li>Analizar el uso de la plataforma (datos anonimizados)</li>
              </ul>
              <p className="text-sm text-gray-600">
                Puedes configurar tu navegador para rechazar cookies, pero esto puede afectar la
                funcionalidad de la plataforma.
              </p>
            </section>

            {/* 10. CAMBIOS A ESTA POLÍTICA */}
            <section className="mb-8">
              <h2 className="text-2xl font-bold text-gray-900 mb-4">10. Cambios a esta Política</h2>
              <p className="text-gray-700 mb-3">
                Nos reservamos el derecho de actualizar esta Política de Tratamiento de Datos
                Personales en cualquier momento. Te notificaremos sobre cambios significativos a
                través de:
              </p>
              <ul className="list-disc list-inside space-y-1 text-gray-700 mb-3">
                <li>Correo electrónico a la dirección registrada</li>
                <li>Notificación destacada en la plataforma</li>
                <li>Publicación en nuestro sitio web con fecha de actualización</li>
              </ul>
              <p className="text-sm text-gray-600">
                Te recomendamos revisar periódicamente esta política para mantenerte informado sobre
                cómo protegemos tu información.
              </p>
            </section>

            {/* 11. MENORES DE EDAD */}
            <section className="mb-8">
              <h2 className="text-2xl font-bold text-gray-900 mb-4">
                11. Tratamiento de Datos de Menores de Edad
              </h2>
              <div className="p-4 bg-yellow-50 border-l-4 border-yellow-500">
                <p className="text-gray-700">
                  ⚠️ Nuestra plataforma está dirigida a personas mayores de 18 años. Si eres menor
                  de edad, necesitas la autorización y supervisión de tus padres o representante
                  legal para registrarte y usar nuestros servicios. El tratamiento de datos de
                  menores se realizará respetando su interés superior y derechos fundamentales
                  conforme a la Ley 1581 de 2012.
                </p>
              </div>
            </section>

            {/* 12. CONTACTO */}
            <section className="mb-8">
              <h2 className="text-2xl font-bold text-gray-900 mb-4">12. Contacto</h2>
              <Card className="bg-gradient-to-br from-blue-50 to-purple-50">
                <CardContent className="pt-6">
                  <p className="text-gray-700 mb-4">
                    Para cualquier consulta, duda o comentario sobre esta Política de Tratamiento de
                    Datos Personales:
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
                      <span className="text-gray-700">[TELÉFONO DE CONTACTO]</span>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </section>

            {/* 13. AUTORIDAD DE CONTROL */}
            <section className="mb-8">
              <h2 className="text-2xl font-bold text-gray-900 mb-4">13. Autoridad de Control</h2>
              <Card>
                <CardContent className="pt-6">
                  <p className="text-gray-700 mb-3">
                    Si no estás satisfecho con nuestra respuesta a tu solicitud o consideras que tus
                    derechos han sido vulnerados, puedes presentar una queja ante la autoridad de
                    protección de datos en Colombia:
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
                      <p>
                        <strong>Dirección:</strong> Carrera 13 No. 27 - 00, Bogotá D.C., Colombia
                      </p>
                      <p>
                        <strong>Email:</strong> contactenos@sic.gov.co
                      </p>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </section>

            {/* FIRMA */}
            <div className="mt-12 pt-8 border-t text-center">
              <p className="text-gray-600">
                Esta Política de Tratamiento de Datos Personales ha sido elaborada en cumplimiento
                de la Ley 1581 de 2012 y sus decretos reglamentarios.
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
```

---

## 📄 Términos y Condiciones

### Archivo: `src/app/terminos-condiciones/page.tsx`

```tsx
"use client";

import Link from "next/link";
import { Button } from "@/components/ui/button";
import { ArrowLeft, FileText, Shield, AlertTriangle } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Alert, AlertDescription } from "@/components/ui/alert";

export default function TerminosCondiciones() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-purple-50">
      {/* Header */}
      <header className="bg-white shadow-sm sticky top-0 z-10">
        <div className="container mx-auto px-4 py-4">
          <Link href="/auth/register">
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
          {/* Título */}
          <div className="text-center mb-8">
            <FileText className="h-16 w-16 mx-auto mb-4 text-blue-600" />
            <h1 className="text-4xl font-bold text-gray-900 mb-2">Términos y Condiciones de Uso</h1>
            <p className="text-gray-600">Plataforma Amaxoft</p>
            <p className="text-sm text-gray-500 mt-2">
              Última actualización: {new Date().toLocaleDateString("es-CO")}
            </p>
          </div>

          <Alert className="mb-8">
            <Shield className="h-4 w-4" />
            <AlertDescription>
              Al registrarte y usar nuestra plataforma, aceptas estos Términos y Condiciones en su
              totalidad. Si no estás de acuerdo, por favor no uses nuestros servicios.
            </AlertDescription>
          </Alert>

          <div className="prose prose-blue max-w-none">
            {/* 1. ACEPTACIÓN */}
            <section className="mb-8">
              <h2 className="text-2xl font-bold text-gray-900 mb-4">
                1. Aceptación de los Términos
              </h2>
              <p className="text-gray-700">
                Estos Términos y Condiciones ("Términos") constituyen un acuerdo legal vinculante
                entre tú (el "Usuario") y [NOMBRE DE LA EMPRESA] ("Amaxoft", "nosotros", "nuestro").
                Al acceder o usar la plataforma Amaxoft, aceptas estar sujeto a estos Términos.
              </p>
              <p className="text-gray-700 mt-3">
                Si no aceptas estos términos, no podrás usar nuestros servicios.
              </p>
            </section>

            {/* 2. DESCRIPCIÓN DEL SERVICIO */}
            <section className="mb-8">
              <h2 className="text-2xl font-bold text-gray-900 mb-4">2. Descripción del Servicio</h2>
              <p className="text-gray-700 mb-3">
                Amaxoft es una plataforma digital que ofrece los siguientes servicios:
              </p>
              <ul className="list-disc list-inside space-y-2 text-gray-700">
                <li>Sistema de cotización de productos y servicios</li>
                <li>Gestión de membresías (Estándar, Pro, Plus)</li>
                <li>Procesamiento y seguimiento de pedidos</li>
                <li>Sistema de pagos y cuentas por cobrar</li>
                <li>Generación de facturas electrónicas</li>
                <li>Panel de control para usuarios</li>
                <li>Asesoría especializada según el tipo de membresía</li>
              </ul>
              <p className="text-sm text-gray-600 mt-3">
                Nos reservamos el derecho de modificar, suspender o discontinuar cualquier aspecto
                del servicio en cualquier momento, con previo aviso cuando sea posible.
              </p>
            </section>

            {/* 3. REGISTRO Y CUENTA */}
            <section className="mb-8">
              <h2 className="text-2xl font-bold text-gray-900 mb-4">
                3. Registro y Cuenta de Usuario
              </h2>

              <h3 className="text-xl font-semibold text-gray-800 mb-3">3.1. Requisitos</h3>
              <p className="text-gray-700 mb-3">Para usar la plataforma debes:</p>
              <ul className="list-disc list-inside space-y-1 text-gray-700 mb-4">
                <li>Ser mayor de 18 años o contar con autorización de representante legal</li>
                <li>Proporcionar información veraz, completa y actualizada</li>
                <li>Completar el proceso de registro</li>
                <li>Aceptar nuestra Política de Tratamiento de Datos Personales</li>
              </ul>

              <h3 className="text-xl font-semibold text-gray-800 mb-3">3.2. Responsabilidades</h3>
              <p className="text-gray-700 mb-2">Como usuario, eres responsable de:</p>
              <ul className="list-disc list-inside space-y-1 text-gray-700 mb-4">
                <li>Mantener la confidencialidad de tu contraseña</li>
                <li>Todas las actividades que ocurran bajo tu cuenta</li>
                <li>Notificarnos inmediatamente de cualquier uso no autorizado</li>
                <li>Mantener actualizada tu información de contacto</li>
              </ul>

              <h3 className="text-xl font-semibold text-gray-800 mb-3">
                3.3. Suspensión de Cuenta
              </h3>
              <p className="text-gray-700">
                Nos reservamos el derecho de suspender o cancelar tu cuenta si:
              </p>
              <ul className="list-disc list-inside space-y-1 text-gray-700">
                <li>Violas estos Términos y Condiciones</li>
                <li>Proporcionas información falsa o engañosa</li>
                <li>Realizas actividades fraudulentas o ilegales</li>
                <li>No has usado tu cuenta por más de 12 meses consecutivos</li>
              </ul>
            </section>

            {/* 4. USO ACEPTABLE */}
            <section className="mb-8">
              <h2 className="text-2xl font-bold text-gray-900 mb-4">
                4. Uso Aceptable de la Plataforma
              </h2>

              <h3 className="text-xl font-semibold text-gray-800 mb-3">4.1. Usos Permitidos</h3>
              <p className="text-gray-700 mb-3">Puedes usar la plataforma únicamente para:</p>
              <ul className="list-disc list-inside space-y-1 text-gray-700 mb-4">
                <li>Solicitar cotizaciones de productos y servicios</li>
                <li>Gestionar tus pedidos y pagos</li>
                <li>Acceder a tu información personal</li>
                <li>Comunicarte con nuestro equipo de soporte</li>
                <li>Otras actividades legítimas relacionadas con nuestros servicios</li>
              </ul>

              <h3 className="text-xl font-semibold text-gray-800 mb-3">4.2. Usos Prohibidos</h3>
              <Alert variant="destructive" className="mb-4">
                <AlertTriangle className="h-4 w-4" />
                <AlertDescription>
                  <strong>Está estrictamente prohibido:</strong>
                </AlertDescription>
              </Alert>
              <ul className="list-disc list-inside space-y-1 text-gray-700">
                <li>Violar leyes locales, nacionales o internacionales</li>
                <li>Infringir derechos de propiedad intelectual de terceros</li>
                <li>Intentar acceder a áreas no autorizadas de la plataforma</li>
                <li>Realizar ingeniería inversa del software</li>
                <li>Distribuir malware, virus o código dañino</li>
                <li>Realizar ataques de denegación de servicio (DDoS)</li>
                <li>Usar bots, scrapers o herramientas automatizadas no autorizadas</li>
                <li>Suplantar la identidad de otra persona</li>
                <li>Realizar spam o envío masivo de mensajes no solicitados</li>
                <li>Comercializar o revender nuestros servicios sin autorización</li>
              </ul>
            </section>

            {/* 5. MEMBRESÍAS Y PAGOS */}
            <section className="mb-8">
              <h2 className="text-2xl font-bold text-gray-900 mb-4">
                5. Membresías, Precios y Pagos
              </h2>

              <h3 className="text-xl font-semibold text-gray-800 mb-3">5.1. Tipos de Membresía</h3>
              <div className="grid md:grid-cols-3 gap-4 mb-4">
                <Card>
                  <CardHeader>
                    <CardTitle className="text-lg">Estándar (USST)</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <p className="text-sm text-gray-600">
                      Acceso básico a cotizaciones y servicios estándar
                    </p>
                  </CardContent>
                </Card>
                <Card>
                  <CardHeader>
                    <CardTitle className="text-lg">Pro (USPR)</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <p className="text-sm text-gray-600">
                      Incluye servicios avanzados y asesoría especializada
                    </p>
                  </CardContent>
                </Card>
                <Card>
                  <CardHeader>
                    <CardTitle className="text-lg">Plus (USPL)</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <p className="text-sm text-gray-600">
                      Servicio premium con todas las funcionalidades
                    </p>
                  </CardContent>
                </Card>
              </div>

              <h3 className="text-xl font-semibold text-gray-800 mb-3">5.2. Precios</h3>
              <p className="text-gray-700 mb-3">
                Los precios están sujetos a cambio con previo aviso. Los precios vigentes se
                muestran claramente en la plataforma al momento de realizar una cotización o compra.
              </p>

              <h3 className="text-xl font-semibold text-gray-800 mb-3">5.3. Métodos de Pago</h3>
              <p className="text-gray-700 mb-2">Aceptamos los siguientes métodos de pago:</p>
              <ul className="list-disc list-inside space-y-1 text-gray-700 mb-3">
                <li>Transferencias bancarias</li>
                <li>Tarjetas de crédito/débito (cuando esté disponible)</li>
                <li>Otros métodos que se comuniquen en la plataforma</li>
              </ul>

              <h3 className="text-xl font-semibold text-gray-800 mb-3">5.4. Facturación</h3>
              <p className="text-gray-700">
                Todas las transacciones generarán una factura electrónica conforme a la normativa
                colombiana. Las facturas se enviarán al correo electrónico registrado.
              </p>
            </section>

            {/* 6. PROPIEDAD INTELECTUAL */}
            <section className="mb-8">
              <h2 className="text-2xl font-bold text-gray-900 mb-4">6. Propiedad Intelectual</h2>
              <p className="text-gray-700 mb-3">
                Todos los contenidos de la plataforma Amaxoft, incluyendo pero no limitado a:
              </p>
              <ul className="list-disc list-inside space-y-1 text-gray-700 mb-3">
                <li>Textos, gráficos, logos, imágenes y videos</li>
                <li>Código fuente y software</li>
                <li>Diseños, interfaces y elementos visuales</li>
                <li>Marcas comerciales y nombres comerciales</li>
                <li>Contenido generado por nosotros</li>
              </ul>
              <p className="text-gray-700">
                Son propiedad exclusiva de Amaxoft o de sus licenciantes y están protegidos por las
                leyes de propiedad intelectual de Colombia y tratados internacionales.
              </p>
              <p className="text-gray-700 mt-3">
                No puedes copiar, modificar, distribuir, vender o crear obras derivadas sin nuestro
                consentimiento expreso por escrito.
              </p>
            </section>

            {/* 7. LIMITACIÓN DE RESPONSABILIDAD */}
            <section className="mb-8">
              <h2 className="text-2xl font-bold text-gray-900 mb-4">
                7. Limitación de Responsabilidad
              </h2>

              <h3 className="text-xl font-semibold text-gray-800 mb-3">7.1. Servicio "Tal Cual"</h3>
              <p className="text-gray-700 mb-4">
                La plataforma se proporciona "tal cual" y "según disponibilidad", sin garantías de
                ningún tipo, expresas o implícitas.
              </p>

              <h3 className="text-xl font-semibold text-gray-800 mb-3">
                7.2. Exclusión de Responsabilidad
              </h3>
              <p className="text-gray-700 mb-2">Amaxoft NO se hace responsable por:</p>
              <ul className="list-disc list-inside space-y-1 text-gray-700 mb-4">
                <li>Interrupciones del servicio por mantenimiento programado o no programado</li>
                <li>Pérdidas derivadas del uso inadecuado de la plataforma</li>
                <li>Daños indirectos, incidentales o consecuentes</li>
                <li>Pérdida de datos, beneficios o oportunidades de negocio</li>
                <li>Errores o inexactitudes en el contenido</li>
                <li>Acciones de terceros o enlaces externos</li>
                <li>Fallos técnicos, cortes de energía o problemas de conectividad</li>
              </ul>

              <h3 className="text-xl font-semibold text-gray-800 mb-3">7.3. Limitación de Daños</h3>
              <p className="text-gray-700">
                En la máxima medida permitida por la ley, nuestra responsabilidad total no excederá
                el monto pagado por ti en los últimos 12 meses por el uso de nuestros servicios.
              </p>
            </section>

            {/* 8. INDEMNIZACIÓN */}
            <section className="mb-8">
              <h2 className="text-2xl font-bold text-gray-900 mb-4">8. Indemnización</h2>
              <p className="text-gray-700">
                Aceptas indemnizar y eximir de responsabilidad a Amaxoft, sus directores, empleados
                y representantes, de cualquier reclamo, demanda, pérdida, daño o gasto (incluyendo
                honorarios de abogados) que surja de:
              </p>
              <ul className="list-disc list-inside space-y-1 text-gray-700">
                <li>Tu uso de la plataforma</li>
                <li>Tu violación de estos Términos</li>
                <li>Tu violación de derechos de terceros</li>
                <li>Información falsa o engañosa que proporciones</li>
              </ul>
            </section>

            {/* 9. PRIVACIDAD Y DATOS PERSONALES */}
            <section className="mb-8">
              <h2 className="text-2xl font-bold text-gray-900 mb-4">
                9. Privacidad y Protección de Datos Personales
              </h2>
              <p className="text-gray-700 mb-3">
                El tratamiento de tus datos personales se rige por nuestra{" "}
                <Link
                  href="/politica-datos-personales"
                  className="text-blue-600 hover:text-blue-700 underline font-medium"
                >
                  Política de Tratamiento de Datos Personales
                </Link>
                , la cual forma parte integral de estos Términos.
              </p>
              <p className="text-gray-700">
                Al usar la plataforma, aceptas el tratamiento de tus datos conforme a dicha política
                y a la Ley 1581 de 2012 de Colombia.
              </p>
            </section>

            {/* 10. MODIFICACIONES */}
            <section className="mb-8">
              <h2 className="text-2xl font-bold text-gray-900 mb-4">
                10. Modificaciones a los Términos
              </h2>
              <p className="text-gray-700 mb-3">
                Nos reservamos el derecho de modificar estos Términos y Condiciones en cualquier
                momento. Las modificaciones entrarán en vigor inmediatamente después de su
                publicación en la plataforma.
              </p>
              <p className="text-gray-700 mb-3">
                Te notificaremos sobre cambios significativos a través de:
              </p>
              <ul className="list-disc list-inside space-y-1 text-gray-700 mb-3">
                <li>Correo electrónico</li>
                <li>Notificación en la plataforma</li>
                <li>Banner informativo</li>
              </ul>
              <p className="text-gray-700">
                Tu uso continuado de la plataforma después de las modificaciones constituye tu
                aceptación de los nuevos términos.
              </p>
            </section>

            {/* 11. RESOLUCIÓN DE DISPUTAS */}
            <section className="mb-8">
              <h2 className="text-2xl font-bold text-gray-900 mb-4">11. Resolución de Disputas</h2>

              <h3 className="text-xl font-semibold text-gray-800 mb-3">11.1. Ley Aplicable</h3>
              <p className="text-gray-700 mb-4">
                Estos Términos se rigen e interpretan conforme a las leyes de la República de
                Colombia.
              </p>

              <h3 className="text-xl font-semibold text-gray-800 mb-3">11.2. Jurisdicción</h3>
              <p className="text-gray-700 mb-4">
                Cualquier controversia que surja en relación con estos Términos será sometida a la
                jurisdicción de los tribunales competentes de [CIUDAD], Colombia.
              </p>

              <h3 className="text-xl font-semibold text-gray-800 mb-3">
                11.3. Resolución Amistosa
              </h3>
              <p className="text-gray-700">
                Antes de iniciar cualquier acción legal, las partes se comprometen a intentar
                resolver la controversia de manera amistosa mediante negociación directa.
              </p>
            </section>

            {/* 12. DISPOSICIONES GENERALES */}
            <section className="mb-8">
              <h2 className="text-2xl font-bold text-gray-900 mb-4">12. Disposiciones Generales</h2>

              <h3 className="text-xl font-semibold text-gray-800 mb-3">12.1. Acuerdo Completo</h3>
              <p className="text-gray-700 mb-4">
                Estos Términos constituyen el acuerdo completo entre tú y Amaxoft respecto al uso de
                la plataforma.
              </p>

              <h3 className="text-xl font-semibold text-gray-800 mb-3">12.2. Divisibilidad</h3>
              <p className="text-gray-700 mb-4">
                Si alguna disposición de estos Términos se considera inválida o inaplicable, las
                disposiciones restantes permanecerán en pleno vigor y efecto.
              </p>

              <h3 className="text-xl font-semibold text-gray-800 mb-3">12.3. No Renuncia</h3>
              <p className="text-gray-700 mb-4">
                La falta de ejercicio de cualquier derecho no constituye una renuncia al mismo.
              </p>

              <h3 className="text-xl font-semibold text-gray-800 mb-3">12.4. Cesión</h3>
              <p className="text-gray-700">
                No puedes ceder estos Términos sin nuestro consentimiento previo por escrito.
                Nosotros podemos ceder estos Términos en cualquier momento.
              </p>
            </section>

            {/* 13. CONTACTO */}
            <section className="mb-8">
              <h2 className="text-2xl font-bold text-gray-900 mb-4">13. Contacto</h2>
              <Card className="bg-gradient-to-br from-blue-50 to-purple-50">
                <CardContent className="pt-6">
                  <p className="text-gray-700 mb-4">
                    Si tienes preguntas, comentarios o inquietudes sobre estos Términos y
                    Condiciones, puedes contactarnos en:
                  </p>
                  <div className="space-y-3">
                    <div>
                      <p className="font-semibold text-gray-900">Email de soporte:</p>
                      <a
                        href="mailto:soporte@amaxoft.com"
                        className="text-blue-600 hover:text-blue-700 underline"
                      >
                        soporte@amaxoft.com
                      </a>
                    </div>
                    <div>
                      <p className="font-semibold text-gray-900">Teléfono:</p>
                      <p className="text-gray-700">[TELÉFONO DE CONTACTO]</p>
                    </div>
                    <div>
                      <p className="font-semibold text-gray-900">Dirección:</p>
                      <p className="text-gray-700">[DIRECCIÓN COMPLETA]</p>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </section>

            {/* FIRMA */}
            <div className="mt-12 pt-8 border-t text-center">
              <p className="text-gray-600">
                Al usar la plataforma Amaxoft, reconoces que has leído, entendido y aceptado estos
                Términos y Condiciones en su totalidad.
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
```

---

## 📝 NOTAS IMPORTANTES

### Información a Completar:

Antes de usar estas plantillas, debes reemplazar los siguientes placeholders:

1. `[NOMBRE COMPLETO DE LA EMPRESA]` - Razón social completa
2. `[NIT DE LA EMPRESA]` - NIT con dígito de verificación
3. `[DIRECCIÓN COMPLETA]` - Dirección física de la empresa
4. `[TELÉFONO DE CONTACTO]` - Teléfono de servicio al cliente
5. `[CIUDAD]` - Ciudad para jurisdicción legal

### Emails Requeridos:

Debes crear y configurar estos emails:

- `datospersonales@amaxoft.com` - Para solicitudes de datos personales
- `soporte@amaxoft.com` - Para soporte técnico general

---

## ✅ Checklist de Implementación

- [ ] Completar todos los placeholders con información real
- [ ] Crear los emails requeridos
- [ ] Revisar el contenido con asesoría legal
- [ ] Probar los enlaces en la plataforma
- [ ] Verificar responsive en mobile
- [ ] Agregar enlaces en footer de todas las páginas
- [ ] Publicar y verificar acceso público

---

**Fecha de creación**: Octubre 2024  
**Versión**: 1.0  
**Listo para usar**: ✅ Copiar y pegar directamente
