"use client";

import React from "react";
import { motion } from "framer-motion";
import { Phone, Mail, MapPin, Instagram, Youtube, Linkedin } from "lucide-react";
import Image from "next/image";

const Footer: React.FC = () => {
  return (
    <footer
      id="contacto"
      className="relative text-white overflow-hidden"
      style={{
        background:
          "radial-gradient(ellipse at top left, rgba(255,255,255,0.2) 0%, rgba(54,152,208,0.3) 15%, rgba(22,96,153,0.95) 40%, #166099 70%, #0d4a6b 100%)",
      }}
    >
      {/* Floating Elements */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <motion.div
          animate={{
            rotate: [0, 360],
            scale: [1, 1.2, 1],
          }}
          transition={{
            duration: 20,
            repeat: Infinity,
            ease: "linear",
          }}
          className="absolute top-20 left-20 w-32 h-32 rounded-full opacity-5 amaxoft-gradient-primary"
        />
        <motion.div
          animate={{
            rotate: [360, 0],
            scale: [1, 0.8, 1],
          }}
          transition={{
            duration: 25,
            repeat: Infinity,
            ease: "linear",
          }}
          className="absolute bottom-20 right-20 w-40 h-40 rounded-full opacity-5 amaxoft-gradient-secondary"
        />
      </div>

      <div className="container mx-auto px-4 pt-4 pb-6 relative z-10">
        <div className="grid lg:grid-cols-2 gap-6 items-stretch">
          {/* Column 1 - Company Info */}
          <motion.div
            initial={{
              opacity: 0,
              y: 30,
            }}
            whileInView={{
              opacity: 1,
              y: 0,
            }}
            transition={{
              duration: 0.8,
            }}
            className="space-y-4 flex flex-col h-full"
          >
            {/* Real AMAXOFT Logo */}
            <motion.div
              className="flex items-center relative z-10"
              whileHover={{
                scale: 1.05,
                rotate: 2,
              }}
              transition={{
                duration: 0.3,
              }}
            >
              {/* Fondo degradado claro solo detrás del logo */}
              <div className="absolute -inset-4 -left-8 bg-gradient-to-br from-white/25 via-white/15 to-transparent rounded-2xl blur-sm -z-10" />
              <Image
                src="/amasoftLogoRec.svg"
                alt="AMAXOFT IT SOLUTIONS"
                width={180}
                height={45}
                className="drop-shadow-2xl relative z-10"
                style={{ height: "auto" }}
                priority
              />
            </motion.div>

            <div className="space-y-4 flex-1">
              <p className="text-white leading-relaxed text-base font-medium">
                Transformamos empresas con tecnología de vanguardia. Nuestras soluciones en la nube
                optimizan procesos, aumentan la productividad y garantizan el crecimiento sostenible
                de tu negocio.
              </p>

              {/* Google Maps Interactive */}
              <div className="mt-3">
                <h4 className="text-white font-bold mb-2 flex items-center space-x-2 text-sm">
                  <MapPin className="w-4 h-4 text-amaxoft-blue-light" />
                  <span>Ubicación</span>
                </h4>
                <div className="bg-white/10 backdrop-blur-sm rounded-lg overflow-hidden shadow-lg border border-white/20">
                  <div className="aspect-[16/10] relative">
                    <iframe
                      src="https://www.google.com/maps?q=Av.+San+Martin,+Bocagrande,+Carrera.+2+%2391+-+24,+Cartagena,+Colombia&output=embed"
                      width="100%"
                      height="100%"
                      style={{ border: 0 }}
                      allowFullScreen
                      loading="lazy"
                      referrerPolicy="no-referrer-when-downgrade"
                      className="absolute inset-0 w-full h-full"
                      title="Ubicación AMAXOFT - Cartagena, Colombia"
                    />
                    {/* Overlay con información de dirección */}
                    <div className="absolute bottom-0 left-0 right-0 bg-gradient-to-t from-black/80 via-black/60 to-transparent p-3 text-white">
                      <p className="text-xs font-semibold mb-0.5">Av. San Martin, Bocagrande</p>
                      <p className="text-xs font-semibold mb-0.5">Carrera. 2 # 91 - 24</p>
                      <p className="text-xs text-white/95">Cartagena, Colombia</p>
                      <p className="text-xs text-white/90 mt-0.5">Horario: Lun-Vie 8AM-6PM</p>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </motion.div>

          {/* Column 2 - Contact Info */}
          <motion.div
            initial={{
              opacity: 0,
              y: 30,
            }}
            whileInView={{
              opacity: 1,
              y: 0,
            }}
            transition={{
              duration: 0.8,
              delay: 0.2,
            }}
            className="space-y-4 flex flex-col h-full"
          >
            <div className="flex items-center space-x-3">
              <Phone className="w-6 h-6 text-amaxoft-blue-light" />
              <h3 className="text-2xl font-bold text-white">Contacto</h3>
            </div>

            <div className="space-y-4 flex-1 flex flex-col">
              {/* Contacto Soporte */}
              <motion.div
                whileHover={{
                  scale: 1.02,
                  x: 5,
                }}
                className="flex items-center space-x-4 p-4 rounded-xl bg-white/10 backdrop-blur-sm border border-white/20 group hover:bg-white/15 transition-all flex-1"
              >
                <div className="w-14 h-14 rounded-xl flex items-center justify-center amaxoft-gradient-primary shadow-lg group-hover:shadow-xl transition-shadow flex-shrink-0">
                  <Phone size={20} />
                </div>
                <div className="flex-1 min-w-0 flex flex-col justify-center">
                  <p className="text-white text-sm font-semibold mb-1.5">Contacto Soporte</p>
                  <a
                    href="tel:+573001234567"
                    className="text-white text-lg font-bold hover:text-amaxoft-blue-light transition-colors block"
                  >
                    +57 300 123 4567
                  </a>
                  <p className="text-white/85 text-xs mt-1">WhatsApp • Llamadas • SMS</p>
                  <a
                    href="mailto:soporte@amaxoft.com"
                    className="text-white text-xs font-medium hover:text-amaxoft-blue-light transition-colors flex items-center gap-1 mt-2"
                  >
                    <Mail size={12} />
                    soporte@amaxoft.com
                  </a>
                </div>
              </motion.div>

              {/* Contacto Comercial */}
              <motion.div
                whileHover={{
                  scale: 1.02,
                  x: 5,
                }}
                className="flex items-center space-x-4 p-4 rounded-xl bg-white/10 backdrop-blur-sm border border-white/20 group hover:bg-white/15 transition-all flex-1"
              >
                <div className="w-14 h-14 rounded-xl flex items-center justify-center amaxoft-gradient-primary shadow-lg group-hover:shadow-xl transition-shadow flex-shrink-0">
                  <Phone size={20} className="text-white drop-shadow-sm" />
                </div>
                <div className="flex-1 min-w-0 flex flex-col justify-center">
                  <p className="text-white text-sm font-semibold mb-1.5">Contacto Comercial</p>
                  <a
                    href="tel:+573001234568"
                    className="text-white text-lg font-bold hover:text-amaxoft-blue-light transition-colors block"
                  >
                    +57 300 123 4568
                  </a>
                  <p className="text-white/85 text-xs mt-1">WhatsApp • Llamadas • SMS</p>
                  <a
                    href="mailto:comercial@amaxoft.com"
                    className="text-white text-xs font-medium hover:text-amaxoft-blue-light transition-colors flex items-center gap-1 mt-2"
                  >
                    <Mail size={12} />
                    comercial@amaxoft.com
                  </a>
                </div>
              </motion.div>

              {/* Contacto CEO Administrativo */}
              <motion.div
                whileHover={{
                  scale: 1.02,
                  x: 5,
                }}
                className="flex items-center space-x-4 p-4 rounded-xl bg-white/10 backdrop-blur-sm border border-white/20 group hover:bg-white/15 transition-all flex-1"
              >
                <div className="w-14 h-14 rounded-xl flex items-center justify-center amaxoft-gradient-secondary shadow-lg group-hover:shadow-xl transition-shadow flex-shrink-0">
                  <Phone size={20} />
                </div>
                <div className="flex-1 min-w-0 flex flex-col justify-center">
                  <p className="text-white text-sm font-semibold mb-1.5">
                    Contacto CEO Administrativo
                  </p>
                  <a
                    href="tel:+573001234569"
                    className="text-white text-lg font-bold hover:text-amaxoft-blue-light transition-colors block"
                  >
                    +57 300 123 4569
                  </a>
                  <p className="text-white/85 text-xs mt-1">WhatsApp • Llamadas • SMS</p>
                  <a
                    href="mailto:adm@amaxoft.com"
                    className="text-white text-xs font-medium hover:text-amaxoft-blue-light transition-colors flex items-center gap-1 mt-2"
                  >
                    <Mail size={12} />
                    adm@amaxoft.com
                  </a>
                </div>
              </motion.div>

              {/* Información de Dirección y Horarios */}
              <motion.div
                whileHover={{
                  scale: 1.02,
                  x: 5,
                }}
                className="flex items-start space-x-4 p-4 rounded-xl bg-white/10 backdrop-blur-sm border border-white/20 group hover:bg-white/15 transition-all flex-1"
              >
                <div className="w-14 h-14 rounded-xl flex items-center justify-center bg-gradient-to-r from-amaxoft-blue-light to-amaxoft-blue shadow-lg group-hover:shadow-xl transition-shadow flex-shrink-0">
                  <MapPin size={20} />
                </div>
                <div className="flex-1 min-w-0 flex flex-col justify-center">
                  <p className="text-white text-sm font-semibold mb-2">Ubicación</p>
                  <p className="text-white text-sm font-semibold mb-1">
                    Av. San Martin, Bocagrande
                  </p>
                  <p className="text-white text-sm font-semibold mb-1">Carrera. 2 # 91 - 24</p>
                  <p className="text-white/95 text-sm mb-2">Cartagena, Colombia</p>
                  <p className="text-white/90 text-xs font-medium">Horario: Lun-Vie 8AM-6PM</p>
                </div>
              </motion.div>
            </div>
          </motion.div>
        </div>

        {/* Premium Bottom Section */}
        <motion.div
          initial={{
            opacity: 0,
            y: 30,
          }}
          whileInView={{
            opacity: 1,
            y: 0,
          }}
          transition={{
            duration: 0.8,
            delay: 0.6,
          }}
          className="border-t border-white/20 mt-6 pt-4"
        >
          <div className="flex flex-col lg:flex-row justify-between items-center space-y-4 lg:space-y-0 gap-4">
            <div className="text-center lg:text-left">
              <p className="text-white text-base font-semibold">
                © 2025-2026 AMAXOFT IT Solutions. Todos los derechos reservados.
              </p>
              <p className="text-white/90 text-sm mt-1">
                Desarrollado con ❤️ para impulsar tu éxito empresarial
              </p>
            </div>

            <div className="flex items-center space-x-6 flex-wrap justify-center">
              <a
                href="#"
                className="text-white hover:text-amaxoft-blue-light text-sm font-medium transition-colors"
              >
                Términos
              </a>
              <a
                href="#"
                className="text-white hover:text-amaxoft-blue-light text-sm font-medium transition-colors"
              >
                Privacidad
              </a>
              <span className="text-white text-sm font-medium">Pagos Seguros</span>
              {/* Social Media Icons */}
              <div className="flex items-center space-x-3">
                <a
                  href="https://youtube.com/@amaxoft"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-white hover:text-amaxoft-red transition-colors"
                  aria-label="YouTube"
                >
                  <Youtube size={22} />
                </a>
                <a
                  href="https://linkedin.com/company/amaxoft"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-white hover:text-amaxoft-blue-light transition-colors"
                  aria-label="LinkedIn"
                >
                  <Linkedin size={22} />
                </a>
                <a
                  href="https://instagram.com/amaxoft"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-white hover:text-amaxoft-blue-light transition-colors"
                  aria-label="Instagram"
                >
                  <Instagram size={22} />
                </a>
              </div>
            </div>
          </div>
        </motion.div>
      </div>
    </footer>
  );
};

export { Footer };
