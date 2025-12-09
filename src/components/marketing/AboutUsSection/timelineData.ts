import React from "react";
import { Building2, Monitor, Cpu, Globe, Zap } from "lucide-react";
import { TFunction } from "i18next";

export interface TimelineStage {
  year: string;
  title: string;
  description: string;
  backgroundImage: string;
  icon: React.ReactNode;
  color: string;
  details: string;
}

// Función para generar los datos del timeline con traducciones
export const getTimelineStages = (t: TFunction): TimelineStage[] => [
  {
    year: t("aboutUs.history.timeline.stage1992.year"),
    title: t("aboutUs.history.timeline.stage1992.title"),
    description: t("aboutUs.history.timeline.stage1992.description"),
    backgroundImage: "linear-gradient(135deg, #1e3a8a 0%, #3b82f6 100%)",
    icon: React.createElement(Monitor, { className: "w-8 h-8" }),
    color: "#166099",
    details: t("aboutUs.history.timeline.stage1992.details"),
  },
  {
    year: t("aboutUs.history.timeline.stage1995.year"),
    title: t("aboutUs.history.timeline.stage1995.title"),
    description: t("aboutUs.history.timeline.stage1995.description"),
    backgroundImage: "linear-gradient(135deg, #dc2626 0%, #ef4444 100%)",
    icon: React.createElement(Cpu, { className: "w-8 h-8" }),
    color: "#cc131c",
    details: t("aboutUs.history.timeline.stage1995.details"),
  },
  {
    year: t("aboutUs.history.timeline.stage1995-1997.year"),
    title: t("aboutUs.history.timeline.stage1995-1997.title"),
    description: t("aboutUs.history.timeline.stage1995-1997.description"),
    backgroundImage: "linear-gradient(135deg, #0891b2 0%, #06b6d4 100%)",
    icon: React.createElement(Building2, { className: "w-8 h-8" }),
    color: "#3698d0",
    details: t("aboutUs.history.timeline.stage1995-1997.details"),
  },
  {
    year: t("aboutUs.history.timeline.stage2015.year"),
    title: t("aboutUs.history.timeline.stage2015.title"),
    description: t("aboutUs.history.timeline.stage2015.description"),
    backgroundImage: "linear-gradient(135deg, #7c2d12 0%, #dc2626 100%)",
    icon: React.createElement(Globe, { className: "w-8 h-8" }),
    color: "#7c1424",
    details: t("aboutUs.history.timeline.stage2015.details"),
  },
  {
    year: t("aboutUs.history.timeline.stage2025.year"),
    title: t("aboutUs.history.timeline.stage2025.title"),
    description: t("aboutUs.history.timeline.stage2025.description"),
    backgroundImage: "linear-gradient(135deg, #0891b2 0%, #8b5cf6 100%)",
    icon: React.createElement(Zap, { className: "w-8 h-8" }),
    color: "#3698d0",
    details: t("aboutUs.history.timeline.stage2025.details"),
  },
];

// Mantener exportación por compatibilidad (usará español por defecto si se usa sin traducciones)
export const timelineStages: TimelineStage[] = [
  {
    year: "1992",
    title: "MS-DOS",
    description:
      "Comenzamos desarrollando soluciones en MS-DOS y dBase III, sentando las bases de nuestra experiencia en desarrollo de software empresarial.",
    backgroundImage: "linear-gradient(135deg, #1e3a8a 0%, #3b82f6 100%)",
    icon: React.createElement(Monitor, { className: "w-8 h-8" }),
    color: "#166099",
    details:
      "En una época donde las computadoras personales comenzaban a transformar el mundo empresarial, iniciamos nuestro viaje con tecnologías pioneras como MS-DOS y dBase III.",
  },
  {
    year: "1995",
    title: "Clipper",
    description:
      "En 1995 con Clipper: Se utilizo este lenguaje de programación para mejorar las aplicaciones desarrolladas en dBase III ya compiladas generando un archivo (.EXE) para la ejecución de estos sistemas.",
    backgroundImage: "linear-gradient(135deg, #dc2626 0%, #ef4444 100%)",
    icon: React.createElement(Cpu, { className: "w-8 h-8" }),
    color: "#cc131c",
    details:
      "La transición a Clipper marcó un hito importante, permitiéndonos desarrollar aplicaciones más sofisticadas y eficientes para nuestros clientes.",
  },
  {
    year: "1995-1997",
    title: "Windows 95",
    description:
      "Durante Windows 95/97, desarrollamos programas de producción y nómina, creando CONTASYS, nuestro sistema contable construido en FOX-PRO 2.6 para gestión contable y tributaria en el entorno Windows.",
    backgroundImage: "linear-gradient(135deg, #0891b2 0%, #06b6d4 100%)",
    icon: React.createElement(Building2, { className: "w-8 h-8" }),
    color: "#3698d0",
    details:
      "El salto a Windows representó una transformación completa en la experiencia del usuario, introduciendo interfaces gráficas intuitivas y funcionalidades avanzadas.",
  },
  {
    year: "2015",
    title: "Windows 10 - 11",
    description:
      "Desarrollamos con Visual FOX Version 8 soluciones compiladas con Repositorios Dinámicos. Creamos CONTAEVO, una solución contable y punto de venta optimizada para Windows 10/11, dirigida a almacenes, bares, restaurantes y hostales.",
    backgroundImage: "linear-gradient(135deg, #7c2d12 0%, #dc2626 100%)",
    icon: React.createElement(Globe, { className: "w-8 h-8" }),
    color: "#7c1424",
    details:
      "CONTASYS se convirtió en un referente del mercado, ofreciendo funcionalidades contables completas con una interfaz revolucionaria para su época.",
  },
  {
    year: "2025",
    title: "Windows 11",
    description:
      "En 2025 nace AMAXOFT, enfocada en brindar soluciones web personalizadas para PYMES, utilizando tecnologías avanzadas como IA, AWS AMAZON y software en línea seguro. Aplicando metodologías ágiles y de gestión de proyectos (SCRUM, CANVAS), respaldadas por certificaciones y formación especializada, garantizando calidad, soporte, cumplimiento y valor funcional en cada Producto y Proyecto.",
    backgroundImage: "linear-gradient(135deg, #0891b2 0%, #8b5cf6 100%)",
    icon: React.createElement(Zap, { className: "w-8 h-8" }),
    color: "#3698d0",
    details:
      "AMAXOFT representa nuestra evolución hacia tecnologías de vanguardia, incorporando IA, cloud computing y metodologías ágiles para el futuro digital.",
  },
];
