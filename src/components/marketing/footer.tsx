"use client";

import React from "react";
import { motion } from "framer-motion";
import {
  Phone,
  Mail,
  MapPin,
  Instagram,
  ExternalLink,
  Sparkles,
  Award,
  Shield,
} from "lucide-react";
import Image from "next/image";
import { useI18n } from "@/hooks/useI18n";

const Footer: React.FC = () => {
  const { t } = useI18n();

  const products = [
    "Sistema Contable Premium",
    "POS Almacén Inteligente",
    "POS Restaurante Elite",
    "POS Hotel Executive",
    "Sistema ADM Enterprise",
  ];

  return (
    <footer id="contacto" className="relative amaxoft-gradient-hero text-white overflow-hidden">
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

      <div className="container mx-auto px-4 py-10 relative z-10">
        <div className="grid lg:grid-cols-3 gap-8">
          {/* Column 1 - Premium Company Info */}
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
            className="space-y-8"
          >
            {/* Real AMAXOFT Logo */}
            <motion.div
              className="flex items-center"
              whileHover={{
                scale: 1.05,
                rotate: 2,
              }}
              transition={{
                duration: 0.3,
              }}
            >
              <Image
                src="/amasoftLogoRec.svg"
                alt="AMAXOFT IT SOLUTIONS"
                width={180}
                height={45}
                className="drop-shadow-lg"
                style={{ height: "auto" }}
                priority
              />
            </motion.div>

            <div className="space-y-6">
              <div className="flex items-center space-x-3">
                <Sparkles className="w-6 h-6 text-amaxoft-blue-light" />
                <h3 className="text-2xl font-bold text-white">{t("footer.companyInfo.title")}</h3>
              </div>

              <p className="text-blue-100 leading-relaxed text-lg">
                Transformamos empresas con tecnología de vanguardia. Nuestras soluciones en la nube
                optimizan procesos, aumentan la productividad y garantizan el crecimiento sostenible
                de tu negocio.
              </p>

              <div className="grid grid-cols-3 gap-4 py-6">
                {[
                  {
                    number: "1,500+",
                    label: "Empresas",
                    color: "#166099",
                  },
                  {
                    number: "99.9%",
                    label: "Uptime",
                    color: "#cc131c",
                  },
                  {
                    number: "24/7",
                    label: "Soporte",
                    color: "#3698d0",
                  },
                ].map((stat, index) => (
                  <motion.div
                    key={index}
                    whileHover={{
                      scale: 1.05,
                    }}
                    className="text-center p-4 rounded-2xl bg-white/5 backdrop-blur-sm border border-white/10"
                  >
                    <div
                      className="text-2xl font-bold mb-1"
                      style={{
                        color: stat.color,
                      }}
                    >
                      {stat.number}
                    </div>
                    <div className="text-blue-200 text-sm font-medium">{stat.label}</div>
                  </motion.div>
                ))}
              </div>

              <motion.button
                whileHover={{
                  scale: 1.05,
                  y: -2,
                }}
                whileTap={{
                  scale: 0.95,
                }}
                className="amaxoft-gradient-primary text-white px-8 py-4 rounded-2xl font-bold transition-all shadow-lg hover:shadow-xl flex items-center space-x-3 group"
              >
                <span>CONOCE MÁS</span>
                <ExternalLink
                  size={18}
                  className="group-hover:translate-x-1 transition-transform"
                />
              </motion.button>
            </div>
          </motion.div>

          {/* Column 2 - Premium Contact Info */}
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
            className="space-y-8"
          >
            <div className="flex items-center space-x-3">
              <Phone className="w-6 h-6 text-amaxoft-blue-light" />
              <h3 className="text-2xl font-bold text-white">Contacto Premium</h3>
            </div>

            <div className="space-y-6">
              {/* Enhanced Phone */}
              <motion.div
                whileHover={{
                  scale: 1.02,
                  x: 5,
                }}
                className="flex items-center space-x-4 p-4 rounded-2xl bg-gradient-to-r from-amaxoft-blue/10 to-amaxoft-blue-light/5 border border-amaxoft-blue/20 group"
              >
                <div className="w-14 h-14 rounded-2xl flex items-center justify-center amaxoft-gradient-primary shadow-lg group-hover:shadow-xl transition-shadow">
                  <Phone size={20} />
                </div>
                <div>
                  <p className="text-blue-200 text-sm font-medium">Línea Directa Premium</p>
                  <a
                    href="tel:+573001234567"
                    className="text-white text-lg font-bold hover:text-blue-200 transition-colors"
                  >
                    +57 300 123 4567
                  </a>
                  <p className="text-blue-300 text-xs">WhatsApp • Llamadas • SMS</p>
                </div>
              </motion.div>

              {/* Enhanced Email */}
              <motion.div
                whileHover={{
                  scale: 1.02,
                  x: 5,
                }}
                className="flex items-center space-x-4 p-4 rounded-2xl bg-gradient-to-r from-amaxoft-red/10 to-amaxoft-red-dark/5 border border-amaxoft-red/20 group"
              >
                <div className="w-14 h-14 rounded-2xl flex items-center justify-center amaxoft-gradient-secondary shadow-lg group-hover:shadow-xl transition-shadow">
                  <Mail size={20} />
                </div>
                <div>
                  <p className="text-red-200 text-sm font-medium">Soporte Ejecutivo</p>
                  <a
                    href="mailto:premium@amaxoft.com"
                    className="text-white text-lg font-bold hover:text-red-200 transition-colors"
                  >
                    premium@amaxoft.com
                  </a>
                  <p className="text-red-300 text-xs">Respuesta en 15 minutos</p>
                </div>
              </motion.div>

              {/* Enhanced Instagram */}
              <motion.div
                whileHover={{
                  scale: 1.02,
                  x: 5,
                }}
                className="flex items-center space-x-4 p-4 rounded-2xl bg-gradient-to-r from-purple-500/10 to-purple-600/5 border border-purple-500/20 group"
              >
                <div className="w-14 h-14 rounded-2xl flex items-center justify-center bg-gradient-to-r from-purple-600 to-purple-700 shadow-lg group-hover:shadow-xl transition-shadow">
                  <Instagram size={20} />
                </div>
                <div>
                  <p className="text-purple-200 text-sm font-medium">Síguenos</p>
                  <a
                    href="https://instagram.com/amaxoft"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-white text-lg font-bold hover:text-purple-200 transition-colors"
                  >
                    @amaxoft
                  </a>
                  <p className="text-purple-300 text-xs">Contenido exclusivo</p>
                </div>
              </motion.div>

              {/* Enhanced Address */}
              <motion.div
                whileHover={{
                  scale: 1.02,
                  x: 5,
                }}
                className="flex items-start space-x-4 p-4 rounded-2xl bg-gradient-to-r from-slate-500/10 to-slate-600/5 border border-slate-500/20 group"
              >
                <div className="w-14 h-14 rounded-2xl flex items-center justify-center bg-gradient-to-r from-slate-600 to-slate-700 shadow-lg group-hover:shadow-xl transition-shadow mt-1">
                  <MapPin size={20} />
                </div>
                <div>
                  <p className="text-slate-200 text-sm font-medium">Oficina Principal</p>
                  <address className="text-white font-bold not-italic leading-relaxed">
                    Av. San Martin, Bocagrande
                    <br />
                    Carrera. 2 # 91 - 24
                    <br />
                    Cartagena, Colombia
                  </address>
                  <p className="text-slate-300 text-xs">Horario: Lun-Vie 8AM-6PM</p>
                </div>
              </motion.div>
            </div>

            {/* Premium Map Placeholder */}
            <div className="mt-8">
              <h4 className="text-white font-bold mb-4 flex items-center space-x-2">
                <MapPin className="w-5 h-5 text-blue-400" />
                <span>Ubicación Premium</span>
              </h4>
              <div className="bg-gradient-to-br from-slate-800 to-slate-900 rounded-2xl overflow-hidden shadow-2xl border border-slate-700">
                <div className="aspect-video bg-gradient-to-br from-blue-600 to-blue-800 flex items-center justify-center">
                  <div className="text-center text-white">
                    <motion.div
                      animate={{
                        scale: [1, 1.1, 1],
                      }}
                      transition={{
                        duration: 2,
                        repeat: Infinity,
                      }}
                    >
                      <MapPin size={40} className="mx-auto mb-3" />
                    </motion.div>
                    <p className="font-bold">Mapa Interactivo</p>
                    <p className="text-sm opacity-75">Oficina Principal Cartagena</p>
                  </div>
                </div>
              </div>
            </div>
          </motion.div>

          {/* Column 3 - Premium Products */}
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
              delay: 0.4,
            }}
            className="space-y-8"
          >
            <div className="flex items-center space-x-3">
              <Award className="w-6 h-6 text-amaxoft-blue-light" />
              <h3 className="text-2xl font-bold text-white">Productos Elite</h3>
            </div>

            <div className="space-y-4">
              {products.map((product, index) => (
                <motion.a
                  key={product}
                  href={`#${product.toLowerCase().replace(/\s+/g, "-")}`}
                  initial={{
                    opacity: 0,
                    x: 20,
                  }}
                  whileInView={{
                    opacity: 1,
                    x: 0,
                  }}
                  transition={{
                    duration: 0.5,
                    delay: index * 0.1,
                  }}
                  whileHover={{
                    scale: 1.02,
                    x: 10,
                  }}
                  className="block p-4 rounded-2xl bg-gradient-to-r from-white/5 to-white/10 border border-white/10 hover:border-blue-400/50 transition-all duration-300 group backdrop-blur-sm"
                >
                  <div className="flex items-center space-x-3">
                    <div
                      className="w-3 h-3 rounded-full group-hover:scale-125 transition-transform"
                      style={{
                        backgroundColor: index % 2 === 0 ? "#166099" : "#cc131c",
                      }}
                    />
                    <span className="text-white font-semibold group-hover:text-blue-200 transition-colors">
                      {product}
                    </span>
                  </div>
                  <p className="text-blue-200 text-sm mt-2 ml-6 opacity-0 group-hover:opacity-100 transition-opacity">
                    Solución empresarial completa
                  </p>
                </motion.a>
              ))}
            </div>

            <motion.button
              whileHover={{
                scale: 1.05,
                y: -2,
              }}
              whileTap={{
                scale: 0.95,
              }}
              className="w-full amaxoft-gradient-secondary text-white px-8 py-4 rounded-2xl font-bold transition-all shadow-lg hover:shadow-xl"
            >
              SOLICITAR DEMO
            </motion.button>

            {/* Premium Support Card */}
            <div className="bg-gradient-to-br from-white/5 to-white/10 backdrop-blur-sm rounded-2xl p-6 border border-white/10">
              <div className="flex items-center space-x-3 mb-4">
                <Shield className="w-6 h-6 text-green-400" />
                <h4 className="font-bold text-white">Soporte Premium</h4>
              </div>
              <p className="text-blue-100 text-sm mb-4">
                Acceso prioritario a nuestro equipo de expertos
              </p>
              <div className="flex flex-wrap gap-2">
                <span className="px-3 py-1 text-white text-xs rounded-full bg-gradient-to-r from-green-600 to-green-700">
                  Chat 24/7
                </span>
                <span className="px-3 py-1 text-white text-xs rounded-full bg-gradient-to-r from-blue-600 to-blue-700">
                  Respuesta 15min
                </span>
                <span className="px-3 py-1 text-white text-xs rounded-full bg-gradient-to-r from-purple-600 to-purple-700">
                  Acceso Remoto
                </span>
              </div>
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
          className="border-t border-white/10 mt-8 pt-5"
        >
          <div className="flex flex-col lg:flex-row justify-between items-center space-y-6 lg:space-y-0">
            <div className="text-center lg:text-left">
              <p className="text-blue-200 text-lg font-medium">
                © 2024 AMAXOFT IT Solutions. Todos los derechos reservados.
              </p>
              <p className="text-blue-300 text-sm mt-2">
                Desarrollado con ❤️ para impulsar tu éxito empresarial
              </p>
            </div>

            <div className="flex items-center space-x-8">
              <a
                href="#"
                className="text-blue-200 hover:text-white text-sm font-medium transition-colors"
              >
                Términos Premium
              </a>
              <a
                href="#"
                className="text-blue-200 hover:text-white text-sm font-medium transition-colors"
              >
                Privacidad
              </a>
              <div className="flex items-center space-x-3">
                <div className="w-8 h-8 rounded-lg flex items-center justify-center amaxoft-gradient-primary shadow-lg">
                  <span className="text-white text-xs font-bold">MP</span>
                </div>
                <div className="w-8 h-8 rounded-lg flex items-center justify-center amaxoft-gradient-secondary shadow-lg">
                  <span className="text-white text-xs font-bold">N</span>
                </div>
                <span className="text-blue-200 text-sm font-medium">Pagos Seguros</span>
              </div>
            </div>
          </div>
        </motion.div>
      </div>
    </footer>
  );
};

export { Footer };
