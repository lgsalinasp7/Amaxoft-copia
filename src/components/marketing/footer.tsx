"use client";

import React from "react";
import { motion } from "framer-motion";
import { Phone, Mail, MapPin, Instagram, Youtube, Linkedin } from "lucide-react";
import Image from "next/image";
import { useI18n } from "@/hooks/useI18n";

const Footer: React.FC = () => {
  const { t } = useI18n();
  return (
    <footer
      id="contacto"
      className="relative text-white overflow-hidden"
      style={{
        background:
          "radial-gradient(ellipse at top left, rgba(255,255,255,0.2) 0%, rgba(54,152,208,0.3) 15%, rgba(22,96,153,0.95) 40%, #166099 70%, #0d4a6b 100%)",
      }}
      role="contentinfo"
      aria-label="Información de contacto y pie de página"
      data-testid="footer"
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
                className="drop-shadow-2xl relative z-10 max-w-[180px] h-auto"
                style={{ width: "auto" }}
                priority
              />
            </motion.div>

            <div className="space-y-4 flex-1">
              <p className="text-white leading-relaxed text-base font-medium">
                {t("footer.description")}
              </p>

              {/* Google Maps Interactive */}
              <div className="mt-3">
                <h4 className="text-white font-bold mb-2 flex items-center space-x-2 text-sm">
                  <MapPin className="w-4 h-4 text-amaxoft-blue-light" />
                  <span>{t("footer.location.title")}</span>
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
                      title={t("footer.location.mapTitle")}
                    />
                    {/* Overlay con información de dirección */}
                    <div className="absolute bottom-0 left-0 right-0 bg-gradient-to-t from-black/80 via-black/60 to-transparent p-3 text-white">
                      <p className="text-xs font-semibold mb-0.5">
                        {t("footer.location.address.line1")}
                      </p>
                      <p className="text-xs font-semibold mb-0.5">
                        {t("footer.location.address.line2")}
                      </p>
                      <p className="text-xs text-white/95">{t("footer.location.address.city")}</p>
                      <p className="text-xs text-white/90 mt-0.5">
                        {t("footer.location.address.schedule")}
                      </p>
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
              <h3 className="text-2xl font-bold text-white">{t("footer.contact.title")}</h3>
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
                  <p className="text-white text-sm font-semibold mb-1.5">
                    {t("footer.contact.support.label")}
                  </p>
                  <a
                    href="tel:+573001234567"
                    className="text-white text-lg font-bold hover:text-amaxoft-blue-light transition-colors block"
                  >
                    +57 300 123 4567
                  </a>
                  <p className="text-white/85 text-xs mt-1">
                    {t("footer.contact.support.contactMethods")}
                  </p>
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
                  <p className="text-white text-sm font-semibold mb-1.5">
                    {t("footer.contact.commercial.label")}
                  </p>
                  <a
                    href="tel:+573001234568"
                    className="text-white text-lg font-bold hover:text-amaxoft-blue-light transition-colors block"
                  >
                    +57 300 123 4568
                  </a>
                  <p className="text-white/85 text-xs mt-1">
                    {t("footer.contact.commercial.contactMethods")}
                  </p>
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
                    {t("footer.contact.ceo.label")}
                  </p>
                  <a
                    href="tel:+573103661498"
                    className="text-white text-lg font-bold hover:text-amaxoft-blue-light transition-colors block"
                  >
                    +57 3103661498
                  </a>
                  <p className="text-white/85 text-xs mt-1">
                    {t("footer.contact.ceo.contactMethods")}
                  </p>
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
                  <p className="text-white text-sm font-semibold mb-2">
                    {t("footer.location.title")}
                  </p>
                  <p className="text-white text-sm font-semibold mb-1">
                    {t("footer.location.address.line1")}
                  </p>
                  <p className="text-white text-sm font-semibold mb-1">
                    {t("footer.location.address.line2")}
                  </p>
                  <p className="text-white/95 text-sm mb-2">{t("footer.location.address.city")}</p>
                  <p className="text-white/90 text-xs font-medium">
                    {t("footer.location.address.schedule")}
                  </p>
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
              <p className="text-white text-base font-semibold">{t("footer.copyright")}</p>
              <p className="text-white/90 text-sm mt-1">{t("footer.developedWith")}</p>
            </div>

            <div className="flex items-center space-x-6 flex-wrap justify-center">
              <a
                href="/terminos-condiciones"
                target="_blank"
                rel="noopener noreferrer"
                className="text-white hover:text-amaxoft-blue-light text-sm font-medium transition-colors"
              >
                {t("footer.legal.terms")}
              </a>
              <a
                href="/politica-datos-personales"
                target="_blank"
                rel="noopener noreferrer"
                className="text-white hover:text-amaxoft-blue-light text-sm font-medium transition-colors"
              >
                {t("footer.legal.privacy")}
              </a>
              <span className="text-white text-sm font-medium">{t("footer.securePayments")}</span>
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
