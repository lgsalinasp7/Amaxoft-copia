"use client";

import React, { useState, useEffect, Suspense, lazy } from "react";
import { motion } from "framer-motion";
import Image from "next/image";
import Header from "./Header";
import AdvertisementCarousel from "./AdvertisementCarousel";
import AboutUsCard from "./AboutUsCard";
import ADNSection from "./ADNSection";
import DiamondDecoration from "./DiamondDecoration";
import { Footer } from "./footer";
import { SERVICE_CATEGORIES } from "@/constants/services";
import { MembershipModal } from "./MembershipModal";
import { useQuotationStore } from "@/stores/quotation-store";
import { I18nProvider } from "@/providers/I18nProvider";
import { LazySection } from "./LazySection";
import { SkeletonLoader } from "@/components/ui/SkeletonLoader";
import { useI18n } from "@/hooks/useI18n";

// Lazy load de secciones pesadas
const ProductsSection = lazy(() => import("./ProductsSection"));
const AboutUsSection = lazy(() =>
  import("./AboutUsSection").then((mod) => ({ default: mod.AboutUsSection }))
);
const MembershipSection = lazy(() =>
  import("./MembershipSection").then((mod) => ({ default: mod.MembershipSection }))
);
const UnifiedMembershipSection = lazy(() => import("./UnifiedMembershipSection"));

export interface AmaxoftLandingPageProps {
  onLoginClick?: () => void;
}

// Componente interno para la sección "Conoce a AMAXOFT" que necesita traducciones
const KnowAmaxoftSection: React.FC = () => {
  const { t } = useI18n();

  return (
    <section id="nosotros" className="py-20 sm:py-24 md:py-16 bg-slate-50 relative overflow-hidden">
      <DiamondDecoration position="bottom-left" />
      <DiamondDecoration position="bottom-right" />
      <div className="container mx-auto px-4 relative z-10">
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
          className="text-center mb-6"
        >
          <h2 className="text-3xl md:text-4xl font-bold text-slate-800 mb-2">
            {t("aboutUs.knowAmaxoft.title")} <span className="text-amaxoft-blue">AMAXOFT</span>
          </h2>
          <p className="text-base md:text-lg text-slate-600 max-w-3xl mx-auto leading-relaxed">
            {t("aboutUs.knowAmaxoft.subtitle")}
          </p>
        </motion.div>

        {/* Grid de 4 tarjetas */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-16 sm:gap-20 md:gap-24 lg:gap-20 max-w-[1500px] mx-auto pt-16 pb-12 sm:pt-20 sm:pb-16 md:pt-12 items-stretch">
          <AboutUsCard
            image="/optimized/ImageVision_md.webp"
            title={t("aboutUs.vision.title")}
            content={t("aboutUs.vision.content")}
            delay={0.1}
          />
          <AboutUsCard
            image="/optimized/ImageMision_md.webp"
            title={t("aboutUs.mission.title")}
            content={t("aboutUs.mission.content")}
            delay={0.2}
          />
          <AboutUsCard
            image="/optimized/ImageObjetivos_md.webp"
            title={t("aboutUs.objectives.title")}
            content={t("aboutUs.objectives.content")}
            delay={0.3}
            isLongContent={true}
            useScroll={true}
          />
          <ADNSection />
        </div>
      </div>
    </section>
  );
};

const AmaxoftLandingPage: React.FC<AmaxoftLandingPageProps> = ({ onLoginClick }) => {
  const { t } = useI18n();
  const [activeSection, setActiveSection] = useState<string>("inicio");
  const { isOpen, openServicesModal, closeModal, selectedMembership, resetQuotation, activeTab } =
    useQuotationStore();

  // Asegurar que el modal esté cerrado al cargar la página
  useEffect(() => {
    // Forzar cierre inmediato del modal al cargar
    const state = useQuotationStore.getState();

    // Si está abierto sin razón válida, cerrarlo inmediatamente
    // PERO permitir si está en pestaña de servicios (flujo de servicios sin membresía)
    if (
      state.isOpen &&
      !state.selectedMembership &&
      state.selectedServices.length === 0 &&
      state.activeTab !== "services"
    ) {
      resetQuotation();
    }

    // Limpiar localStorage si tiene isOpen: true Y no está en flujo de servicios
    if (typeof window !== "undefined") {
      try {
        const stored = localStorage.getItem("quotation-store");
        if (stored) {
          const parsed = JSON.parse(stored);
          // Solo limpiar si no está en el flujo de servicios
          if (parsed.state?.isOpen === true && parsed.state?.activeTab !== "services") {
            parsed.state.isOpen = false;
            localStorage.setItem("quotation-store", JSON.stringify(parsed));
          }
        }
      } catch (e) {
        // Ignorar errores
      }
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []); // Solo al montar el componente

  // Scroll Spy: Detectar sección activa
  useEffect(() => {
    const handleScroll = () => {
      const scrollPosition = window.scrollY + 200; // Offset para activar antes

      const sections = [
        { id: "inicio", element: document.getElementById("inicio") },
        { id: "nosotros", element: document.getElementById("nosotros") },
        { id: "historia", element: document.getElementById("nuestra-evolucion") },
        { id: "membresia", element: document.getElementById("membresia") },
        { id: "productos", element: document.getElementById("productos") },
        { id: "servicios", element: document.getElementById("servicios") },
        { id: "contacto", element: document.getElementById("contacto") },
      ];

      // Detectar la sección activa basada en la posición del scroll
      // Recorrer de atrás hacia adelante para priorizar la sección más cercana al viewport
      let foundSection = "inicio"; // Default

      for (const section of sections) {
        if (section.element) {
          const rect = section.element.getBoundingClientRect();
          const elementTop = rect.top + window.scrollY;
          const elementBottom = elementTop + rect.height;

          // Si el scroll está dentro de esta sección
          if (scrollPosition >= elementTop && scrollPosition < elementBottom) {
            foundSection = section.id;
            break;
          }

          // Si el elemento está cerca del tope de la pantalla (en viewport)
          if (rect.top <= 200 && rect.bottom >= 0) {
            foundSection = section.id;
          }
        }
      }

      setActiveSection(foundSection);
    };

    window.addEventListener("scroll", handleScroll);
    handleScroll(); // Llamar inmediatamente para establecer la sección inicial

    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  const scrollToSection = (sectionId: string) => {
    if (sectionId === "inicio") {
      // Scroll to top of the page
      window.scrollTo({
        top: 0,
        behavior: "smooth",
      });
      return;
    }

    // Función helper para hacer scroll a un elemento
    // Offset dinámico según el tamaño de pantalla para compensar el header fijo
    const getScrollOffset = () => {
      if (typeof window === "undefined") return 100;
      const width = window.innerWidth;
      if (width >= 1280) return 120; // xl: header h-24 (96px) + margen
      if (width >= 1024) return 110; // lg: header h-20 (80px) + margen
      if (width >= 768) return 90; // md: header h-16 (64px) + margen
      return 80; // sm: header h-14 (56px) + margen
    };

    const scrollToElement = (element: HTMLElement, offset?: number) => {
      const dynamicOffset = offset !== undefined ? offset : getScrollOffset();
      const elementPosition = element.getBoundingClientRect().top;
      const offsetPosition = elementPosition + window.pageYOffset - dynamicOffset;
      window.scrollTo({
        top: offsetPosition,
        behavior: "smooth",
      });
    };

    // Caso especial para "historia"
    if (sectionId === "historia") {
      const element = document.getElementById("nuestra-evolucion");
      if (element) {
        scrollToElement(element, 120);
        return;
      }
    }

    // Para otras secciones, buscar el elemento
    let element = document.getElementById(sectionId);

    if (element) {
      // Elemento ya existe, hacer scroll inmediatamente
      scrollToElement(element);
    } else {
      // Elemento no existe (probablemente lazy-loaded)
      // Intentar scroll hacia donde debería estar para activar el lazy loading
      // Luego esperar a que el elemento aparezca

      // Estimar posición basada en el orden de las secciones
      // Esto fuerza el scroll hacia abajo para activar el lazy loading
      const estimatedPositions: { [key: string]: number } = {
        membresia: 2000, // Aproximadamente donde está la sección de membresías
        productos: 3000,
        servicios: 4000,
        contacto: 5000,
      };

      const estimatedPosition = estimatedPositions[sectionId] || 2000;

      // Scroll inicial para activar lazy loading
      window.scrollTo({
        top: estimatedPosition - 200, // Scroll un poco antes para activar el lazy loading
        behavior: "smooth",
      });

      // Esperar a que el elemento aparezca (máximo 2 segundos, intentos cada 100ms)
      let attempts = 0;
      const maxAttempts = 20; // 20 * 100ms = 2 segundos máximo

      const checkForElement = setInterval(() => {
        attempts++;
        element = document.getElementById(sectionId);

        if (element) {
          clearInterval(checkForElement);
          // Esperar un poco más para que el componente termine de renderizar
          setTimeout(() => {
            scrollToElement(element!);
          }, 100);
        } else if (attempts >= maxAttempts) {
          clearInterval(checkForElement);
          // Si después de 2 segundos no aparece, hacer scroll a la posición estimada
          window.scrollTo({
            top: estimatedPosition - 100,
            behavior: "smooth",
          });
        }
      }, 100);
    }
  };

  // Función para manejar navegación desde componentes hijos
  const handleNavigate = (sectionId: string) => {
    setActiveSection(sectionId);
    scrollToSection(sectionId);
  };

  const handleLoginClick = () => {
    if (onLoginClick) {
      onLoginClick();
    }
  };

  const handleServiceClick = (serviceTitle: string) => {
    // Mapear el título del servicio al ID de categoría
    const titleToCategoryId: { [key: string]: string } = {
      "Servicios / Soporte": "soporte",
      "Servicios / Profesionales": "profesionales",
      Capacitaciones: "capacitacion",
    };

    const categoryId = titleToCategoryId[serviceTitle];

    if (categoryId) {
      // Abrir modal de cotización directamente en pestaña de servicios con la categoría preseleccionada
      openServicesModal(false, categoryId);
    } else {
      // Si no se encuentra el mapeo, abrir sin categoría preseleccionada
      openServicesModal();
    }
  };

  return (
    <I18nProvider>
      <div className="min-h-screen amaxoft-clean">
        <Header
          onLoginClick={handleLoginClick}
          onNavigate={scrollToSection}
          activeSection={activeSection}
        />

        <main className="pt-14 md:pt-16 lg:pt-20 xl:pt-24">
          {/* Hero - Carga inmediata (sin lazy) */}
          <AdvertisementCarousel />

          {/* Sección Nosotros - Conoce a AMAXOFT - Carga inmediata (ligera) */}
          <KnowAmaxoftSection />

          {/* About Us Section - Complete Timeline - Lazy Load */}
          <LazySection
            rootMargin="150px"
            minHeight="600px"
            fallback={
              <div className="relative py-16 bg-white">
                <div className="container mx-auto px-4">
                  <SkeletonLoader variant="section" />
                </div>
              </div>
            }
          >
            <div className="relative">
              <AboutUsSection />
            </div>
          </LazySection>

          {/* Membership Section - Dynamic from API - Lazy Load */}
          <LazySection
            rootMargin="150px"
            minHeight="500px"
            fallback={
              <div className="pt-4 pb-16 bg-slate-50 relative overflow-hidden">
                <div className="container mx-auto px-4">
                  <SkeletonLoader variant="section" />
                </div>
              </div>
            }
          >
            <MembershipSection onLoginClick={handleLoginClick} />
          </LazySection>

          {/* Products Section - Lazy Load */}
          <LazySection
            rootMargin="150px"
            minHeight="600px"
            fallback={
              <div className="py-16 bg-slate-100 relative overflow-hidden">
                <div className="container mx-auto px-4">
                  <SkeletonLoader variant="section" />
                </div>
              </div>
            }
          >
            <ProductsSection onLoginClick={handleLoginClick} />
          </LazySection>

          {/* Premium Services Section */}
          <section
            id="servicios"
            className="py-16 bg-gradient-to-br from-blue-50 to-purple-50 relative overflow-hidden"
          >
            <div className="container mx-auto px-4 relative z-10">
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
                className="text-center mb-6"
              >
                <h2 className="text-3xl md:text-4xl font-bold text-slate-800 mb-2">
                  {t("services.landing.title")}
                </h2>
                <p className="text-base md:text-lg text-slate-600 max-w-3xl mx-auto leading-relaxed">
                  {t("services.landing.subtitle")}
                </p>
              </motion.div>

              <div className="grid lg:grid-cols-3 gap-8 sm:gap-10 lg:gap-6 mb-8">
                {[
                  {
                    title: t("tabs.services.landing.support.title"),
                    description: t("tabs.services.landing.support.description"),
                  },
                  {
                    title: t("tabs.services.landing.professional.title"),
                    description: t("tabs.services.landing.professional.description"),
                  },
                  {
                    title: t("tabs.services.landing.training.title"),
                    description: t("tabs.services.landing.training.description"),
                  },
                ].map((service, index) => {
                  // Mapear imágenes según el servicio (usar índices para evitar problemas con traducciones)
                  const serviceImages: string[] = [
                    "/optimized/soportes1_md.webp", // Soporte
                    "/optimized/profesionales1_md.webp", // Profesionales
                    "/optimized/entrenamiento1_md.webp", // Capacitaciones
                  ];

                  const serviceImage = serviceImages[index];

                  return (
                    <motion.div
                      key={index}
                      initial={{
                        opacity: 0,
                        y: 30,
                      }}
                      whileInView={{
                        opacity: 1,
                        y: 0,
                      }}
                      transition={{
                        duration: 0.6,
                        delay: index * 0.2,
                      }}
                      whileHover={{
                        scale: 1.02,
                        y: -5,
                      }}
                      className="bg-white rounded-2xl shadow-lg hover:shadow-xl border-[3px] border-slate-300 hover:border-amaxoft-blue/80 transition-all duration-300 group flex flex-col h-full p-6"
                    >
                      {serviceImage && (
                        <div className="flex justify-center mb-4 flex-shrink-0">
                          <div className="relative w-40 h-40 rounded-xl overflow-hidden shadow-lg group-hover:scale-105 transition-transform duration-300">
                            <Image
                              src={serviceImage}
                              alt={service.title}
                              fill
                              className="object-cover"
                              sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
                              loading="lazy"
                            />
                          </div>
                        </div>
                      )}
                      <h3 className="text-xl font-bold text-slate-800 mb-3 text-center flex-shrink-0">
                        {service.title}
                      </h3>
                      <p className="text-slate-600 leading-relaxed text-sm flex-grow mb-4 min-h-[60px]">
                        {service.description}
                      </p>

                      {/* Botón de call-to-action */}
                      <button
                        onClick={() => handleServiceClick(service.title)}
                        className="mt-auto px-4 py-2 bg-amaxoft-blue text-white rounded-lg font-semibold hover:bg-amaxoft-blue-dark transition-colors w-full flex-shrink-0"
                      >
                        {t("tabs.services.landing.viewServices")}
                      </button>
                    </motion.div>
                  );
                })}
              </div>
            </div>
          </section>

          {/* Gestión de Membresía Unificada - Solo para usuarios autenticados - Lazy Load */}
          <LazySection
            rootMargin="200px"
            minHeight="400px"
            fallback={
              <div className="py-16 bg-white">
                <div className="container mx-auto px-4">
                  <SkeletonLoader variant="section" />
                </div>
              </div>
            }
          >
            <UnifiedMembershipSection onNavigate={handleNavigate} />
          </LazySection>
        </main>

        <Footer />

        {/* Modal de Cotización (para servicios sin membresía) */}
        {/* Renderizar si isOpen es true Y (hay membresía seleccionada O está en pestaña de servicios o cotización) */}
        {isOpen &&
          (selectedMembership !== null ||
            activeTab === "services" ||
            activeTab === "quotation") && (
            <MembershipModal selectedPlan={selectedMembership} onClose={closeModal} />
          )}
      </div>
    </I18nProvider>
  );
};

export default AmaxoftLandingPage;
