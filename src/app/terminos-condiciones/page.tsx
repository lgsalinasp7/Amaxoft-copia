'use client';

import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { ArrowLeft, FileText, Shield, AlertTriangle } from 'lucide-react';
import { Card, CardContent } from '@/components/ui/card';
import { Alert, AlertDescription } from '@/components/ui/alert';
import Image from 'next/image';

export default function TerminosCondiciones() {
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
                style={{ height: 'auto' }}
                priority
              />
            </div>
            
            <h1 className="text-4xl font-bold text-gray-900 mb-2">
              Términos y Condiciones de Uso
            </h1>
            <p className="text-gray-600">Plataforma Amaxoft</p>
            <p className="text-sm text-gray-500 mt-2">
              Última actualización: {new Date().toLocaleDateString('es-CO')}
            </p>
          </div>

          <Alert className="mb-8">
            <Shield className="h-4 w-4" />
            <AlertDescription>
              Al registrarte y usar nuestra plataforma, aceptas estos Términos y Condiciones en su totalidad.
            </AlertDescription>
          </Alert>

          <div className="space-y-8">
            {/* 1. ACEPTACIÓN */}
            <section>
              <h2 className="text-2xl font-bold text-gray-900 mb-4">
                1. Aceptación de los Términos
              </h2>
              <p className="text-gray-700">
                Estos Términos y Condiciones constituyen un acuerdo legal vinculante entre 
                tú (el &quot;Usuario&quot;) y Amaxoft. Al acceder o usar la plataforma, aceptas estar 
                sujeto a estos Términos.
              </p>
            </section>

            {/* 2. DESCRIPCIÓN DEL SERVICIO */}
            <section>
              <h2 className="text-2xl font-bold text-gray-900 mb-4">
                2. Descripción del Servicio
              </h2>
              <p className="text-gray-700 mb-3">
                Amaxoft es una plataforma digital que ofrece:
              </p>
              <ul className="list-disc list-inside space-y-2 text-gray-700">
                <li>Sistema de cotización de productos y servicios</li>
                <li>Gestión de membresías (Estándar, Pro, Plus)</li>
                <li>Procesamiento de pedidos</li>
                <li>Sistema de pagos y facturación</li>
                <li>Panel de control para usuarios</li>
              </ul>
            </section>

            {/* 3. REGISTRO Y CUENTA */}
            <section>
              <h2 className="text-2xl font-bold text-gray-900 mb-4">
                3. Registro y Cuenta de Usuario
              </h2>
              
              <h3 className="text-xl font-semibold text-gray-800 mb-3">3.1. Requisitos</h3>
              <p className="text-gray-700 mb-3">Para usar la plataforma debes:</p>
              <ul className="list-disc list-inside space-y-1 text-gray-700 mb-4">
                <li>Ser mayor de 18 años</li>
                <li>Proporcionar información veraz y actualizada</li>
                <li>Completar el proceso de registro</li>
                <li>Aceptar la Política de Datos Personales</li>
              </ul>

              <h3 className="text-xl font-semibold text-gray-800 mb-3">3.2. Responsabilidades</h3>
              <p className="text-gray-700 mb-2">Como usuario, eres responsable de:</p>
              <ul className="list-disc list-inside space-y-1 text-gray-700">
                <li>Mantener la confidencialidad de tu contraseña</li>
                <li>Todas las actividades bajo tu cuenta</li>
                <li>Notificarnos de cualquier uso no autorizado</li>
                <li>Mantener actualizada tu información</li>
              </ul>
            </section>

            {/* 4. USO ACEPTABLE */}
            <section>
              <h2 className="text-2xl font-bold text-gray-900 mb-4">
                4. Uso Aceptable de la Plataforma
              </h2>
              
              <h3 className="text-xl font-semibold text-gray-800 mb-3">4.1. Usos Permitidos</h3>
              <ul className="list-disc list-inside space-y-1 text-gray-700 mb-4">
                <li>Solicitar cotizaciones de productos</li>
                <li>Gestionar pedidos y pagos</li>
                <li>Acceder a tu información personal</li>
                <li>Comunicarte con soporte</li>
              </ul>

              <h3 className="text-xl font-semibold text-gray-800 mb-3">4.2. Usos Prohibidos</h3>
              <Alert variant="destructive" className="mb-4">
                <AlertTriangle className="h-4 w-4" />
                <AlertDescription>
                  <strong>Está estrictamente prohibido:</strong>
                </AlertDescription>
              </Alert>
              <ul className="list-disc list-inside space-y-1 text-gray-700">
                <li>Violar leyes aplicables</li>
                <li>Intentar acceder a áreas no autorizadas</li>
                <li>Distribuir malware o código dañino</li>
                <li>Suplantar la identidad de otra persona</li>
                <li>Realizar spam o envío masivo de mensajes</li>
              </ul>
            </section>

            {/* 5. MEMBRESÍAS Y PAGOS */}
            <section>
              <h2 className="text-2xl font-bold text-gray-900 mb-4">
                5. Membresías y Pagos
              </h2>
              
              <div className="grid md:grid-cols-3 gap-4 mb-4">
                <Card>
                  <CardContent className="pt-6">
                    <h3 className="font-semibold mb-2">Estándar (USST)</h3>
                    <p className="text-sm text-gray-600">
                      Acceso básico a cotizaciones y servicios estándar
                    </p>
                  </CardContent>
                </Card>
                <Card>
                  <CardContent className="pt-6">
                    <h3 className="font-semibold mb-2">Pro (USPR)</h3>
                    <p className="text-sm text-gray-600">
                      Servicios avanzados y asesoría especializada
                    </p>
                  </CardContent>
                </Card>
                <Card>
                  <CardContent className="pt-6">
                    <h3 className="font-semibold mb-2">Plus (USPL)</h3>
                    <p className="text-sm text-gray-600">
                      Servicio premium con todas las funcionalidades
                    </p>
                  </CardContent>
                </Card>
              </div>

              <p className="text-gray-700">
                Los precios están sujetos a cambio con previo aviso. Todas las transacciones 
                generarán factura electrónica conforme a la normativa colombiana.
              </p>
            </section>

            {/* 6. PROPIEDAD INTELECTUAL */}
            <section>
              <h2 className="text-2xl font-bold text-gray-900 mb-4">
                6. Propiedad Intelectual
              </h2>
              <p className="text-gray-700 mb-3">
                Todos los contenidos de la plataforma, incluyendo textos, gráficos, logos, 
                código fuente y diseños, son propiedad de Amaxoft y están protegidos por 
                las leyes de propiedad intelectual.
              </p>
              <p className="text-gray-700">
                No puedes copiar, modificar, distribuir o crear obras derivadas sin nuestro 
                consentimiento expreso.
              </p>
            </section>

            {/* 7. LIMITACIÓN DE RESPONSABILIDAD */}
            <section>
              <h2 className="text-2xl font-bold text-gray-900 mb-4">
                7. Limitación de Responsabilidad
              </h2>
              
              <p className="text-gray-700 mb-4">
                La plataforma se proporciona &quot;tal cual&quot;. Amaxoft NO se hace responsable por:
              </p>
              <ul className="list-disc list-inside space-y-1 text-gray-700">
                <li>Interrupciones del servicio por mantenimiento</li>
                <li>Pérdidas derivadas del uso inadecuado</li>
                <li>Daños indirectos o consecuentes</li>
                <li>Errores en el contenido</li>
                <li>Fallos técnicos o problemas de conectividad</li>
              </ul>
            </section>

            {/* 8. PRIVACIDAD */}
            <section>
              <h2 className="text-2xl font-bold text-gray-900 mb-4">
                8. Privacidad y Protección de Datos
              </h2>
              <p className="text-gray-700">
                El tratamiento de tus datos personales se rige por nuestra{' '}
                <Link 
                  href="/politica-datos-personales"
                  className="text-blue-600 hover:text-blue-700 underline font-medium"
                >
                  Política de Tratamiento de Datos Personales
                </Link>
                , conforme a la Ley 1581 de 2012 de Colombia.
              </p>
            </section>

            {/* 9. MODIFICACIONES */}
            <section>
              <h2 className="text-2xl font-bold text-gray-900 mb-4">
                9. Modificaciones a los Términos
              </h2>
              <p className="text-gray-700">
                Nos reservamos el derecho de modificar estos Términos en cualquier momento. 
                Te notificaremos sobre cambios significativos por correo electrónico o 
                mediante notificación en la plataforma.
              </p>
            </section>

            {/* 10. LEY APLICABLE */}
            <section>
              <h2 className="text-2xl font-bold text-gray-900 mb-4">
                10. Ley Aplicable
              </h2>
              <p className="text-gray-700">
                Estos Términos se rigen por las leyes de la República de Colombia. 
                Cualquier controversia será sometida a la jurisdicción de los tribunales 
                competentes de Colombia.
              </p>
            </section>

            {/* 11. CONTACTO */}
            <section>
              <h2 className="text-2xl font-bold text-gray-900 mb-4">
                11. Contacto
              </h2>
              <Card className="bg-gradient-to-br from-blue-50 to-purple-50">
                <CardContent className="pt-6">
                  <p className="text-gray-700 mb-4">
                    Para consultas sobre estos términos:
                  </p>
                  <div className="space-y-2">
                    <p className="text-sm">
                      <strong>Email:</strong>{' '}
                      <a 
                        href="mailto:soporte@amaxoft.com"
                        className="text-blue-600 hover:text-blue-700 underline"
                      >
                        soporte@amaxoft.com
                      </a>
                    </p>
                    <p className="text-sm">
                      <strong>Teléfono:</strong> [TELÉFONO DE CONTACTO]
                    </p>
                  </div>
                </CardContent>
              </Card>
            </section>

            {/* FIRMA */}
            <div className="mt-12 pt-8 border-t text-center">
              <p className="text-gray-600">
                Al usar la plataforma Amaxoft, reconoces que has leído, entendido y 
                aceptado estos Términos y Condiciones.
              </p>
              <p className="text-sm text-gray-500 mt-4">
                Última actualización: {new Date().toLocaleDateString('es-CO', { 
                  year: 'numeric', 
                  month: 'long', 
                  day: 'numeric' 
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
            <Link href="/politica-datos-personales" className="text-sm text-gray-400 hover:text-white transition">
              Política de Datos
            </Link>
            <Link href="/terminos-condiciones" className="text-sm text-gray-400 hover:text-white transition">
              Términos y Condiciones
            </Link>
          </div>
        </div>
      </footer>
    </div>
  );
}

