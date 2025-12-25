import { ShoppingCart, CreditCard, BarChart3, Users, Shield, Zap, TrendingUp } from "lucide-react";
import { Feature } from "@/types";

// Re-export all constants
export * from "./auth";
export * from "./validation";
export * from "./alerts";

export const ANIMATION_CONFIG = {
  durations: {
    fast: 0.2,
    normal: 0.4,
    slow: 0.8,
  },
  variants: {
    fadeIn: {
      initial: { opacity: 0, y: 20 },
      animate: { opacity: 1, y: 0 },
    },
    slideIn: {
      initial: { opacity: 0, x: -20 },
      animate: { opacity: 1, x: 0 },
    },
    slideUp: {
      initial: { opacity: 0, y: 40 },
      animate: { opacity: 1, y: 0 },
    },
    scaleIn: {
      initial: { opacity: 0, scale: 0.9 },
      animate: { opacity: 1, scale: 1 },
    },
  },
};

export const LANDING_FEATURES: Feature[] = [
  {
    id: "ecommerce",
    title: "E-commerce Completo",
    description:
      "Tienda en línea con gestión de productos, inventario, pedidos y múltiples pasarelas de pago integradas.",
    icon: ShoppingCart,
    href: "/features/ecommerce",
  },
  {
    id: "payments",
    title: "Pasarelas de Pago",
    description:
      "Integración con Stripe, MercadoPago, PayPal y más. Procesamiento seguro de transacciones.",
    icon: CreditCard,
    href: "/features/payments",
  },
  {
    id: "analytics",
    title: "Analytics Avanzado",
    description:
      "Reportes detallados, métricas de ventas, comportamiento de usuarios y dashboards personalizables.",
    icon: BarChart3,
    href: "/features/analytics",
  },
  {
    id: "users",
    title: "Gestión de Usuarios",
    description: "Sistema de roles, permisos, autenticación segura y gestión completa de clientes.",
    icon: Users,
    href: "/features/users",
  },
  {
    id: "security",
    title: "Seguridad Empresarial",
    description:
      "Protección de datos, encriptación, backups automáticos y cumplimiento de estándares.",
    icon: Shield,
    href: "/features/security",
  },
  {
    id: "performance",
    title: "Alto Rendimiento",
    description:
      "Optimización de velocidad, CDN global, caché inteligente y escalabilidad automática.",
    icon: Zap,
    href: "/features/performance",
  },
];

export const HERO_STATS = [
  {
    id: "users",
    value: "10,000+",
    label: "Usuarios Activos",
    icon: Users,
  },
  {
    id: "orders",
    value: "50,000+",
    label: "Pedidos Procesados",
    icon: ShoppingCart,
  },
  {
    id: "revenue",
    value: "$2M+",
    label: "Ingresos Generados",
    icon: CreditCard,
  },
  {
    id: "satisfaction",
    value: "98%",
    label: "Satisfacción del Cliente",
    icon: TrendingUp,
  },
];

export const NAV_LINKS = [
  { href: "/", label: "Inicio" },
  { href: "/features", label: "Características" },
  { href: "/pricing", label: "Precios" },
  { href: "/about", label: "Nosotros" },
  { href: "#historia", label: "Historia" },
  { href: "/contact", label: "Contacto" },
];

export const FOOTER_LINKS = {
  product: [
    { href: "/features", label: "Características" },
    { href: "/pricing", label: "Precios" },
    { href: "/integrations", label: "Integraciones" },
    { href: "/api", label: "API" },
  ],
  company: [
    { href: "/about", label: "Nosotros" },
    { href: "/careers", label: "Carreras" },
    { href: "/blog", label: "Blog" },
    { href: "/press", label: "Prensa" },
  ],
  support: [
    { href: "/help", label: "Centro de Ayuda" },
    { href: "/docs", label: "Documentación" },
    { href: "/contact", label: "Contacto" },
    { href: "/status", label: "Estado del Sistema" },
  ],
  legal: [
    { href: "/privacy", label: "Privacidad" },
    { href: "/terms", label: "Términos" },
    { href: "/cookies", label: "Cookies" },
    { href: "/security", label: "Seguridad" },
  ],
};

export const APP_CONFIG = {
  name: "Amaxoft",
  description: "Plataforma administrativa completa para e-commerce y gestión empresarial",
  url: "https://amaxoft.com",
  email: "contacto@amaxoft.com",
  phone: "+57 300 123 4567",
  address: "Bogotá, Colombia",
};

export const SOCIAL_LINKS = [
  { href: "https://facebook.com/amaxoft", label: "Facebook", icon: "facebook" },
  { href: "https://twitter.com/amaxoft", label: "Twitter", icon: "twitter" },
  { href: "https://linkedin.com/company/amaxoft", label: "LinkedIn", icon: "linkedin" },
  { href: "https://instagram.com/amaxoft", label: "Instagram", icon: "instagram" },
];

export const THEME_COLORS = {
  primary: {
    50: "#eff6ff",
    100: "#dbeafe",
    200: "#bfdbfe",
    300: "#93c5fd",
    400: "#60a5fa",
    500: "#3b82f6",
    600: "#2563eb",
    700: "#1d4ed8",
    800: "#1e40af",
    900: "#1e3a8a",
  },
  secondary: {
    50: "#f8fafc",
    100: "#f1f5f9",
    200: "#e2e8f0",
    300: "#cbd5e1",
    400: "#94a3b8",
    500: "#64748b",
    600: "#475569",
    700: "#334155",
    800: "#1e293b",
    900: "#0f172a",
  },
};
