"use client";

import { motion } from "framer-motion";
import { AlertTriangle, Home, RefreshCw, Mail, Phone } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";

// Deshabilitar pre-rendering para páginas de error
export const dynamic = "force-dynamic";

export default function Error({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <div className="min-h-screen amaxoft-clean bg-gradient-to-br from-slate-50 via-blue-50/30 to-purple-50/20 relative overflow-hidden">
      {/* Decorative Elements */}
      <div className="absolute top-0 left-0 w-96 h-96 bg-amaxoft-blue/5 rounded-full blur-3xl -translate-x-1/2 -translate-y-1/2" />
      <div className="absolute bottom-0 right-0 w-96 h-96 bg-amaxoft-red/5 rounded-full blur-3xl translate-x-1/2 translate-y-1/2" />

      {/* Header with Logo */}
      <header className="fixed top-0 left-0 right-0 z-50 bg-white/90 backdrop-blur-md border-b border-amaxoft-blue/20">
        <div className="container mx-auto px-4 py-4">
          <motion.div
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
            className="flex items-center"
          >
            <Link href="/" className="flex items-center space-x-4">
              <Image
                src="/amasoftLogoRec.svg"
                alt="AMAXOFT IT SOLUTIONS"
                width={140}
                height={56}
                className="drop-shadow-lg w-32 h-12 md:w-36 md:h-14"
                style={{ height: "auto" }}
                priority
              />
            </Link>
          </motion.div>
        </div>
      </header>

      {/* Main Content */}
      <main className="pt-32 pb-16 px-4">
        <div className="container mx-auto max-w-4xl">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.2 }}
            className="text-center mb-8"
          >
            {/* Error Icon */}
            <motion.div
              initial={{ scale: 0 }}
              animate={{ scale: 1 }}
              transition={{
                type: "spring",
                stiffness: 200,
                damping: 15,
                delay: 0.3,
              }}
              className="inline-flex items-center justify-center w-24 h-24 md:w-32 md:h-32 rounded-full bg-gradient-to-br from-red-100 to-red-200 mb-6 relative"
            >
              <AlertTriangle className="w-12 h-12 md:w-16 md:h-16 text-amaxoft-red" />
              <motion.div
                animate={{
                  scale: [1, 1.2, 1],
                  opacity: [0.5, 0, 0.5],
                }}
                transition={{
                  duration: 2,
                  repeat: Infinity,
                  ease: "easeInOut",
                }}
                className="absolute inset-0 rounded-full bg-amaxoft-red/20"
              />
            </motion.div>

            <h1 className="text-4xl md:text-5xl lg:text-6xl font-bold text-slate-800 mb-4">
              Oops! <span className="text-amaxoft-blue">Algo salió mal</span>
            </h1>
            <p className="text-lg md:text-xl text-slate-600 max-w-2xl mx-auto leading-relaxed">
              Ha ocurrido un error inesperado en la aplicación. Nuestro equipo ha sido notificado y
              está trabajando para solucionarlo.
            </p>
          </motion.div>

          {/* Error Details Card */}
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.4 }}
            className="mb-8"
          >
            <Card className="border-2 border-red-100 bg-white/80 backdrop-blur-sm shadow-xl">
              <CardHeader>
                <CardTitle className="text-xl text-slate-800 flex items-center gap-2">
                  <AlertTriangle className="w-5 h-5 text-amaxoft-red" />
                  Detalles del Error
                </CardTitle>
                <CardDescription>Información técnica para el equipo de soporte</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  <div>
                    <p className="text-sm font-semibold text-slate-700 mb-1">Mensaje:</p>
                    <p className="text-sm text-slate-600 bg-slate-50 p-3 rounded-lg border border-slate-200 font-mono break-words">
                      {error.message || "Error desconocido"}
                    </p>
                  </div>
                  {error.digest && (
                    <div>
                      <p className="text-sm font-semibold text-slate-700 mb-1">ID de Error:</p>
                      <p className="text-sm text-slate-600 bg-slate-50 p-3 rounded-lg border border-slate-200 font-mono">
                        {error.digest}
                      </p>
                    </div>
                  )}
                </div>
              </CardContent>
            </Card>
          </motion.div>

          {/* Action Buttons */}
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.5 }}
            className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-8"
          >
            <Button
              onClick={reset}
              size="lg"
              className="w-full amaxoft-gradient-primary text-white hover:opacity-90 transition-all duration-300 shadow-lg hover:shadow-xl h-12 text-base font-semibold"
            >
              <RefreshCw className="w-5 h-5 mr-2" />
              Intentar de Nuevo
            </Button>
            <Button
              asChild
              variant="outline"
              size="lg"
              className="w-full border-2 border-amaxoft-blue text-amaxoft-blue hover:bg-amaxoft-blue hover:text-white transition-all duration-300 h-12 text-base font-semibold"
            >
              <Link href="/">
                <Home className="w-5 h-5 mr-2" />
                Volver al Inicio
              </Link>
            </Button>
          </motion.div>

          {/* Support Section */}
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.6 }}
          >
            <Card className="bg-gradient-to-br from-blue-50 to-purple-50 border-2 border-amaxoft-blue/20 shadow-lg">
              <CardHeader>
                <CardTitle className="text-xl text-slate-800">¿Necesitas Ayuda?</CardTitle>
                <CardDescription>
                  Nuestro equipo de soporte está disponible para ayudarte
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <motion.a
                    href="mailto:soporte@amaxoft.com"
                    whileHover={{ scale: 1.02 }}
                    whileTap={{ scale: 0.98 }}
                    className="flex items-center gap-3 p-4 bg-white rounded-lg border border-slate-200 hover:border-amaxoft-blue hover:shadow-md transition-all duration-300 group"
                  >
                    <div className="w-12 h-12 rounded-full bg-amaxoft-blue/10 flex items-center justify-center group-hover:bg-amaxoft-blue transition-colors">
                      <Mail className="w-6 h-6 text-amaxoft-blue" />
                    </div>
                    <div>
                      <p className="font-semibold text-slate-800">Email</p>
                      <p className="text-sm text-slate-600">soporte@amaxoft.com</p>
                    </div>
                  </motion.a>
                  <motion.a
                    href="tel:+506"
                    whileHover={{ scale: 1.02 }}
                    whileTap={{ scale: 0.98 }}
                    className="flex items-center gap-3 p-4 bg-white rounded-lg border border-slate-200 hover:border-amaxoft-blue hover:shadow-md transition-all duration-300 group"
                  >
                    <div className="w-12 h-12 rounded-full bg-amaxoft-red/10 flex items-center justify-center group-hover:bg-amaxoft-red transition-colors">
                      <Phone className="w-6 h-6 text-amaxoft-red" />
                    </div>
                    <div>
                      <p className="font-semibold text-slate-800">Teléfono</p>
                      <p className="text-sm text-slate-600">Contacto directo</p>
                    </div>
                  </motion.a>
                </div>
              </CardContent>
            </Card>
          </motion.div>
        </div>
      </main>

      {/* Footer */}
      <footer className="bg-white/80 backdrop-blur-md border-t border-amaxoft-blue/20 py-6 mt-16">
        <div className="container mx-auto px-4">
          <p className="text-center text-sm text-slate-600">
            © {new Date().getFullYear()} AMAXOFT IT SOLUTIONS. Todos los derechos reservados.
          </p>
        </div>
      </footer>
    </div>
  );
}
