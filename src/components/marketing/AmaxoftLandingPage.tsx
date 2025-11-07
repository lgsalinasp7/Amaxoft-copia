"use client";

import React, { useState, useEffect } from "react";
import { motion } from "framer-motion";
import Image from "next/image";
import { Headphones, Users, MessageCircle, GraduationCap, Laptop } from "lucide-react";
import Header from "./Header";
import AdvertisementCarousel from "./AdvertisementCarousel";
import ProductsSection from "./ProductsSection";
import { AboutUsSection } from "./AboutUsSection";
import AboutUsCard from "./AboutUsCard";
import ADNSection from "./ADNSection";
import { MembershipSection } from "./MembershipSection";
import DiamondDecoration from "./DiamondDecoration";
import { Footer } from "./footer";
import PaymentSection from "./PaymentSection";
import MembershipManagement from "./MembershipManagement";
import { ServiceInfoModal } from "./ServiceInfoModal";
import { SERVICE_CATEGORIES } from "@/constants/services";
import { ServiceCategory } from "@/types/membership";
import { MembershipModal } from "./MembershipModal";
import { useQuotationStore } from "@/stores/quotation-store";
import { I18nProvider } from "@/providers/I18nProvider";

export interface AmaxoftLandingPageProps {
  onLoginClick?: () => void;
}

const AmaxoftLandingPage: React.FC<AmaxoftLandingPageProps> = ({ onLoginClick }) => {
  const [activeSection, setActiveSection] = useState<string>("inicio");
  const [selectedServiceCategory, setSelectedServiceCategory] = useState<ServiceCategory | null>(
    null
  );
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
    } else if (sectionId === "historia") {
      // Redirect to "Nuestra Historia" section
      const element = document.getElementById("nuestra-evolucion");
      if (element) {
        const elementPosition = element.getBoundingClientRect().top;
        const offsetPosition = elementPosition + window.pageYOffset - 120; // Offset para mostrar el título completo

        window.scrollTo({
          top: offsetPosition,
          behavior: "smooth",
        });
      }
    } else {
      const element = document.getElementById(sectionId);
      if (element) {
        const elementPosition = element.getBoundingClientRect().top;
        const offsetPosition = elementPosition + window.pageYOffset - 100; // Offset general

        window.scrollTo({
          top: offsetPosition,
          behavior: "smooth",
        });
      }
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
    // Abrir modal de cotización directamente en pestaña de servicios (sin membresía)
    try {
      openServicesModal();
      // Verificar que se abrió correctamente
      const state = useQuotationStore.getState();
      if (!state.isOpen) {
        // Intentar abrir manualmente
        useQuotationStore.setState({
          isOpen: true,
          activeTab: "services",
          selectedMembership: null,
          selectedContractPlan: null,
          selectedProducts: [],
          selectedServices: [],
          isAuthenticated: false,
          clientData: null,
        });
      }
    } catch (error) {
      // Error silencioso - el toast maneja los errores visibles
    }
  };

  const closeServiceModal = () => {
    setSelectedServiceCategory(null);
  };

  const handleGoToMembershipFromModal = () => {
    handleNavigate("membresia");
  };

  return (
    <I18nProvider>
      <div className="min-h-screen amaxoft-clean">
        <Header
          onLoginClick={handleLoginClick}
          onNavigate={scrollToSection}
          activeSection={activeSection}
        />

        <main className="pt-20 md:pt-24 lg:pt-28">
          <AdvertisementCarousel />

          {/* Sección Nosotros - Conoce a AMAXOFT */}
          <section id="nosotros" className="py-12 bg-slate-50 relative overflow-hidden">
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
                  Conoce a <span className="text-amaxoft-blue">AMAXOFT</span>
                </h2>
                <p className="text-base md:text-lg text-slate-600 max-w-3xl mx-auto leading-relaxed">
                  Más de 30 años innovando con soluciones tecnológicas empresariales
                </p>
              </motion.div>

              {/* Grid de 4 tarjetas */}
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8 md:gap-12 lg:gap-20 max-w-[1500px] mx-auto pt-8 items-stretch">
                <AboutUsCard
                  image="/optimized/ImageVision_md.webp"
                  title="Visión"
                  content="Ser una empresa líder en soluciones de software integrales que faciliten la gestión empresarial en diversas industrias, con un enfoque en la innovación, eficiencia y satisfacción del cliente."
                  delay={0.1}
                />
                <AboutUsCard
                  image="/optimized/ImageMision_md.webp"
                  title="Misión"
                  content="Desarrollar y ofrecer sistemas de gestión empresarial que optimicen los procesos administrativos y operativos de nuestros clientes, con un equipo comprometido y tecnologías de vanguardia."
                  delay={0.2}
                />
                <AboutUsCard
                  image="/optimized/ImageObjetivos_md.webp"
                  title="Objetivos"
                  content="Unificar y optimizar los procesos empresariales mediante una plataforma integral que acompañe al cliente en todo su ciclo comercial. Automatizamos operaciones clave, integramos las áreas de soporte, desarrollo, administración y proyectos, y garantizamos transparencia total en cada gestión."
                  delay={0.3}
                  isLongContent={true}
                  useScroll={true}
                />
                <ADNSection />
              </div>
            </div>
          </section>

          {/* About Us Section - Complete Timeline */}
          <div className="relative">
            <AboutUsSection />
          </div>

          {/* Membership Section - Dynamic from API */}
          <MembershipSection onLoginClick={handleLoginClick} />

          {/* Products Section */}
          <ProductsSection onLoginClick={handleLoginClick} />

          {/* Payment Section - Solo para usuarios autenticados */}
          <PaymentSection />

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
                  Servicios y Soluciones Empresariales
                </h2>
                <p className="text-base md:text-lg text-slate-600 max-w-3xl mx-auto leading-relaxed">
                  Transformamos tu negocio con tecnología de vanguardia y soporte especializado
                </p>
              </motion.div>

              <div className="grid lg:grid-cols-3 gap-6 mb-8">
                {[
                  {
                    icon: (
                      <div className="relative">
                        <Headphones className="w-8 h-8" />
                        <div className="absolute -top-1 -right-1 bg-blue-600 text-white text-xs font-bold rounded-full w-6 h-6 flex items-center justify-center">
                          24
                        </div>
                      </div>
                    ),
                    title: "Servicios / Soporte",
                    description: "Consultas de soporte y asistencia continua para tu sistema",
                    color: "#166099",
                    bgGradient: "from-blue-500/10 to-blue-600/5",
                  },
                  {
                    icon: (
                      <div className="relative">
                        <Users className="w-6 h-6" />
                        <MessageCircle className="w-4 h-4 absolute -top-1 -right-1" />
                      </div>
                    ),
                    title: "Servicios / Profesionales",
                    description: "Asesoría empresarial, contable, jurídica, tributaria y marketing",
                    color: "#cc131c",
                    bgGradient: "from-red-500/10 to-red-600/5",
                  },
                  {
                    icon: (
                      <div className="relative">
                        <GraduationCap className="w-6 h-6" />
                        <Laptop className="w-4 h-4 absolute -bottom-1 -right-1" />
                      </div>
                    ),
                    title: "Capacitaciones",
                    description:
                      "Capacitación certificada en sistemas AMAXOFT y en metodologías gerenciales de proyectos TI, PMP, Ágiles, SCRUM, CAMVA y Project de Microsoft",
                    color: "#3698d0",
                    bgGradient: "from-cyan-500/10 to-cyan-600/5",
                  },
                ].map((service, index) => (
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
                      scale: 1.05,
                      y: -10,
                    }}
                    className="bg-white rounded-2xl shadow-lg hover:shadow-2xl border border-slate-200 p-6 transition-all duration-300 group flex flex-col h-full"
                  >
                    <div
                      className="w-14 h-14 rounded-2xl flex items-center justify-center mb-4 group-hover:scale-110 transition-transform duration-300 mx-auto flex-shrink-0"
                      style={{
                        backgroundColor: `${service.color}10`,
                      }}
                    >
                      <div
                        style={{
                          color: service.color,
                        }}
                      >
                        {service.icon}
                      </div>
                    </div>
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
                      Ver Servicios
                    </button>
                  </motion.div>
                ))}
              </div>
            </div>
          </section>

          {/* Gestión de Membresía - Solo para usuarios autenticados */}
          <MembershipManagement onNavigate={handleNavigate} />
        </main>

        <Footer />

        {/* Modal de Información de Servicios */}
        <ServiceInfoModal
          selectedCategory={selectedServiceCategory}
          onClose={closeServiceModal}
          onGoToMembership={handleGoToMembershipFromModal}
        />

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
