# 🎨 WIREFRAMES DEL SISTEMA AMAXOFT

## Diseño de Interfaces - Versión 1.0

**Fecha:** 21 de Octubre de 2025  
**Estado:** Wireframes de Alta Fidelidad  
**Herramienta:** Mockups ASCII + Descripciones Detalladas

---

## 📋 **ÍNDICE DE WIREFRAMES**

### **LANDING PAGE (Pública):**

1. Landing Page - Usuario No Autenticado
2. Landing Page - Usuario Autenticado (Avatar)
3. Página de Registro Completo
4. Menú "Pago en Línea" (Landing)

### **DASHBOARD - CLIENTE (USST/USPR/USPL):**

5. Dashboard Principal - Cliente
6. Mis Cotizaciones
7. Mis Pagos
8. Mis Proyectos

### **DASHBOARD - ASESOR (ASIN/ASEX):**

9. Dashboard Principal - Asesor
10. Cotizaciones Disponibles (Tomar)
11. Mis Cotizaciones Asignadas
12. Detalle de Cotización con Timer

### **DASHBOARD - ADMINISTRADOR (ADM1/ADM2):**

13. Dashboard Principal - Admin
14. Gestión de Cotizaciones (Sin Asignar)
15. Gestión de Cotizaciones (Expiradas)
16. Modal: Asignar Asesor
17. Gestión de Usuarios

### **MODALES Y COMPONENTES:**

18. Modal: Autorizar Cotización (PIN)
19. Modal: Checkout Mercado Pago
20. Componente: Timer con Estados Visuales
21. Componente: Tarjeta de Cotización

---

# 🌐 **LANDING PAGE**

---

## **1. LANDING PAGE - Usuario NO Autenticado**

```
┌─────────────────────────────────────────────────────────────────────────────────┐
│ ┌─ HEADER ──────────────────────────────────────────────────────────────────┐  │
│ │                                                                            │  │
│ │  [Logo Amaxoft]                                                            │  │
│ │                                                                            │  │
│ │  Inicio  Nosotros  Historia  Productos  Servicios  Membresías  Contacto   │  │
│ │                                                                            │  │
│ │                                                          [Iniciar Sesión]  │  │
│ │                                                                            │  │
│ └────────────────────────────────────────────────────────────────────────────┘  │
│                                                                                 │
│ ┌─ HERO SECTION ────────────────────────────────────────────────────────────┐  │
│ │                                                                            │  │
│ │         🎯 Software Empresarial de Nueva Generación                       │  │
│ │                                                                            │  │
│ │    Optimiza tu negocio con nuestras soluciones integrales                │  │
│ │              de gestión administrativa y contable                          │  │
│ │                                                                            │  │
│ │           [Conocer Productos]     [Ver Membresías]                        │  │
│ │                                                                            │  │
│ │     [Imagen Hero - Animada]          [Pieza01.png decorativa]            │  │
│ │                                                                            │  │
│ └────────────────────────────────────────────────────────────────────────────┘  │
│                                                                                 │
│ ┌─ SECCIÓN NOSOTROS (ID: nosotros) ────────────────────────────────────────┐  │
│ │                                                                            │  │
│ │                        🏢 Sobre Amaxoft                                   │  │
│ │                                                                            │  │
│ │    Somos una empresa colombiana especializada en soluciones               │  │
│ │    integrales de software empresarial con más de X años de experiencia    │  │
│ │                                                                            │  │
│ │  ┌─────────────────┐  ┌─────────────────┐  ┌─────────────────┐          │  │
│ │  │  🎯 Misión      │  │  👁️ Visión      │  │  💎 Valores     │          │  │
│ │  │  [Descripción]  │  │  [Descripción]  │  │  [Descripción]  │          │  │
│ │  └─────────────────┘  └─────────────────┘  └─────────────────┘          │  │
│ │                                                                            │  │
│ │                        [Conocer Más]                                       │  │
│ │                                                                            │  │
│ └────────────────────────────────────────────────────────────────────────────┘  │
│                                                                                 │
│ ┌─ SECCIÓN HISTORIA (ID: historia) ────────────────────────────────────────┐  │
│ │                                                                            │  │
│ │                        📜 Nuestra Historia                                │  │
│ │                                                                            │  │
│ │  ┌─ LÍNEA DE TIEMPO ─────────────────────────────────────────────────┐   │  │
│ │  │                                                                     │   │  │
│ │  │  20XX  ●────  Fundación de Amaxoft                                │   │  │
│ │  │                                                                     │   │  │
│ │  │  20XX      ●────  Primer producto: Software Contable              │   │  │
│ │  │                                                                     │   │  │
│ │  │  20XX          ●────  Expansión a nivel nacional                  │   │  │
│ │  │                                                                     │   │  │
│ │  │  2025              ●────  Sistema integrado completo              │   │  │
│ │  │                                                                     │   │  │
│ │  └─────────────────────────────────────────────────────────────────────┘   │  │
│ │                                                                            │  │
│ └────────────────────────────────────────────────────────────────────────────┘  │
│                                                                                 │
│ ┌─ SECCIÓN PRODUCTOS (ID: productos) ──────────────────────────────────────┐  │
│ │                                                                            │  │
│ │                        💼 Nuestros Productos                              │  │
│ │                                                                            │  │
│ │  ┌─ FILTROS ──────────────────────────────────────────────────────────┐  │  │
│ │  │  Categoría: [Todas ▾]  Precio: [Todos ▾]  [🔍 Buscar producto]    │  │  │
│ │  └────────────────────────────────────────────────────────────────────┘  │  │
│ │                                                                            │  │
│ │  ┌──────────────┐  ┌──────────────┐  ┌──────────────┐  ┌──────────────┐ │  │
│ │  │ [Imagen]     │  │ [Imagen]     │  │ [Imagen]     │  │ [Imagen]     │ │  │
│ │  │              │  │              │  │              │  │              │ │  │
│ │  │ Software     │  │ Software     │  │ Comandero    │  │ Software     │ │  │
│ │  │ Contable     │  │ Admin        │  │ POS          │  │ Almacén      │ │  │
│ │  │              │  │              │  │              │  │              │ │  │
│ │  │ Desde        │  │ Desde        │  │ Desde        │  │ Desde        │ │  │
│ │  │ $1.200.000   │  │ $800.000     │  │ $150.000     │  │ $600.000     │ │  │
│ │  │ /año         │  │ /año         │  │ /mes         │  │ /año         │ │  │
│ │  │              │  │              │  │              │  │              │ │  │
│ │  │ [Ver Más]    │  │ [Ver Más]    │  │ [Ver Más]    │  │ [Ver Más]    │ │  │
│ │  │ [Cotizar]    │  │ [Cotizar]    │  │ [Cotizar]    │  │ [Cotizar]    │ │  │
│ │  └──────────────┘  └──────────────┘  └──────────────┘  └──────────────┘ │  │
│ │                                                                            │  │
│ │                     [Ver Todos los Productos →]                           │  │
│ │                                                                            │  │
│ └────────────────────────────────────────────────────────────────────────────┘  │
│                                                                                 │
│ ┌─ SECCIÓN SERVICIOS (ID: servicios) ──────────────────────────────────────┐  │
│ │                                                                            │  │
│ │                        🛠️ Servicios de Asesoría                          │  │
│ │                                                                            │  │
│ │  ┌──────────────────┐  ┌──────────────────┐  ┌──────────────────┐       │  │
│ │  │  📊 Asesoría     │  │  💼 Consultoría  │  │  🎓 Capacitación │       │  │
│ │  │  Contable        │  │  Empresarial     │  │  Personalizada   │       │  │
│ │  │                  │  │                  │  │                  │       │  │
│ │  │  Optimiza tu     │  │  Mejora tus      │  │  Entrena a tu    │       │  │
│ │  │  contabilidad    │  │  procesos        │  │  equipo          │       │  │
│ │  │                  │  │                  │  │                  │       │  │
│ │  │  [Más Info]      │  │  [Más Info]      │  │  [Más Info]      │       │  │
│ │  └──────────────────┘  └──────────────────┘  └──────────────────┘       │  │
│ │                                                                            │  │
│ │  ┌──────────────────┐  ┌──────────────────┐  ┌──────────────────┐       │  │
│ │  │  🔧 Soporte      │  │  🚀 Implementación│ │  📈 Auditoría    │       │  │
│ │  │  Técnico 24/7    │  │  de Proyectos    │  │  y Seguimiento   │       │  │
│ │  │                  │  │                  │  │                  │       │  │
│ │  │  Asistencia      │  │  Montaje         │  │  Análisis        │       │  │
│ │  │  continua        │  │  completo        │  │  detallado       │       │  │
│ │  │                  │  │                  │  │                  │       │  │
│ │  │  [Más Info]      │  │  [Más Info]      │  │  [Más Info]      │       │  │
│ │  └──────────────────┘  └──────────────────┘  └──────────────────┘       │  │
│ │                                                                            │  │
│ └────────────────────────────────────────────────────────────────────────────┘  │
│                                                                                 │
│ ┌─ SECCIÓN MEMBRESÍAS (ID: membresias) ────────────────────────────────────┐  │
│ │                                                                            │  │
│ │                        👑 Planes de Membresía                             │  │
│ │                Elige el plan perfecto para tu negocio                     │  │
│ │                                                                            │  │
│ │   ┌─────────────────┐  ┌─────────────────┐  ┌─────────────────┐         │  │
│ │   │   🥉 BÁSICO     │  │   🥈 PLUS       │  │   🥇 PRO        │         │  │
│ │   │                 │  │                 │  │   🌟 Popular    │         │  │
│ │   │  $300.000/mes   │  │  $500.000/mes   │  │  $800.000/mes   │         │  │
│ │   │                 │  │                 │  │                 │         │  │
│ │   │ ✓ Soporte básico│  │ ✓ Todo BÁSICO   │  │ ✓ Todo PLUS     │         │  │
│ │   │ ✓ 1 usuario     │  │ ✓ Soporte 24/7  │  │ ✓ Soporte VIP   │         │  │
│ │   │ ✓ 1 producto    │  │ ✓ 3 usuarios    │  │ ✓ Usuarios ilim.│         │  │
│ │   │                 │  │ ✓ 3 productos   │  │ ✓ Todos product.│         │  │
│ │   │                 │  │ ✓ Descuento 5%  │  │ ✓ Descuento 15% │         │  │
│ │   │                 │  │                 │  │ ✓ Personalizado │         │  │
│ │   │                 │  │                 │  │ ✓ Asesor dedic. │         │  │
│ │   │                 │  │                 │  │                 │         │  │
│ │   │   [COTIZAR]     │  │   [COTIZAR]     │  │   [COTIZAR]     │         │  │
│ │   │                 │  │                 │  │                 │         │  │
│ │   └─────────────────┘  └─────────────────┘  └─────────────────┘         │  │
│ │                                                                            │  │
│ │   💡 Al hacer clic en COTIZAR → Redirige a página de registro completo   │  │
│ │                                                                            │  │
│ │                     [Comparar Planes]  [Ver Detalles]                     │  │
│ │                                                                            │  │
│ └────────────────────────────────────────────────────────────────────────────┘  │
│                                                                                 │
│ ┌─ SECCIÓN CONTACTO (ID: contacto) ────────────────────────────────────────┐  │
│ │                                                                            │  │
│ │                        📞 Contáctanos                                     │  │
│ │                   Estamos aquí para ayudarte                               │  │
│ │                                                                            │  │
│ │  ┌─ INFORMACIÓN DE CONTACTO ────┐  ┌─ FORMULARIO DE CONTACTO ────────┐  │  │
│ │  │                               │  │                                  │  │  │
│ │  │  📍 Dirección:                │  │  Nombre *                        │  │  │
│ │  │  Calle XX #XX-XX              │  │  ┌────────────────────────────┐ │  │  │
│ │  │  Bogotá, Colombia             │  │  │                            │ │  │  │
│ │  │                               │  │  └────────────────────────────┘ │  │  │
│ │  │  📧 Email:                    │  │                                  │  │  │
│ │  │  info@amaxoft.com             │  │  Email *                        │  │  │
│ │  │                               │  │  ┌────────────────────────────┐ │  │  │
│ │  │  📱 Teléfono:                 │  │  │                            │ │  │  │
│ │  │  +57 (1) 123 4567             │  │  └────────────────────────────┘ │  │  │
│ │  │  +57 300 123 4567             │  │                                  │  │  │
│ │  │                               │  │  Mensaje *                      │  │  │
│ │  │  🕐 Horario:                  │  │  ┌────────────────────────────┐ │  │  │
│ │  │  Lun-Vie: 8am - 6pm           │  │  │                            │ │  │  │
│ │  │  Sáb: 9am - 1pm               │  │  │                            │ │  │  │
│ │  │                               │  │  │                            │ │  │  │
│ │  │  🌐 Redes Sociales:           │  │  └────────────────────────────┘ │  │  │
│ │  │  [Facebook] [Twitter]         │  │                                  │  │  │
│ │  │  [LinkedIn] [Instagram]       │  │  [Enviar Mensaje]               │  │  │
│ │  │                               │  │                                  │  │  │
│ │  └───────────────────────────────┘  └──────────────────────────────────┘  │  │
│ │                                                                            │  │
│ │  ┌─ MAPA ────────────────────────────────────────────────────────────┐   │  │
│ │  │  [Google Maps iframe con ubicación de Amaxoft]                    │   │  │
│ │  └────────────────────────────────────────────────────────────────────┘   │  │
│ │                                                                            │  │
│ └────────────────────────────────────────────────────────────────────────────┘  │
│                                                                                 │
│ ┌─ FOOTER ──────────────────────────────────────────────────────────────────┐  │
│ │                                                                            │  │
│ │  ┌─ COLUMNA 1 ─────────┐  ┌─ COLUMNA 2 ─────┐  ┌─ COLUMNA 3 ─────────┐  │  │
│ │  │                      │  │                  │  │                      │  │  │
│ │  │  [Logo Amaxoft]      │  │  Empresa         │  │  Legal               │  │  │
│ │  │                      │  │  • Nosotros      │  │  • Términos          │  │  │
│ │  │  Soluciones          │  │  • Historia      │  │  • Privacidad        │  │  │
│ │  │  empresariales       │  │  • Equipo        │  │  • Cookies           │  │  │
│ │  │  integrales          │  │  • Trabaja       │  │  • PQRS              │  │  │
│ │  │                      │  │                  │  │                      │  │  │
│ │  └──────────────────────┘  └──────────────────┘  └──────────────────────┘  │  │
│ │                                                                            │  │
│ │  ┌─ COLUMNA 4 ─────────┐  ┌─ COLUMNA 5 ─────────────────────────────┐   │  │
│ │  │                      │  │                                          │   │  │
│ │  │  Productos           │  │  Contacto                                │   │  │
│ │  │  • Software Contable │  │  📧 info@amaxoft.com                    │   │  │
│ │  │  • Software Admin    │  │  📱 +57 300 123 4567                    │   │  │
│ │  │  • Comandero POS     │  │  📍 Bogotá, Colombia                    │   │  │
│ │  │  • Software Almacén  │  │                                          │   │  │
│ │  │                      │  │  [Facebook] [LinkedIn] [Instagram]      │   │  │
│ │  │                      │  │                                          │   │  │
│ │  └──────────────────────┘  └──────────────────────────────────────────┘   │  │
│ │                                                                            │  │
│ │  ────────────────────────────────────────────────────────────────────────  │  │
│ │                                                                            │  │
│ │  © 2025 Amaxoft. Todos los derechos reservados.                           │  │
│ │  Hecho con ❤️ en Colombia                                                  │  │
│ │                                                                            │  │
│ └────────────────────────────────────────────────────────────────────────────┘  │
└─────────────────────────────────────────────────────────────────────────────────┘

ESTRUCTURA DEL MENÚ PRINCIPAL:
┌────────────────────────────────────────────────────────────────┐
│  [Logo]  Inicio  Nosotros  Historia  Productos  Servicios     │
│          Membresías  Contacto              [Iniciar Sesión]   │
└────────────────────────────────────────────────────────────────┘

COMPORTAMIENTO DE NAVEGACIÓN:
- Inicio → Scroll a Hero Section (top)
- Nosotros → Scroll a Sección Nosotros (#nosotros)
- Historia → Scroll a Sección Historia (#historia)
- Productos → Scroll a Sección Productos (#productos)
- Servicios → Scroll a Sección Servicios (#servicios)
- Membresías → Scroll a Sección Membresías (#membresias)
- Contacto → Scroll a Sección Contacto (#contacto)
- [Iniciar Sesión] → Redirige a /login

MENÚ MÓVIL (< 768px):
┌──────────────────────────────────┐
│  [Logo]         [☰ Menú]        │
├──────────────────────────────────┤
│  Al hacer clic en [☰]:          │
│  ┌────────────────────────────┐ │
│  │  Inicio                    │ │
│  │  Nosotros                  │ │
│  │  Historia                  │ │
│  │  Productos                 │ │
│  │  Servicios                 │ │
│  │  Membresías                │ │
│  │  Contacto                  │ │
│  │  ──────────────────────── │ │
│  │  [Iniciar Sesión]         │ │
│  └────────────────────────────┘ │
└──────────────────────────────────┘

COLORES:
- Header: Blanco con sombra sutil, fondo semi-transparente en scroll
- Hero: Gradiente azul claro (#EFF6FF) → blanco (#FFFFFF)
- Botones primarios: Azul #3B82F6 (hover: #2563EB)
- Botones secundarios: Gris claro #F3F4F6 (hover: #E5E7EB)
- Tarjetas: Blanco #FFFFFF con borde gris #E5E7EB
- Texto principal: Gris oscuro #1F2937
- Texto secundario: Gris medio #6B7280
- Links: Azul #3B82F6 (hover: underline)

TIPOGRAFÍA:
- Logo: Geist Sans Bold, 24px
- Menú: Geist Sans Medium, 16px
- Headings (H1): Geist Sans Bold, 48px
- Headings (H2): Geist Sans Bold, 36px
- Headings (H3): Geist Sans Semibold, 24px
- Body: Geist Sans Regular, 16px
- Botones: Geist Sans Semibold, 16px

ANIMACIONES:
- Pieza01.png: Flotación suave (float animation, 6s ease-in-out)
- Tarjetas de productos: Hover → Scale 1.05 + Shadow elevada
- Botones: Hover → Brillo + Scale 1.02
- Menú: Sticky header con background blur al scroll
- Scroll suave entre secciones (smooth scroll)

RESPONSIVE:
- Desktop: Menú horizontal completo
- Tablet (768-1024px): Menú con padding reducido
- Mobile (<768px): Hamburger menu
```

---

## **2. LANDING PAGE - Usuario AUTENTICADO (Con Avatar)**

```
┌─────────────────────────────────────────────────────────────────────────────────┐
│ ┌─ HEADER ──────────────────────────────────────────────────────────────────┐  │
│ │                                                                            │  │
│ │  [Logo Amaxoft]                                                            │  │
│ │                                                                            │  │
│ │  Inicio  Nosotros  Historia  Productos  Servicios  Membresías             │  │
│ │  [🆕 Pago en Línea]  Contacto                                              │  │
│ │                                                                            │  │
│ │                                      [🔔 3]  [Avatar RA ▾]  ←────────────────│  │
│ │                                         │          │                       │  │
│ │                                    Notif.    Dropdown Menu                │  │
│ │                                                                            │  │
│ └────────────────────────────────────────────────────────────────────────────┘  │
│                                                                                 │
│ ┌─ DROPDOWN MENU (Al hacer clic en Avatar) ────────────────────────────────┐  │
│ │  ┌──────────────────────────────────────────────────────────────────┐    │  │
│ │  │  [Avatar RA]  Ricardo Amaxoft                                    │    │  │
│ │  │               USST-000001                                         │    │  │
│ │  │               ricardo@ejemplo.com                                 │    │  │
│ │  │  ──────────────────────────────────────────────────────────────  │    │  │
│ │  │  👤 Mi Perfil                                                    │    │  │
│ │  │  📋 Mis Cotizaciones                                             │    │  │
│ │  │  💰 Mis Pagos                                                    │    │  │
│ │  │  📁 Mis Proyectos                                                │    │  │
│ │  │  ──────────────────────────────────────────────────────────────  │    │  │
│ │  │  🏠 Ir al Dashboard  ←─── NUEVO (solo si está aprobado)         │    │  │
│ │  │  ──────────────────────────────────────────────────────────────  │    │  │
│ │  │  🚪 Cerrar Sesión                                                │    │  │
│ │  └──────────────────────────────────────────────────────────────────┘    │  │
│ └────────────────────────────────────────────────────────────────────────────┘  │
│                                                                                 │
│ ┌─ MENÚ "PAGO EN LÍNEA" (Nueva sección destacada) ─────────────────────────┐  │
│ │  Badge: NUEVO                                                              │  │
│ │  Color: Azul con ícono de carrito 🛒                                       │  │
│ │  Al hacer clic → Scroll a sección de pagos o página dedicada             │  │
│ └────────────────────────────────────────────────────────────────────────────┘  │
│                                                                                 │
│  [Resto del contenido igual a landing page no autenticada]                    │
│                                                                                 │
└─────────────────────────────────────────────────────────────────────────────────┘

CAMBIOS RESPECTO A NO AUTENTICADO:
✅ Avatar con iniciales en header (derecha)
✅ Menú "Pago en Línea" visible y destacado con badge NUEVO
✅ Dropdown con opciones de usuario
✅ Opción "Ir al Dashboard" (solo si usuario está aprobado)
✅ Badge de notificaciones (🔔 con número)
❌ Botón "Iniciar Sesión" removido

COMPORTAMIENTO DEL MENÚ "PAGO EN LÍNEA":
- Aparece SOLO si usuario está autenticado
- Badge "NUEVO" con color azul brillante
- Al hacer clic:
  - Si está en landing → Scroll a sección "Pago en Línea"
  - Si está en otra página → Redirige a landing#pago-en-linea
- Color destacado: Azul con fondo azul claro
- Ícono: 🛒 (carrito de compras)

ESTADOS DEL USUARIO:
┌─────────────────────────────────────────────────────────┐
│  Estado 1: AUTENTICADO pero NO APROBADO                │
│  ├── Avatar: ✅ Visible                                │
│  ├── Menú "Pago en Línea": ✅ Visible                  │
│  ├── Ver sus cotizaciones: ✅ Puede                    │
│  ├── Autorizar cotizaciones: ✅ Puede                  │
│  ├── Pagar: ✅ Puede                                   │
│  └── Acceso Dashboard: ❌ NO (Opción deshabilitada)   │
│                                                         │
│  Estado 2: AUTENTICADO Y APROBADO                      │
│  ├── Avatar: ✅ Visible                                │
│  ├── Menú "Pago en Línea": ✅ Visible                  │
│  ├── Ver sus cotizaciones: ✅ Puede                    │
│  ├── Autorizar cotizaciones: ✅ Puede                  │
│  ├── Pagar: ✅ Puede                                   │
│  └── Acceso Dashboard: ✅ SÍ (Opción habilitada)      │
└─────────────────────────────────────────────────────────┘

DROPDOWN DEL AVATAR:
- "Mi Perfil" → Siempre visible
- "Mis Cotizaciones" → Siempre visible
- "Mis Pagos" → Siempre visible
- "Mis Proyectos" → Solo si tiene proyectos
- "Ir al Dashboard" → Solo si está APROBADO (fondo azul destacado)
- "Cerrar Sesión" → Siempre visible (color rojo)
```

---

## **3. PÁGINA DE REGISTRO COMPLETO (Nueva Página)**

```
┌─────────────────────────────────────────────────────────────────────────────────┐
│                                                                                 │
│  [← Volver al inicio]                                                          │
│                                                                                 │
│  ┌─ CONTENEDOR PRINCIPAL ────────────────────────────────────────────────┐    │
│  │                                                                         │    │
│  │  ┌─ LADO IZQUIERDO (40%) ────────────────────────────────────────┐   │    │
│  │  │                                                                 │   │    │
│  │  │         [🎨 Pieza01.png - Animada flotando]                   │   │    │
│  │  │                                                                 │   │    │
│  │  │             [Logo Amaxoft]                                      │   │    │
│  │  │                                                                 │   │    │
│  │  │        Crea tu cuenta y comienza a                             │   │    │
│  │  │        optimizar tu negocio hoy                                │   │    │
│  │  │                                                                 │   │    │
│  │  │        ✓ Registro rápido y seguro                              │   │    │
│  │  │        ✓ Cotización inmediata                                  │   │    │
│  │  │        ✓ Asesor dedicado                                       │   │    │
│  │  │                                                                 │   │    │
│  │  │         [🎨 Pieza01.png - Segunda instancia]                  │   │    │
│  │  │                                                                 │   │    │
│  │  └─────────────────────────────────────────────────────────────────┘   │    │
│  │                                                                         │    │
│  │  ┌─ LADO DERECHO (60%) - FORMULARIO ────────────────────────────┐   │    │
│  │  │                                                                 │   │    │
│  │  │  ┌─ CARD (bg-white/30 backdrop-blur) ───────────────────────┐│   │    │
│  │  │  │                                                            ││   │    │
│  │  │  │         [Logo Amaxoft Transparente]                       ││   │    │
│  │  │  │                                                            ││   │    │
│  │  │  │              📝 Crear Cuenta                              ││   │    │
│  │  │  │        Completa tus datos para comenzar                   ││   │    │
│  │  │  │                                                            ││   │    │
│  │  │  │  ┌─ TABS ──────────────────────────────────────────┐    ││   │    │
│  │  │  │  │ [Persona Natural]  [Persona Jurídica]          │    ││   │    │
│  │  │  │  └──────────────────────────────────────────────────┘    ││   │    │
│  │  │  │                                                            ││   │    │
│  │  │  │  ┌─ PERSONA NATURAL ───────────────────────────────┐    ││   │    │
│  │  │  │  │                                                  │    ││   │    │
│  │  │  │  │  Nombre Completo *                               │    ││   │    │
│  │  │  │  │  ┌────────────────────────────────────────────┐ │    ││   │    │
│  │  │  │  │  │ Juan Pérez García                          │ │    ││   │    │
│  │  │  │  │  └────────────────────────────────────────────┘ │    ││   │    │
│  │  │  │  │                                                  │    ││   │    │
│  │  │  │  │  Tipo de Documento *     Número de Documento *  │    ││   │    │
│  │  │  │  │  ┌──────────────────┐   ┌────────────────────┐ │    ││   │    │
│  │  │  │  │  │ [Cédula ▾]       │   │ 1234567890         │ │    ││   │    │
│  │  │  │  │  └──────────────────┘   └────────────────────┘ │    ││   │    │
│  │  │  │  │                                                  │    ││   │    │
│  │  │  │  │  Correo Electrónico *                            │    ││   │    │
│  │  │  │  │  ┌────────────────────────────────────────────┐ │    ││   │    │
│  │  │  │  │  │ 📧 juan@ejemplo.com                        │ │    ││   │    │
│  │  │  │  │  └────────────────────────────────────────────┘ │    ││   │    │
│  │  │  │  │                                                  │    ││   │    │
│  │  │  │  │  Teléfono *                                      │    ││   │    │
│  │  │  │  │  ┌────────────────────────────────────────────┐ │    ││   │    │
│  │  │  │  │  │ 📱 +57 300 123 4567                        │ │    ││   │    │
│  │  │  │  │  └────────────────────────────────────────────┘ │    ││   │    │
│  │  │  │  │                                                  │    ││   │    │
│  │  │  │  │  Contraseña *           Confirmar Contraseña *  │    ││   │    │
│  │  │  │  │  ┌──────────────────┐   ┌────────────────────┐ │    ││   │    │
│  │  │  │  │  │ 🔒 ••••••••      │   │ 🔒 ••••••••       │ │    ││   │    │
│  │  │  │  │  └──────────────────┘   └────────────────────┘ │    ││   │    │
│  │  │  │  │                                                  │    ││   │    │
│  │  │  │  │  Dirección                                       │    ││   │    │
│  │  │  │  │  ┌────────────────────────────────────────────┐ │    ││   │    │
│  │  │  │  │  │ 📍 Calle 123 #45-67                        │ │    ││   │    │
│  │  │  │  │  └────────────────────────────────────────────┘ │    ││   │    │
│  │  │  │  │                                                  │    ││   │    │
│  │  │  │  │  [ ] Acepto términos y condiciones              │    ││   │    │
│  │  │  │  │                                                  │    ││   │    │
│  │  │  │  │  [        CREAR CUENTA Y COTIZAR        ]       │    ││   │    │
│  │  │  │  │           (Botón grande, azul)                  │    ││   │    │
│  │  │  │  │                                                  │    ││   │    │
│  │  │  │  └──────────────────────────────────────────────────┘    ││   │    │
│  │  │  │                                                            ││   │    │
│  │  │  │  ─────────────────────────────────────────────────────   ││   │    │
│  │  │  │                                                            ││   │    │
│  │  │  │         ¿Ya tienes cuenta?  [Inicia sesión aquí]         ││   │    │
│  │  │  │                                                            ││   │    │
│  │  │  └────────────────────────────────────────────────────────────┘│   │    │
│  │  │                                                                 │   │    │
│  │  └─────────────────────────────────────────────────────────────────┘   │    │
│  │                                                                         │    │
│  └─────────────────────────────────────────────────────────────────────────┘    │
│                                                                                 │
│  ┌─ INDICADORES DE CONFIANZA ───────────────────────────────────────────┐    │
│  │  🔒 Conexión segura • Datos protegidos • SSL Certificado             │    │
│  └────────────────────────────────────────────────────────────────────────┘    │
│                                                                                 │
└─────────────────────────────────────────────────────────────────────────────────┘

TAB "PERSONA JURÍDICA" (Similar pero con estos campos):
- Razón Social *
- NIT *
- Representante Legal *
- Email Corporativo *
- Teléfono Corporativo *
- Contraseña *
- Confirmar Contraseña *
- Dirección Fiscal *
- Sector Económico *

COMPORTAMIENTO:
1. Al completar y hacer clic en "CREAR CUENTA Y COTIZAR"
2. Sistema crea usuario
3. Sistema genera cotización automáticamente (ABIERTA)
4. Usuario es redirigido a landing page CON avatar
5. Toast: "¡Cuenta creada! Tu cotización está siendo procesada"
6. Email enviado al área comercial

VALIDACIONES EN TIEMPO REAL:
✓ Email único (verificar contra BD)
✓ Contraseña: mínimo 8 caracteres, mayúscula, número
✓ Teléfono: formato colombiano
✓ Documento: según tipo seleccionado
```

---

## **4. MENÚ "PAGO EN LÍNEA" (En Landing Page)**

```
┌─────────────────────────────────────────────────────────────────────────────────┐
│                                                                                 │
│  [Header con avatar autenticado - igual que wireframe #2]                      │
│                                                                                 │
│  ┌─ SECCIÓN "PAGO EN LÍNEA" ───────────────────────────────────────────────┐  │
│  │                                                                           │  │
│  │                    💳 Pago en Línea                                       │  │
│  │          Gestiona tus cotizaciones y realiza pagos                        │  │
│  │                                                                           │  │
│  │  ┌─ TABS ────────────────────────────────────────────────────────────┐  │  │
│  │  │  [Cotizaciones] [Pagos Pendientes] [Historial]                    │  │  │
│  │  └────────────────────────────────────────────────────────────────────┘  │  │
│  │                                                                           │  │
│  │  ┌─ TAB: COTIZACIONES ──────────────────────────────────────────────┐  │  │
│  │  │                                                                    │  │  │
│  │  │  📋 Tus Cotizaciones (2 activas)                                 │  │  │
│  │  │                                                                    │  │  │
│  │  │  ┌─ TARJETA COTIZACIÓN #1 ─────────────────────────────────┐    │  │  │
│  │  │  │                                                           │    │  │  │
│  │  │  │  COT-2025-00123          [🟡 POR_AUTORIZAR]             │    │  │  │
│  │  │  │  Fecha: 20/10/2025                                       │    │  │  │
│  │  │  │                                                           │    │  │  │
│  │  │  │  📦 Membresía PRO + Plan Premium                         │    │  │  │
│  │  │  │  📦 Software Contable                                    │    │  │  │
│  │  │  │  📦 Software Administrativo                              │    │  │  │
│  │  │  │                                                           │    │  │  │
│  │  │  │  ─────────────────────────────────────────────────────   │    │  │  │
│  │  │  │  TOTAL: $3.421.250                                       │    │  │  │
│  │  │  │                                                           │    │  │  │
│  │  │  │  Estado: Esperando tu autorización con PIN              │    │  │  │
│  │  │  │  Asesor: Juan Pérez (juan@amaxoft.com)                  │    │  │  │
│  │  │  │                                                           │    │  │  │
│  │  │  │  [Ver Detalle] [✅ Autorizar con PIN] [📄 Descargar]   │    │  │  │
│  │  │  │                                                           │    │  │  │
│  │  │  └───────────────────────────────────────────────────────────┘    │  │  │
│  │  │                                                                    │  │  │
│  │  │  ┌─ TARJETA COTIZACIÓN #2 ─────────────────────────────────┐    │  │  │
│  │  │  │                                                           │    │  │  │
│  │  │  │  COT-2025-00124          [🟢 AUTORIZADA]                │    │  │  │
│  │  │  │  Fecha: 21/10/2025                                       │    │  │  │
│  │  │  │                                                           │    │  │  │
│  │  │  │  📦 Membresía PLUS + Plan Básico                         │    │  │  │
│  │  │  │  📦 Comandero POS                                        │    │  │  │
│  │  │  │                                                           │    │  │  │
│  │  │  │  ─────────────────────────────────────────────────────   │    │  │  │
│  │  │  │  TOTAL: $1.850.000                                       │    │  │  │
│  │  │  │                                                           │    │  │  │
│  │  │  │  Estado: ✅ Autorizada - Lista para pagar               │    │  │  │
│  │  │  │  Asesor: María López (maria@amaxoft.com)                │    │  │  │
│  │  │  │                                                           │    │  │  │
│  │  │  │  [Ver Detalle] [💳 PAGAR AHORA] [📄 Descargar]         │    │  │  │
│  │  │  │                                                           │    │  │  │
│  │  │  └───────────────────────────────────────────────────────────┘    │  │  │
│  │  │                                                                    │  │  │
│  │  └────────────────────────────────────────────────────────────────────┘  │  │
│  │                                                                           │  │
│  └───────────────────────────────────────────────────────────────────────────┘  │
│                                                                                 │
└─────────────────────────────────────────────────────────────────────────────────┘

COMPORTAMIENTO:
- Al hacer clic en [Autorizar con PIN] → Abre modal de PIN (wireframe #18)
- Al hacer clic en [PAGAR AHORA] → Abre modal de Mercado Pago (wireframe #19)
- Estados visuales con colores:
  🟢 AUTORIZADA: Verde
  🟡 POR_AUTORIZAR: Amarillo
  🔴 ASIGNADA: Azul
  ⛔ EXPIRADA: Rojo
```

---

# 👤 **DASHBOARD - CLIENTE**

---

## **5. DASHBOARD PRINCIPAL - CLIENTE**

```
┌─────────────────────────────────────────────────────────────────────────────────┐
│ ┌─ SIDEBAR (Izquierda - 250px fijo) ──────────────────────────────────────┐   │
│ │                                                                           │   │
│ │  [Logo Amaxoft]                                                           │   │
│ │                                                                           │   │
│ │  MENÚ                                                                     │   │
│ │  ─────                                                                    │   │
│ │  🏠 Dashboard                    ← Activo (fondo azul)                   │   │
│ │  📋 Mis Cotizaciones                                                      │   │
│ │  💰 Mis Pagos                    [3 Pendientes]                          │   │
│ │  📁 Mis Proyectos                                                         │   │
│ │  📄 Mis Documentos                                                        │   │
│ │  ⚙️ Mi Perfil                                                             │   │
│ │                                                                           │   │
│ │  ─────────────────────────────────────────────────────────────────────   │   │
│ │                                                                           │   │
│ │  [Avatar RA]  Ricardo Amaxoft                                            │   │
│ │               USST-000001                                                 │   │
│ │               Usuario Estándar                                            │   │
│ │                                                                           │   │
│ └───────────────────────────────────────────────────────────────────────────┘   │
│                                                                                 │
│ ┌─ CONTENIDO PRINCIPAL (Derecha) ──────────────────────────────────────────┐   │
│ │                                                                           │   │
│ │ ┌─ HEADER ─────────────────────────────────────────────────────────────┐│   │
│ │ │                                                                        ││   │
│ │ │ 🔍 [Buscar o escribir comando...                            ⌘K]      ││   │
│ │ │                                                                        ││   │
│ │ │                                    🌙  🔔3  [Avatar ▾]                ││   │
│ │ │                                                                        ││   │
│ │ └────────────────────────────────────────────────────────────────────────┘│   │
│ │                                                                           │   │
│ │  📊 Resumen General                                                       │   │
│ │                                                                           │   │
│ │  ┌─ KPIs PERSONALES ──────────────────────────────────────────────────┐ │   │
│ │  │                                                                      │ │   │
│ │  │  ┌────────────────┐  ┌────────────────┐  ┌────────────────┐       │ │   │
│ │  │  │ 📋 Cotizaciones│  │ 💰 Pagos Pend. │  │ 📁 Proyectos   │       │ │   │
│ │  │  │                │  │                │  │                │       │ │   │
│ │  │  │       2        │  │       3        │  │       1        │       │ │   │
│ │  │  │    Activas     │  │  $4.200.000    │  │   En curso     │       │ │   │
│ │  │  │                │  │                │  │                │       │ │   │
│ │  │  │  [Ver Todas]   │  │  [Pagar]  🔴  │  │  [Ver]         │       │ │   │
│ │  │  └────────────────┘  └────────────────┘  └────────────────┘       │ │   │
│ │  │                                                                      │ │   │
│ │  └──────────────────────────────────────────────────────────────────────┘ │   │
│ │                                                                           │   │
│ │  ┌─ MEMBRESÍA ACTUAL ──────────────────────────────────────────────────┐ │   │
│ │  │                                                                      │ │   │
│ │  │  👑 Tu Membresía: PRO                                               │ │   │
│ │  │                                                                      │ │   │
│ │  │  ┌────────────────────────────────────────────────────────────────┐ │ │   │
│ │  │  │  Estado: Activa          Vencimiento: 30/11/2025              │ │ │   │
│ │  │  │  ───────────────────────────────────────────────────────────  │ │ │   │
│ │  │  │  ✓ Soporte VIP 24/7                                           │ │ │   │
│ │  │  │  ✓ Usuarios ilimitados                                        │ │ │   │
│ │  │  │  ✓ Todos los productos                                        │ │ │   │
│ │  │  │                                                                │ │ │   │
│ │  │  │  [Cambiar Membresía] [Ver Detalles]                          │ │ │   │
│ │  │  └────────────────────────────────────────────────────────────────┘ │ │   │
│ │  │                                                                      │ │   │
│ │  └──────────────────────────────────────────────────────────────────────┘ │   │
│ │                                                                           │   │
│ │  ┌─ ACTIVIDAD RECIENTE ────────────────────────────────────────────────┐ │   │
│ │  │                                                                      │ │   │
│ │  │  📅 Últimas Actividades                                             │ │   │
│ │  │                                                                      │ │   │
│ │  │  ✅ Cotización COT-123 autorizada          Hace 2 horas            │ │   │
│ │  │  💳 Pago recibido por $3.5M                Hace 1 día              │ │   │
│ │  │  📄 Documentos validados                   Hace 3 días             │ │   │
│ │  │  🚀 Proyecto iniciado                      Hace 5 días             │ │   │
│ │  │                                                                      │ │   │
│ │  │  [Ver Todo]                                                         │ │   │
│ │  │                                                                      │ │   │
│ │  └──────────────────────────────────────────────────────────────────────┘ │   │
│ │                                                                           │   │
│ └───────────────────────────────────────────────────────────────────────────┘   │
└─────────────────────────────────────────────────────────────────────────────────┘
```

---

## **6. MIS COTIZACIONES - CLIENTE**

```
┌─────────────────────────────────────────────────────────────────────────────────┐
│ [Sidebar igual que wireframe #5]                                               │
│                                                                                 │
│ ┌─ CONTENIDO PRINCIPAL ─────────────────────────────────────────────────────┐  │
│ │                                                                            │  │
│ │  [Header con búsqueda igual que #5]                                       │  │
│ │                                                                            │  │
│ │  📋 Mis Cotizaciones                                                       │  │
│ │                                                                            │  │
│ │  ┌─ FILTROS ──────────────────────────────────────────────────────────┐  │  │
│ │  │  Estado: [Todas ▾]  Fecha: [Últimos 30 días ▾]  [🔍 Buscar]      │  │  │
│ │  └────────────────────────────────────────────────────────────────────┘  │  │
│ │                                                                            │  │
│ │  ┌─ TABLA DE COTIZACIONES ───────────────────────────────────────────┐  │  │
│ │  │                                                                     │  │  │
│ │  │  ID          Fecha      Membresía    Total        Estado          │  │  │
│ │  │  ────────────────────────────────────────────────────────────────  │  │  │
│ │  │  COT-00123   20/10/25   PRO          $3.421.250   [🟡 POR_AUTO]  │  │  │
│ │  │  COT-00124   21/10/25   PLUS         $1.850.000   [🟢 AUTORIZADA]│  │  │
│ │  │  COT-00122   19/10/25   BASIC        $900.000     [💚 PAGADA]    │  │  │
│ │  │                                                                     │  │  │
│ │  │  [Ver] [PDF] [Autorizar]                                           │  │  │
│ │  │  [Ver] [PDF] [💳 Pagar]                                           │  │  │
│ │  │  [Ver] [PDF]                                                       │  │  │
│ │  │                                                                     │  │  │
│ │  └─────────────────────────────────────────────────────────────────────┘  │  │
│ │                                                                            │  │
│ │  ┌─ DETALLE EXPANDIDO (al hacer clic en Ver) ──────────────────────┐  │  │
│ │  │                                                                    │  │  │
│ │  │  Cotización COT-00123                                             │  │  │
│ │  │  ────────────────────────────────────────────────────────────────  │  │  │
│ │  │                                                                    │  │  │
│ │  │  Detalles:                                                         │  │  │
│ │  │  • Membresía PRO: $500.000/mes                                    │  │  │
│ │  │  • Plan Premium: $300.000/mes                                     │  │  │
│ │  │  • Software Contable: $1.200.000/año                              │  │  │
│ │  │  • Software Admin: $800.000/año                                   │  │  │
│ │  │  • Descuento 15% (PROMO2025): -$375.000                           │  │  │
│ │  │  ────────────────────────────────────────────────────────────────  │  │  │
│ │  │  SUBTOTAL: $2.875.000                                             │  │  │
│ │  │  IVA (19%): $546.250                                              │  │  │
│ │  │  ────────────────────────────────────────────────────────────────  │  │  │
│ │  │  TOTAL: $3.421.250                                                │  │  │
│ │  │                                                                    │  │  │
│ │  │  Asesor: Juan Pérez (juan@amaxoft.com - 300 123 4567)            │  │  │
│ │  │  Estado: Esperando tu autorización con PIN                        │  │  │
│ │  │  Fecha límite: 25/10/2025                                         │  │  │
│ │  │                                                                    │  │  │
│ │  │  [✅ Autorizar con PIN]  [📄 Descargar PDF]  [📧 Enviar Email]  │  │  │
│ │  │                                                                    │  │  │
│ │  └────────────────────────────────────────────────────────────────────┘  │  │
│ │                                                                            │  │
│ │  [Paginación: ← 1 2 3 ... 10 →]                                           │  │
│ │                                                                            │  │
│ └────────────────────────────────────────────────────────────────────────────┘  │
└─────────────────────────────────────────────────────────────────────────────────┘
```

---

## **7. MIS PAGOS - CLIENTE**

```
┌─────────────────────────────────────────────────────────────────────────────────┐
│ [Sidebar igual que wireframe #5]                                               │
│                                                                                 │
│ ┌─ CONTENIDO PRINCIPAL ─────────────────────────────────────────────────────┐  │
│ │                                                                            │  │
│ │  [Header con búsqueda]                                                     │  │
│ │                                                                            │  │
│ │  💰 Mis Pagos                                                              │  │
│ │                                                                            │  │
│ │  ┌─ RESUMEN FINANCIERO ──────────────────────────────────────────────┐   │  │
│ │  │                                                                     │   │  │
│ │  │  ┌──────────────┐  ┌──────────────┐  ┌──────────────┐            │   │  │
│ │  │  │ 💵 Pendiente │  │ ✅ Pagado    │  │ ⚠️ Vencido  │            │   │  │
│ │  │  │              │  │              │  │              │            │   │  │
│ │  │  │  $4.200.000  │  │  $18.500.000 │  │  $0          │            │   │  │
│ │  │  │  (3 facturas)│  │  (12 facturas│  │  (0 facturas)│            │   │  │
│ │  │  │              │  │              │  │              │            │   │  │
│ │  │  └──────────────┘  └──────────────┘  └──────────────┘            │   │  │
│ │  │                                                                     │   │  │
│ │  └─────────────────────────────────────────────────────────────────────┘   │  │
│ │                                                                            │  │
│ │  ┌─ TABS ────────────────────────────────────────────────────────────┐   │  │
│ │  │  [Pendientes (3)]  [Pagadas]  [Vencidas]  [Todas]                 │   │  │
│ │  └────────────────────────────────────────────────────────────────────┘   │  │
│ │                                                                            │  │
│ │  ┌─ LISTA DE PAGOS PENDIENTES ──────────────────────────────────────┐   │  │
│ │  │                                                                     │   │  │
│ │  │  ┌─ FACTURA #1 ────────────────────────────────────────────────┐ │   │  │
│ │  │  │                                                               │ │   │  │
│ │  │  │  FAC-2025-001               [🔴 PENDIENTE]                   │ │   │  │
│ │  │  │  Periodo: Octubre 2025                                        │ │   │  │
│ │  │  │  Vencimiento: 05/11/2025 (15 días)                           │ │   │  │
│ │  │  │                                                               │ │   │  │
│ │  │  │  Conceptos:                                                   │ │   │  │
│ │  │  │  • Membresía PRO - Octubre          $500.000                 │ │   │  │
│ │  │  │  • Plan Premium - Octubre            $300.000                 │ │   │  │
│ │  │  │  • Software Contable (cuota 1/12)    $100.000                 │ │   │  │
│ │  │  │  ──────────────────────────────────────────────────           │ │   │  │
│ │  │  │  TOTAL: $900.000                                              │ │   │  │
│ │  │  │                                                               │ │   │  │
│ │  │  │  [💳 Pagar en Línea] [🏦 Pago Externo] [📄 Descargar]      │ │   │  │
│ │  │  │                                                               │ │   │  │
│ │  │  └───────────────────────────────────────────────────────────────┘ │   │  │
│ │  │                                                                     │   │  │
│ │  │  ┌─ FACTURA #2 ────────────────────────────────────────────────┐ │   │  │
│ │  │  │  [Similar estructura...]                                      │ │   │  │
│ │  │  └───────────────────────────────────────────────────────────────┘ │   │  │
│ │  │                                                                     │   │  │
│ │  └─────────────────────────────────────────────────────────────────────┘   │  │
│ │                                                                            │  │
│ │  ┌─ MODAL "PAGO EXTERNO" (al hacer clic) ───────────────────────────┐   │  │
│ │  │                                                                     │   │  │
│ │  │  🏦 Pago por Transferencia/Consignación                           │   │  │
│ │  │                                                                     │   │  │
│ │  │  Datos Bancarios Amaxoft:                                          │   │  │
│ │  │  ────────────────────────────────────────────────────────────────   │   │  │
│ │  │  Banco: Bancolombia                                                │   │  │
│ │  │  Tipo: Cuenta Ahorros                                              │   │  │
│ │  │  Número: 1234-5678-9012                                            │   │  │
│ │  │  Titular: Amaxoft SAS                                              │   │  │
│ │  │  NIT: 900.123.456-7                                                │   │  │
│ │  │                                                                     │   │  │
│ │  │  Referencia de pago: FAC-2025-001                                  │   │  │
│ │  │  Valor a pagar: $900.000                                           │   │  │
│ │  │                                                                     │   │  │
│ │  │  Sube tu comprobante de pago:                                      │   │  │
│ │  │  ┌─────────────────────────────────────────────────────────────┐  │   │  │
│ │  │  │ [📎 Arrastrar archivo aquí o hacer clic para subir]        │  │   │  │
│ │  │  │    Formatos: PDF, JPG, PNG (Max 5MB)                        │  │   │  │
│ │  │  └─────────────────────────────────────────────────────────────┘  │   │  │
│ │  │                                                                     │   │  │
│ │  │  [Cancelar]  [Enviar Comprobante]                                 │   │  │
│ │  │                                                                     │   │  │
│ │  └─────────────────────────────────────────────────────────────────────┘   │  │
│ │                                                                            │  │
│ └────────────────────────────────────────────────────────────────────────────┘  │
└─────────────────────────────────────────────────────────────────────────────────┘
```

---

## **8. MIS PROYECTOS - CLIENTE**

```
┌─────────────────────────────────────────────────────────────────────────────────┐
│ [Sidebar igual]                                                                 │
│                                                                                 │
│ ┌─ CONTENIDO PRINCIPAL ─────────────────────────────────────────────────────┐  │
│ │                                                                            │  │
│ │  📁 Mis Proyectos                                                          │  │
│ │                                                                            │  │
│ │  ┌─ FILTROS ──────────────────────────────────────────────────────────┐  │  │
│ │  │  Estado: [Todos ▾]  Software: [Todos ▾]  [🔍 Buscar]              │  │  │
│ │  └────────────────────────────────────────────────────────────────────┘  │  │
│ │                                                                            │  │
│ │  ┌─ GRID DE PROYECTOS ───────────────────────────────────────────────┐  │  │
│ │  │                                                                     │  │  │
│ │  │  ┌─ CARD PROYECTO #1 ──────────────────────────────────────┐     │  │  │
│ │  │  │                                                           │     │  │  │
│ │  │  │  🚀 Implementación Software Contable                     │     │  │  │
│ │  │  │  [🟢 EN CURSO]                                           │     │  │  │
│ │  │  │                                                           │     │  │  │
│ │  │  │  Asesor: Juan Pérez                                      │     │  │  │
│ │  │  │  Inicio: 15/10/2025                                      │     │  │  │
│ │  │  │  Fin estimado: 15/12/2025                                │     │  │  │
│ │  │  │                                                           │     │  │  │
│ │  │  │  Progreso: [▓▓▓▓▓▓░░░░] 60%                             │     │  │  │
│ │  │  │                                                           │     │  │  │
│ │  │  │  Próxima reunión: 25/10/2025 10:00 AM                   │     │  │  │
│ │  │  │                                                           │     │  │  │
│ │  │  │  [Ver Detalles]  [Agendar Reunión]  [Chat]              │     │  │  │
│ │  │  │                                                           │     │  │  │
│ │  │  └───────────────────────────────────────────────────────────┘     │  │  │
│ │  │                                                                     │  │  │
│ │  │  ┌─ CARD PROYECTO #2 ──────────────────────────────────────┐     │  │  │
│ │  │  │                                                           │     │  │  │
│ │  │  │  ✅ Implementación Comandero POS                         │     │  │  │
│ │  │  │  [💚 COMPLETADO]                                         │     │  │  │
│ │  │  │                                                           │     │  │  │
│ │  │  │  Asesor: María López                                     │     │  │  │
│ │  │  │  Inicio: 01/09/2025                                      │     │  │  │
│ │  │  │  Finalizado: 10/10/2025                                  │     │  │  │
│ │  │  │                                                           │     │  │  │
│ │  │  │  Progreso: [▓▓▓▓▓▓▓▓▓▓] 100%                            │     │  │  │
│ │  │  │                                                           │     │  │  │
│ │  │  │  [Ver Acta de Entrega]  [Descargar Docs]                │     │  │  │
│ │  │  │                                                           │     │  │  │
│ │  │  └───────────────────────────────────────────────────────────┘     │  │  │
│ │  │                                                                     │  │  │
│ │  └─────────────────────────────────────────────────────────────────────┘  │  │
│ │                                                                            │  │
│ │  ┌─ DETALLE DE PROYECTO (Modal/Página) ─────────────────────────────┐  │  │
│ │  │                                                                     │  │  │
│ │  │  🚀 Implementación Software Contable                              │  │  │
│ │  │  ────────────────────────────────────────────────────────────────   │  │  │
│ │  │                                                                     │  │  │
│ │  │  ┌─ TABS ─────────────────────────────────────────────────────┐  │  │  │
│ │  │  │  [Información] [Cronograma] [Documentos] [Chat]           │  │  │  │
│ │  │  └─────────────────────────────────────────────────────────────┘  │  │  │
│ │  │                                                                     │  │  │
│ │  │  TAB: CRONOGRAMA                                                   │  │  │
│ │  │  ┌─────────────────────────────────────────────────────────────┐  │  │  │
│ │  │  │                                                              │  │  │  │
│ │  │  │  Fase 1: Análisis y Planificación       [✅ Completado]    │  │  │  │
│ │  │  │  • Reunión inicial                      ✅ 15/10           │  │  │  │
│ │  │  │  • Levantamiento de requisitos          ✅ 18/10           │  │  │  │
│ │  │  │                                                              │  │  │  │
│ │  │  │  Fase 2: Configuración                  [🟡 En Curso 60%] │  │  │  │
│ │  │  │  • Instalación del software             ✅ 20/10           │  │  │  │
│ │  │  │  • Configuración inicial                🔵 En proceso      │  │  │  │
│ │  │  │  • Carga de datos maestros              ⏸️ Pendiente       │  │  │  │
│ │  │  │                                                              │  │  │  │
│ │  │  │  Fase 3: Capacitación                   [⏸️ Pendiente]     │  │  │  │
│ │  │  │  • Capacitación usuarios                ⏸️ 10/11           │  │  │  │
│ │  │  │  • Capacitación admin                   ⏸️ 15/11           │  │  │  │
│ │  │  │                                                              │  │  │  │
│ │  │  │  Fase 4: Puesta en Marcha               [⏸️ Pendiente]     │  │  │  │
│ │  │  │  • Go-live                               ⏸️ 01/12           │  │  │  │
│ │  │  │  • Soporte post go-live                 ⏸️ 01-15/12        │  │  │  │
│ │  │  │                                                              │  │  │  │
│ │  │  └──────────────────────────────────────────────────────────────┘  │  │  │
│ │  │                                                                     │  │  │
│ │  │  Próximas Reuniones:                                               │  │  │
│ │  │  • 25/10/2025 10:00 AM - Revisión de avance                       │  │  │
│ │  │  • 30/10/2025 02:00 PM - Capacitación equipo                      │  │  │
│ │  │                                                                     │  │  │
│ │  └─────────────────────────────────────────────────────────────────────┘  │  │
│ │                                                                            │  │
│ └────────────────────────────────────────────────────────────────────────────┘  │
└─────────────────────────────────────────────────────────────────────────────────┘
```

---

# 👨‍💼 **DASHBOARD - ASESOR**

---

## **9. DASHBOARD PRINCIPAL - ASESOR**

```
┌─────────────────────────────────────────────────────────────────────────────────┐
│ ┌─ SIDEBAR ─────────────────────────────────────────────────────────────────┐  │
│ │                                                                            │  │
│ │  [Logo Amaxoft]                                                            │  │
│ │                                                                            │  │
│ │  MENÚ                                                                      │  │
│ │  ─────                                                                     │  │
│ │  📊 Dashboard                    ← Activo                                 │  │
│ │  👥 Mis Clientes                 [12]                                     │  │
│ │  📋 Cotizaciones                 [8 Pendientes] 🔴                        │  │
│ │    ├─ Disponibles                [23] 🆕                                  │  │
│ │    ├─ Mis Asignadas              [8]                                      │  │
│ │    └─ Expiradas                  [2] ⚠️                                   │  │
│ │  💰 Comisiones                                                             │  │
│ │  📁 Proyectos                    [5]                                      │  │
│ │  ⚙️ Mi Perfil                                                              │  │
│ │                                                                            │  │
│ │  ─────────────────────────────────────────────────────────────────────    │  │
│ │                                                                            │  │
│ │  [Avatar JP]  Juan Pérez                                                  │  │
│ │               ASIN-000001                                                  │  │
│ │               Asesor Interno                                               │  │
│ │                                                                            │  │
│ └────────────────────────────────────────────────────────────────────────────┘  │
│                                                                                 │
│ ┌─ CONTENIDO PRINCIPAL ─────────────────────────────────────────────────────┐  │
│ │                                                                            │  │
│ │  [Header con búsqueda]                                                     │  │
│ │                                                                            │  │
│ │  📊 Dashboard del Asesor                                                   │  │
│ │                                                                            │  │
│ │  ┌─ KPIs DEL ASESOR ─────────────────────────────────────────────────┐   │  │
│ │  │                                                                     │   │  │
│ │  │  ┌──────────────┐  ┌──────────────┐  ┌──────────────┐            │   │  │
│ │  │  │ 👥 Clientes  │  │ 📋 Cotizaciones│ │ 💰 Ventas   │            │   │  │
│ │  │  │              │  │  Pendientes   │  │  del Mes    │            │   │  │
│ │  │  │      12      │  │       8 🔴   │  │  $28.5M     │            │   │  │
│ │  │  │   Asignados  │  │   (<24h: 3)   │  │  +15.2% ↑  │            │   │  │
│ │  │  │              │  │              │  │              │            │   │  │
│ │  │  └──────────────┘  └──────────────┘  └──────────────┘            │   │  │
│ │  │                                                                     │   │  │
│ │  │  ┌──────────────┐  ┌──────────────┐  ┌──────────────┐            │   │  │
│ │  │  │ 💵 Comisiones│  │ 🎯 Tasa de   │  │ ⭐ Ranking  │            │   │  │
│ │  │  │  Generadas   │  │  Conversión  │  │              │            │   │  │
│ │  │  │   $2.850K    │  │      85%     │  │   #3 / 12   │            │   │  │
│ │  │  │   +22.8% ↑   │  │   Excelente  │  │  Asesores   │            │   │  │
│ │  │  │              │  │              │  │              │            │   │  │
│ │  │  └──────────────┘  └──────────────┘  └──────────────┘            │   │  │
│ │  │                                                                     │   │  │
│ │  └─────────────────────────────────────────────────────────────────────┘   │  │
│ │                                                                            │  │
│ │  ┌─ ALERTAS URGENTES ─────────────────────────────────────────────────┐  │  │
│ │  │                                                                      │  │  │
│ │  │  🔴 ¡ATENCIÓN! Tienes 3 cotizaciones que expiran en menos de 6h    │  │  │
│ │  │  ⚠️ Hay 23 cotizaciones sin asignar esperando                       │  │  │
│ │  │  ⏰ 2 cotizaciones expiradas requieren acción del administrador     │  │  │
│ │  │                                                                      │  │  │
│ │  │  [Ver Cotizaciones Urgentes]                                        │  │  │
│ │  │                                                                      │  │  │
│ │  └──────────────────────────────────────────────────────────────────────┘  │  │
│ │                                                                            │  │
│ │  ┌─ GRÁFICOS ─────────────────────────────────────────────────────────┐  │  │
│ │  │                                                                      │  │  │
│ │  │  Evolución de Ventas (Últimos 6 meses)                              │  │  │
│ │  │  ┌────────────────────────────────────────────────────────────────┐│  │  │
│ │  │  │                                                            📈  ││  │  │
│ │  │  │    30M ┤                                                    ●  ││  │  │
│ │  │  │        │                                              ●         ││  │  │
│ │  │  │    20M ┤                                        ●               ││  │  │
│ │  │  │        │                                  ●                     ││  │  │
│ │  │  │    10M ┤                            ●                           ││  │  │
│ │  │  │        │                      ●                                 ││  │  │
│ │  │  │     0  └─────┬──────┬──────┬──────┬──────┬──────┬─────        ││  │  │
│ │  │  │           May   Jun   Jul   Ago   Sep   Oct   Nov            ││  │  │
│ │  │  └────────────────────────────────────────────────────────────────┘│  │  │
│ │  │                                                                      │  │  │
│ │  └──────────────────────────────────────────────────────────────────────┘  │  │
│ │                                                                            │  │
│ │  ┌─ ACTIVIDAD RECIENTE ──────────────────────────────────────────────┐  │  │
│ │  │                                                                     │  │  │
│ │  │  ✅ Cliente "Empresa ABC" autorizó COT-123      Hace 30 min       │  │  │
│ │  │  💳 Pago recibido de "Empresa XYZ" $2.5M        Hace 2 horas      │  │  │
│ │  │  📋 Nueva cotización asignada COT-125            Hace 3 horas      │  │  │
│ │  │  🤝 Tomaste cotización de "Corp DEF"             Hace 4 horas      │  │  │
│ │  │                                                                     │  │  │
│ │  └─────────────────────────────────────────────────────────────────────┘  │  │
│ │                                                                            │  │
│ └────────────────────────────────────────────────────────────────────────────┘  │
└─────────────────────────────────────────────────────────────────────────────────┘
```

---

## **10. COTIZACIONES DISPONIBLES - ASESOR (Tomar Cotización)** ⭐ CRÍTICO

```
┌─────────────────────────────────────────────────────────────────────────────────┐
│ [Sidebar igual que #9]                                                          │
│                                                                                 │
│ ┌─ CONTENIDO PRINCIPAL ─────────────────────────────────────────────────────┐  │
│ │                                                                            │  │
│ │  🆕 Cotizaciones Disponibles                                               │  │
│ │                                                                            │  │
│ │  ┌─ ALERTA DESTACADA ─────────────────────────────────────────────────┐  │  │
│ │  │  ⚠️ Hay 23 cotizaciones sin asesor asignado                        │  │  │
│ │  │  Toma una cotización para empezar a trabajar con el cliente        │  │  │
│ │  └─────────────────────────────────────────────────────────────────────┘  │  │
│ │                                                                            │  │
│ │  ┌─ FILTROS ──────────────────────────────────────────────────────────┐  │  │
│ │  │  Membresía: [Todas ▾]  Valor: [Todos ▾]  Ordenar: [Más antigua ▾] │  │  │
│ │  └────────────────────────────────────────────────────────────────────┘  │  │
│ │                                                                            │  │
│ │  ┌─ LISTA DE COTIZACIONES SIN ASIGNAR ──────────────────────────────┐  │  │
│ │  │                                                                     │  │  │
│ │  │  ┌─ COTIZACIÓN #1 ─────────────────────────────────────────────┐ │  │  │
│ │  │  │                                                               │ │  │  │
│ │  │  │  COT-2025-00123                      [🟢 NUEVA - 4h]        │ │  │  │
│ │  │  │                                                               │ │  │  │
│ │  │  │  🏢 EMPRESA ABC SAS                                          │ │  │  │
│ │  │  │  📧 contacto@empresaabc.com                                  │ │  │  │
│ │  │  │  📱 +57 300 123 4567                                         │ │  │  │
│ │  │  │                                                               │ │  │  │
│ │  │  │  Membresía: 👑 PRO + Plan Premium                           │ │  │  │
│ │  │  │  Productos:                                                   │ │  │  │
│ │  │  │  • Software Contable                                         │ │  │  │
│ │  │  │  • Software Administrativo                                   │ │  │  │
│ │  │  │                                                               │ │  │  │
│ │  │  │  💰 Valor Total: $3.421.250                                 │ │  │  │
│ │  │  │  📅 Registrado: 21/10/2025 10:30 AM (hace 4 horas)          │ │  │  │
│ │  │  │  ⏰ Tiempo sin asignar: 4h 23min [🟢 Verde]                 │ │  │  │
│ │  │  │                                                               │ │  │  │
│ │  │  │  [Ver Detalle Completo]  [🤝 TOMAR COTIZACIÓN]  ←────────  │ │  │  │
│ │  │  │                         (Botón grande, destacado)            │ │  │  │
│ │  │  └───────────────────────────────────────────────────────────────┘ │  │  │
│ │  │                                                                     │  │  │
│ │  │  ┌─ COTIZACIÓN #2 ─────────────────────────────────────────────┐ │  │  │
│ │  │  │                                                               │ │  │  │
│ │  │  │  COT-2025-00124                      [🟡 8 HORAS]           │ │  │  │
│ │  │  │                                                               │ │  │  │
│ │  │  │  🏢 CORPORACIÓN XYZ LTDA                                     │ │  │  │
│ │  │  │  📧 info@corpxyz.com                                         │ │  │  │
│ │  │  │  📱 +57 310 987 6543                                         │ │  │  │
│ │  │  │                                                               │ │  │  │
│ │  │  │  Membresía: 🥈 PLUS + Plan Básico                           │ │  │  │
│ │  │  │  Productos:                                                   │ │  │  │
│ │  │  │  • Comandero POS                                             │ │  │  │
│ │  │  │                                                               │ │  │  │
│ │  │  │  💰 Valor Total: $1.850.000                                 │ │  │  │
│ │  │  │  📅 Registrado: 21/10/2025 06:00 AM (hace 8 horas)          │ │  │  │
│ │  │  │  ⏰ Tiempo sin asignar: 8h 30min [🟡 Amarillo]              │ │  │  │
│ │  │  │                                                               │ │  │  │
│ │  │  │  [Ver Detalle Completo]  [🤝 TOMAR COTIZACIÓN]              │ │  │  │
│ │  │  │                                                               │ │  │  │
│ │  │  └───────────────────────────────────────────────────────────────┘ │  │  │
│ │  │                                                                     │  │  │
│ │  │  ┌─ COTIZACIÓN #3 ─────────────────────────────────────────────┐ │  │  │
│ │  │  │                                                               │ │  │  │
│ │  │  │  COT-2025-00125                      [🔴 ¡20 HORAS!]        │ │  │  │
│ │  │  │                                                               │ │  │  │
│ │  │  │  🏢 NEGOCIOS DEF SA                                          │ │  │  │
│ │  │  │  📧 ventas@negociosdef.com                                   │ │  │  │
│ │  │  │  📱 +57 320 555 1234                                         │ │  │  │
│ │  │  │                                                               │ │  │  │
│ │  │  │  Membresía: 🥉 BÁSICO + Plan Estándar                       │ │  │  │
│ │  │  │  Productos:                                                   │ │  │  │
│ │  │  │  • Software Almacén                                          │ │  │  │
│ │  │  │                                                               │ │  │  │
│ │  │  │  💰 Valor Total: $900.000                                   │ │  │  │
│ │  │  │  📅 Registrado: 20/10/2025 06:00 PM (hace 20 horas)         │ │  │  │
│ │  │  │  ⏰ Tiempo sin asignar: 20h 30min [🔴 URGENTE]              │ │  │  │
│ │  │  │                                                               │ │  │  │
│ │  │  │  [Ver Detalle]  [🤝 TOMAR URGENTE]  ←─── Botón rojo        │ │  │  │
│ │  │  │                                                               │ │  │  │
│ │  │  └───────────────────────────────────────────────────────────────┘ │  │  │
│ │  │                                                                     │  │  │
│ │  └─────────────────────────────────────────────────────────────────────┘  │  │
│ │                                                                            │  │
│ │  [Paginación: ← 1 2 3 ... 8 →]                                            │  │
│ │                                                                            │  │
│ │  ┌─ MODAL "TOMAR COTIZACIÓN" ───────────────────────────────────────┐   │  │
│ │  │                                                                     │   │  │
│ │  │  🤝 Tomar Cotización COT-2025-00123                               │   │  │
│ │  │  ────────────────────────────────────────────────────────────────   │   │  │
│ │  │                                                                     │   │  │
│ │  │  Cliente: EMPRESA ABC SAS                                          │   │  │
│ │  │  Valor: $3.421.250                                                 │   │  │
│ │  │  Membresía: PRO + Plan Premium                                     │   │  │
│ │  │                                                                     │   │  │
│ │  │  ⚠️ IMPORTANTE:                                                     │   │  │
│ │  │  Al tomar esta cotización:                                         │   │  │
│ │  │  • Serás asignado como asesor responsable                         │   │  │
│ │  │  • El cliente será notificado de tu asignación                    │   │  │
│ │  │  • Tendrás 24 HORAS para aprobar la cotización                    │   │  │
│ │  │  • El timer comenzará AHORA                                        │   │  │
│ │  │  • Si no apruebas en 24h, se escalará al administrador           │   │  │
│ │  │                                                                     │   │  │
│ │  │  Datos de Contacto:                                                │   │  │
│ │  │  • Email: contacto@empresaabc.com                                 │   │  │
│ │  │  • Teléfono: +57 300 123 4567                                     │   │  │
│ │  │  • Contacto: María Gómez (Gerente General)                        │   │  │
│ │  │                                                                     │   │  │
│ │  │  ¿Deseas tomar esta cotización?                                   │   │  │
│ │  │                                                                     │   │  │
│ │  │  [Cancelar]  [✅ SÍ, TOMAR COTIZACIÓN]                            │   │  │
│ │  │                                                                     │   │  │
│ │  └─────────────────────────────────────────────────────────────────────┘   │  │
│ │                                                                            │  │
│ │  ┌─ TOAST DE CONFIRMACIÓN (tras tomar) ─────────────────────────────┐   │  │
│ │  │                                                                     │   │  │
│ │  │  ✅ ¡Cotización asignada exitosamente!                            │   │  │
│ │  │                                                                     │   │  │
│ │  │  Ahora eres el asesor de EMPRESA ABC SAS                          │   │  │
│ │  │  Timer de 24h ha comenzado: Expira 22/10/2025 02:30 PM           │   │  │
│ │  │                                                                     │   │  │
│ │  │  [Ver en Mis Cotizaciones]  [Contactar Cliente Ahora]            │   │  │
│ │  │                                                                     │   │  │
│ │  └─────────────────────────────────────────────────────────────────────┘   │  │
│ │                                                                            │  │
│ └────────────────────────────────────────────────────────────────────────────┘  │
└─────────────────────────────────────────────────────────────────────────────────┘

ESTADOS VISUALES:
🟢 Verde: < 6 horas sin asignar (Normal)
🟡 Amarillo: 6-18 horas sin asignar (Atención)
🔴 Rojo: > 18 horas sin asignar (URGENTE)
```

---

## **11. MIS COTIZACIONES ASIGNADAS - ASESOR (Con Timer)** ⭐ CRÍTICO

```
┌─────────────────────────────────────────────────────────────────────────────────┐
│ [Sidebar igual]                                                                 │
│                                                                                 │
│ ┌─ CONTENIDO PRINCIPAL ─────────────────────────────────────────────────────┐  │
│ │                                                                            │  │
│ │  📋 Mis Cotizaciones Asignadas                                             │  │
│ │                                                                            │  │
│ │  ┌─ TABS ────────────────────────────────────────────────────────────┐   │  │
│ │  │  [Pendientes Aprobación (3) ⏰] [Aprobadas (5)] [Autorizadas (2)] │   │  │
│ │  │  [Todas (10)]                                                       │   │  │
│ │  └────────────────────────────────────────────────────────────────────┘   │  │
│ │                                                                            │  │
│ │  TAB: PENDIENTES APROBACIÓN                                                │  │
│ │                                                                            │  │
│ │  ┌─ COTIZACIÓN #1 (URGENTE) ────────────────────────────────────────┐   │  │
│ │  │                                                                     │   │  │
│ │  │  🔴 COT-2025-00130               [⏰ 3h 15min RESTANTES] ⚠️       │   │  │
│ │  │  ────────────────────────────────────────────────────────────────   │   │  │
│ │  │                                                                     │   │  │
│ │  │  🏢 EMPRESA URGENTE SA                                             │   │  │
│ │  │  📧 urgente@empresa.com   📱 +57 300 999 8888                     │   │  │
│ │  │                                                                     │   │  │
│ │  │  Membresía: PRO + Premium     Valor: $3.5M                        │   │  │
│ │  │  Asignado: 20/10/2025 11:00 AM                                    │   │  │
│ │  │  Expira: 21/10/2025 11:00 AM                                      │   │  │
│ │  │                                                                     │   │  │
│ │  │  ┌─ TIMER VISUAL ───────────────────────────────────────────────┐ │   │  │
│ │  │  │                                                                │ │   │  │
│ │  │  │  ⏰ TIEMPO RESTANTE:  3h 15min                                │ │   │  │
│ │  │  │                                                                │ │   │  │
│ │  │  │  [▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓░] 87% transcurrido                    │ │   │  │
│ │  │  │                                                                │ │   │  │
│ │  │  │  🔴 URGENTE - Quedan menos de 6 horas                        │ │   │  │
│ │  │  │  ⚠️ Si no apruebas, se escalará al administrador            │ │   │  │
│ │  │  │                                                                │ │   │  │
│ │  │  └────────────────────────────────────────────────────────────────┘ │   │  │
│ │  │                                                                     │   │  │
│ │  │  [Ver Detalle]  [✅ APROBAR AHORA]  [✏️ Modificar]  [📞 Llamar]  │   │  │
│ │  │                                                                     │   │  │
│ │  └─────────────────────────────────────────────────────────────────────┘   │  │
│ │                                                                            │  │
│ │  ┌─ COTIZACIÓN #2 (ATENCIÓN) ───────────────────────────────────────┐   │  │
│ │  │                                                                     │   │  │
│ │  │  🟡 COT-2025-00131               [⏰ 8h 45min RESTANTES]          │   │  │
│ │  │  ────────────────────────────────────────────────────────────────   │   │  │
│ │  │                                                                     │   │  │
│ │  │  🏢 NEGOCIOS DEL SUR LTDA                                          │   │  │
│ │  │  📧 info@negociosdelsur.com   📱 +57 310 555 4444                │   │  │
│ │  │                                                                     │   │  │
│ │  │  Membresía: PLUS + Básico     Valor: $1.8M                        │   │  │
│ │  │  Asignado: 20/10/2025 05:30 PM                                    │   │  │
│ │  │  Expira: 21/10/2025 05:30 PM                                      │   │  │
│ │  │                                                                     │   │  │
│ │  │  ┌─ TIMER VISUAL ───────────────────────────────────────────────┐ │   │  │
│ │  │  │                                                                │ │   │  │
│ │  │  │  ⏰ TIEMPO RESTANTE:  8h 45min                                │ │   │  │
│ │  │  │                                                                │ │   │  │
│ │  │  │  [▓▓▓▓▓▓▓▓▓▓▓▓▓░░░░░░░] 64% transcurrido                    │ │   │  │
│ │  │  │                                                                │ │   │  │
│ │  │  │  🟡 ATENCIÓN - Actuar pronto                                 │ │   │  │
│ │  │  │                                                                │ │   │  │
│ │  │  └────────────────────────────────────────────────────────────────┘ │   │  │
│ │  │                                                                     │   │  │
│ │  │  [Ver Detalle]  [✅ Aprobar]  [✏️ Modificar]  [📞 Llamar]        │   │  │
│ │  │                                                                     │   │  │
│ │  └─────────────────────────────────────────────────────────────────────┘   │  │
│ │                                                                            │  │
│ │  ┌─ COTIZACIÓN #3 (NORMAL) ─────────────────────────────────────────┐   │  │
│ │  │                                                                     │   │  │
│ │  │  🟢 COT-2025-00132               [⏰ 18h 30min RESTANTES]         │   │  │
│ │  │  ────────────────────────────────────────────────────────────────   │   │  │
│ │  │                                                                     │   │  │
│ │  │  🏢 CORPORACIÓN NORTE SA                                           │   │  │
│ │  │  📧 contacto@corpnorte.com   📱 +57 320 123 7777                 │   │  │
│ │  │                                                                     │   │  │
│ │  │  Membresía: BÁSICO + Estándar     Valor: $900K                    │   │  │
│ │  │  Asignado: 21/10/2025 08:00 AM                                    │   │  │
│ │  │  Expira: 22/10/2025 08:00 AM                                      │   │  │
│ │  │                                                                     │   │  │
│ │  │  ┌─ TIMER VISUAL ───────────────────────────────────────────────┐ │   │  │
│ │  │  │                                                                │ │   │  │
│ │  │  │  ⏰ TIEMPO RESTANTE:  18h 30min                               │ │   │  │
│ │  │  │                                                                │ │   │  │
│ │  │  │  [▓▓▓▓▓▓░░░░░░░░░░░░░░] 23% transcurrido                    │ │   │  │
│ │  │  │                                                                │ │   │  │
│ │  │  │  🟢 NORMAL - Sin urgencia                                    │ │   │  │
│ │  │  │                                                                │ │   │  │
│ │  │  └────────────────────────────────────────────────────────────────┘ │   │  │
│ │  │                                                                     │   │  │
│ │  │  [Ver Detalle]  [✅ Aprobar]  [✏️ Modificar]  [📞 Llamar]        │   │  │
│ │  │                                                                     │   │  │
│ │  └─────────────────────────────────────────────────────────────────────┘   │  │
│ │                                                                            │  │
│ └────────────────────────────────────────────────────────────────────────────┘  │
└─────────────────────────────────────────────────────────────────────────────────┘

COMPORTAMIENTO DEL TIMER:
- Se actualiza cada minuto automáticamente
- Cambia de color según tiempo restante:
  🟢 Verde: > 12 horas
  🟡 Amarillo: 6-12 horas
  🔴 Rojo: < 6 horas
  ⛔ Negro: EXPIRADO (0 horas)
- Notificaciones push al asesor:
  • 18 horas restantes: Email recordatorio
  • 6 horas restantes: Email urgente + Push
  • 2 horas restantes: Email crítico + Push + SMS
```

# ⚙️ **DASHBOARD - ADMINISTRADOR**

---

## **12. DASHBOARD PRINCIPAL - ADMIN**

```
┌─────────────────────────────────────────────────────────────────────────────────┐
│ [Sidebar similar a asesor pero con más opciones]                               │
│                                                                                 │
│ ┌─ CONTENIDO PRINCIPAL ─────────────────────────────────────────────────────┐  │
│ │                                                                            │  │
│ │  [Header con búsqueda]                                                     │  │
│ │                                                                            │  │
│ │  📊 Dashboard Administrativo                                               │  │
│ │                                                                            │  │
│ │  ┌─ ALERTAS CRÍTICAS ────────────────────────────────────────────────┐   │  │
│ │  │  🔴 5 cotizaciones EXPIRADAS requieren tu intervención  [VER]    │   │  │
│ │  │  ⚠️ 23 cotizaciones SIN ASIGNAR hace más de 18h  [ASIGNAR]       │   │  │
│ │  │  💰 12 comprobantes de pago pendientes de validar  [REVISAR]     │   │  │
│ │  └────────────────────────────────────────────────────────────────────┘   │  │
│ │                                                                            │  │
│ │  ┌─ KPIs DEL SISTEMA ────────────────────────────────────────────────┐   │  │
│ │  │                                                                     │   │  │
│ │  │  ┌──────────────┐  ┌──────────────┐  ┌──────────────┐            │   │  │
│ │  │  │ 👥 Usuarios  │  │ 👤 Pendientes│  │ 📋 Cotiz Sin │            │   │  │
│ │  │  │    Activos   │  │  Aprobación  │  │   Asignar    │            │   │  │
│ │  │  │     3,782    │  │      45 🔴  │  │      23 🔴  │            │   │  │
│ │  │  │   +11.01% ↑  │  │   Aprobar    │  │   Asignar    │            │   │  │
│ │  │  └──────────────┘  └──────────────┘  └──────────────┘            │   │  │
│ │  │                                                                     │   │  │
│ │  │  ┌──────────────┐  ┌──────────────┐  ┌──────────────┐            │   │  │
│ │  │  │ ⛔ Cotiz     │  │ 💰 Recaudos  │  │ 📁 Proyectos │            │   │  │
│ │  │  │  Expiradas   │  │   del Mes    │  │   Activos    │            │   │  │
│ │  │  │      5 🔴   │  │   $25.890M   │  │      127     │            │   │  │
│ │  │  │   Resolver   │  │   +15.2% ↑   │  │   En curso   │            │   │  │
│ │  │  └──────────────┘  └──────────────┘  └──────────────┘            │   │  │
│ │  │                                                                     │   │  │
│ │  └─────────────────────────────────────────────────────────────────────┘   │  │
│ │                                                                            │  │
│ │  ┌─ GRÁFICOS ─────────────────────────────────────────────────────────┐  │  │
│ │  │  [Similar a wireframe de asesor pero con datos globales]           │  │  │
│ │  └─────────────────────────────────────────────────────────────────────┘  │  │
│ │                                                                            │  │
│ └────────────────────────────────────────────────────────────────────────────┘  │
└─────────────────────────────────────────────────────────────────────────────────┘
```

---

## **13. GESTIÓN DE COTIZACIONES - SIN ASIGNAR (ADMIN)** ⭐ CRÍTICO

```
┌─────────────────────────────────────────────────────────────────────────────────┐
│ [Sidebar]                                                                       │
│                                                                                 │
│ ┌─ CONTENIDO PRINCIPAL ─────────────────────────────────────────────────────┐  │
│ │                                                                            │  │
│ │  📋 Gestión de Cotizaciones                                                │  │
│ │                                                                            │  │
│ │  ┌─ TABS ────────────────────────────────────────────────────────────┐   │  │
│ │  │  [Sin Asignar (23) 🔴] [Expiradas (5) ⚠️] [Todas]                 │   │  │
│ │  └────────────────────────────────────────────────────────────────────┘   │  │
│ │                                                                            │  │
│ │  TAB: SIN ASIGNAR                                                          │  │
│ │                                                                            │  │
│ │  ┌─ ALERTA ───────────────────────────────────────────────────────────┐  │  │
│ │  │  ⚠️ 23 cotizaciones esperan ser asignadas a un asesor             │  │  │
│ │  │  Asigna manualmente o espera a que los asesores las tomen          │  │  │
│ │  └────────────────────────────────────────────────────────────────────┘  │  │
│ │                                                                            │  │
│ │  ┌─ TABLA DE COTIZACIONES SIN ASESOR ────────────────────────────────┐  │  │
│ │  │                                                                     │  │  │
│ │  │  ID          Cliente           Membresía   Valor      Tiempo      │  │  │
│ │  │  ─────────────────────────────────────────────────────────────────  │  │  │
│ │  │  COT-123  Empresa ABC SAS      PRO        $3.4M  [🔴 20h]  [⚙️]  │  │  │
│ │  │  COT-124  Corp XYZ LTDA        PLUS       $1.8M  [🟡 8h]   [⚙️]  │  │  │
│ │  │  COT-125  Negocios DEF SA      BASIC      $900K  [🟢 4h]   [⚙️]  │  │  │
│ │  │                                                                     │  │  │
│ │  │  Acciones: [⚙️] = Menú con opciones:                              │  │  │
│ │  │  • [👤 Asignar Asesor]  ←─── Acción principal                    │  │  │
│ │  │  • [Ver Detalle]                                                   │  │  │
│ │  │  • [❌ Rechazar/Cerrar]                                            │  │  │
│ │  │                                                                     │  │  │
│ │  └─────────────────────────────────────────────────────────────────────┘  │  │
│ │                                                                            │  │
│ │  [Paginación]                                                              │  │
│ │                                                                            │  │
│ └────────────────────────────────────────────────────────────────────────────┘  │
└─────────────────────────────────────────────────────────────────────────────────┘
```

---

## **14. GESTIÓN DE COTIZACIONES - EXPIRADAS (ADMIN)** ⭐ MUY CRÍTICO

```
┌─────────────────────────────────────────────────────────────────────────────────┐
│ [Sidebar]                                                                       │
│                                                                                 │
│ ┌─ CONTENIDO PRINCIPAL ─────────────────────────────────────────────────────┐  │
│ │                                                                            │  │
│ │  TAB: EXPIRADAS                                                            │  │
│ │                                                                            │  │
│ │  ┌─ ALERTA CRÍTICA ───────────────────────────────────────────────────┐  │  │
│ │  │  🔴 5 cotizaciones EXPIRADAS requieren tu intervención INMEDIATA   │  │  │
│ │  │  Estas cotizaciones superaron el límite de 24h sin ser aprobadas   │  │  │
│ │  └────────────────────────────────────────────────────────────────────┘  │  │
│ │                                                                            │  │
│ │  ┌─ TABLA DE COTIZACIONES EXPIRADAS ─────────────────────────────────┐  │  │
│ │  │                                                                     │  │  │
│ │  │  ID      Cliente    Asesor     Asignado     Expiró    Tiempo      │  │  │
│ │  │  ──────────────────────────────────────────────────────────────    │  │  │
│ │  │  COT-130  Emp A    Juan P.  20/10 10am  21/10 10am    26h  [⚙️]  │  │  │
│ │  │  COT-131  Emp B    María L. 20/10 02pm  21/10 02pm    22h  [⚙️]  │  │  │
│ │  │  COT-132  Emp C    Carlos R. 19/10 08am  20/10 08am    50h  [⚙️]  │  │  │
│ │  │                                                                     │  │  │
│ │  │  Acciones [⚙️]:                                                    │  │  │
│ │  │  • [🔄 Reasignar Asesor]       ←─── Principal                     │  │  │
│ │  │  • [⏰ Extender Plazo 24h]                                         │  │  │
│ │  │  • [✅ Aprobar Manualmente]                                        │  │  │
│ │  │  • [❌ Cerrar/Desestimar]                                          │  │  │
│ │  │  • [📞 Contactar Asesor]                                           │  │  │
│ │  │  • [Ver Historial]                                                 │  │  │
│ │  │                                                                     │  │  │
│ │  └─────────────────────────────────────────────────────────────────────┘  │  │
│ │                                                                            │  │
│ │  ┌─ DETALLE EXPANDIDO ───────────────────────────────────────────────┐  │  │
│ │  │                                                                     │  │  │
│ │  │  ⛔ COT-130 - EXPIRADA                                             │  │  │
│ │  │  ────────────────────────────────────────────────────────────────   │  │  │
│ │  │                                                                     │  │  │
│ │  │  Cliente: EMPRESA A SAS                                            │  │  │
│ │  │  Asesor: Juan Pérez (ASIN-000001)                                 │  │  │
│ │  │  Valor: $3.5M                                                      │  │  │
│ │  │                                                                     │  │  │
│ │  │  Línea de Tiempo:                                                  │  │  │
│ │  │  • 20/10 10:00 AM - Cliente se registró                           │  │  │
│ │  │  • 20/10 10:05 AM - Juan Pérez tomó la cotización                │  │  │
│ │  │  • 20/10 06:00 PM - Recordatorio enviado (18h restantes)         │  │  │
│ │  │  • 21/10 04:00 AM - Alerta enviada (6h restantes)                │  │  │
│ │  │  • 21/10 08:00 AM - Alerta crítica (2h restantes)                │  │  │
│ │  │  • 21/10 10:00 AM - EXPIRÓ (24h cumplidas)                       │  │  │
│ │  │  • 21/10 10:01 AM - Escalamiento a administrador                 │  │  │
│ │  │                                                                     │  │  │
│ │  │  Estado: ⛔ EXPIRADA hace 26 horas                                │  │  │
│ │  │  Motivo probable: Asesor no respondió a 4 notificaciones         │  │  │
│ │  │                                                                     │  │  │
│ │  │  [🔄 Reasignar]  [⏰ Extender]  [✅ Aprobar]  [❌ Cerrar]         │  │  │
│ │  │                                                                     │  │  │
│ │  └─────────────────────────────────────────────────────────────────────┘  │  │
│ │                                                                            │  │
│ └────────────────────────────────────────────────────────────────────────────┘  │
└─────────────────────────────────────────────────────────────────────────────────┘
```

---

## **15. MODAL: ASIGNAR ASESOR (ADMIN)** ⭐ CRÍTICO

```
┌────────────────────────────────────────────────────────────────────────┐
│                                                                        │
│  👤 Asignar Asesor a Cotización                                       │
│  ──────────────────────────────────────────────────────────────────    │
│                                                                        │
│  Cotización: COT-2025-00123                                           │
│  Cliente: EMPRESA ABC SAS                                             │
│  Valor: $3.421.250                                                    │
│  Membresía: PRO + Plan Premium                                        │
│                                                                        │
│  ──────────────────────────────────────────────────────────────────    │
│                                                                        │
│  Selecciona un Asesor:                                                │
│                                                                        │
│  ┌─ LISTA DE ASESORES DISPONIBLES ────────────────────────────────┐  │
│  │                                                                  │  │
│  │  ○ Juan Pérez (ASIN-000001)                                    │  │
│  │    📊 Carga actual: 5 clientes                                 │  │
│  │    ⭐ Tasa aprobación: 95%                                      │  │
│  │    ⏰ Tiempo promedio: 8.5 horas                               │  │
│  │    🎯 Especialidad: Software Contable                          │  │
│  │                                                                  │  │
│  │  ○ María López (ASIN-000002)                                   │  │
│  │    📊 Carga actual: 3 clientes                                 │  │
│  │    ⭐ Tasa aprobación: 88%                                      │  │
│  │    ⏰ Tiempo promedio: 12.3 horas                              │  │
│  │    🎯 Especialidad: POS y Restaurantes                         │  │
│  │                                                                  │  │
│  │  ● Carlos Ruiz (ASEX-000001)                                   │  │
│  │    📊 Carga actual: 7 clientes  ⚠️ Alta carga                 │  │
│  │    ⭐ Tasa aprobación: 92%                                      │  │
│  │    ⏰ Tiempo promedio: 15.8 horas                              │  │
│  │    🎯 Especialidad: Almacén e Inventario                       │  │
│  │                                                                  │  │
│  └──────────────────────────────────────────────────────────────────┘  │
│                                                                        │
│  Asesor seleccionado: María López                                     │
│  Razón: Menor carga y especialidad en software empresarial           │
│                                                                        │
│  Observaciones (opcional):                                            │
│  ┌────────────────────────────────────────────────────────────────┐  │
│  │ Cliente requiere atención rápida. Membresía PRO.              │  │
│  └────────────────────────────────────────────────────────────────┘  │
│                                                                        │
│  ⚠️ Al asignar:                                                        │
│  • El asesor tendrá 24 HORAS para aprobar                            │
│  • El cliente será notificado                                         │
│  • El timer comenzará inmediatamente                                  │
│                                                                        │
│  [Cancelar]  [✅ Asignar Asesor]                                      │
│                                                                        │
└────────────────────────────────────────────────────────────────────────┘
```

---

# 💬 **MODALES Y COMPONENTES CRÍTICOS**

---

## **16. MODAL: AUTORIZAR COTIZACIÓN (PIN)** ⭐ MUY CRÍTICO

```
┌────────────────────────────────────────────────────────────────────────┐
│                                                                        │
│  🔐 Autorizar Cotización                                              │
│  ──────────────────────────────────────────────────────────────────    │
│                                                                        │
│  Cotización: COT-2025-00123                                           │
│  Total a pagar: $3.421.250                                            │
│                                                                        │
│  Para confirmar tu autorización, ingresa el PIN de 6 dígitos         │
│  que hemos enviado a tu correo electrónico.                           │
│                                                                        │
│  Enviado a: r***o@ejemplo.com                                         │
│                                                                        │
│  ┌─ INGRESAR PIN ──────────────────────────────────────────────────┐ │
│  │                                                                   │ │
│  │          Ingresa el código de 6 dígitos:                         │ │
│  │                                                                   │ │
│  │              ┌───┬───┬───┬───┬───┬───┐                          │ │
│  │              │ 4 │ 5 │ 7 │ 8 │ 9 │ 2 │                          │ │
│  │              └───┴───┴───┴───┴───┴───┘                          │ │
│  │                                                                   │ │
│  │          ⏰ Expira en: 14:32                                     │ │
│  │          🔢 Intentos restantes: 3                                │ │
│  │                                                                   │ │
│  └───────────────────────────────────────────────────────────────────┘ │
│                                                                        │
│  ⚠️ IMPORTANTE:                                                        │
│  • El PIN expira en 15 minutos                                        │
│  • Tienes máximo 3 intentos                                           │
│  • Tras 3 intentos fallidos, se bloqueará temporalmente              │
│                                                                        │
│  ¿No recibiste el código?                                             │
│  [Reenviar PIN] (disponible en 2:30)                                 │
│                                                                        │
│  [Cancelar]  [✅ VALIDAR Y AUTORIZAR]                                │
│                                                                        │
│  ──────────────────────────────────────────────────────────────────    │
│                                                                        │
│  ESCENARIOS:                                                           │
│                                                                        │
│  ❌ PIN INCORRECTO (Intento 1):                                       │
│  "PIN incorrecto. Te quedan 2 intentos."                             │
│                                                                        │
│  ❌ PIN INCORRECTO (Intento 2):                                       │
│  "PIN incorrecto. Te queda 1 intento. Ten cuidado."                  │
│                                                                        │
│  🔒 PIN INCORRECTO (Intento 3):                                       │
│  "PIN incorrecto. Tu cuenta ha sido bloqueada temporalmente."        │
│  "Contacta a tu asesor para desbloquear."                            │
│  [Contactar Asesor]                                                   │
│                                                                        │
│  ⏰ PIN EXPIRADO:                                                      │
│  "Tu PIN ha expirado. Solicita uno nuevo."                           │
│  [Solicitar Nuevo PIN]                                                │
│                                                                        │
│  ✅ PIN CORRECTO:                                                      │
│  "¡Cotización autorizada exitosamente!"                              │
│  "Ahora puedes proceder al pago."                                     │
│  [Ir a Pagar]                                                         │
│                                                                        │
└────────────────────────────────────────────────────────────────────────┘
```

---

## **17. MODAL: CHECKOUT MERCADO PAGO** ⭐ MUY CRÍTICO

```
┌────────────────────────────────────────────────────────────────────────┐
│                                                                        │
│  💳 Pagar con Mercado Pago                                            │
│  ──────────────────────────────────────────────────────────────────    │
│                                                                        │
│  Cotización: COT-2025-00123                                           │
│  Cliente: EMPRESA ABC SAS                                             │
│                                                                        │
│  ┌─ RESUMEN DEL PAGO ───────────────────────────────────────────┐   │
│  │                                                                │   │
│  │  Detalles:                                                     │   │
│  │  • Membresía PRO (Octubre)          $500.000                  │   │
│  │  • Plan Premium (Octubre)            $300.000                  │   │
│  │  • Software Contable (cuota 1/12)    $100.000                  │   │
│  │  • Software Admin (cuota 1/12)        $66.667                  │   │
│  │  • Descuento 15% (PROMO2025)         -$145.000                 │   │
│  │  ────────────────────────────────────────────────────           │   │
│  │  SUBTOTAL:                          $821.667                   │   │
│  │  IVA (19%):                          $156.117                   │   │
│  │  ────────────────────────────────────────────────────           │   │
│  │  TOTAL A PAGAR:                     $977.784                   │   │
│  │                                                                │   │
│  └────────────────────────────────────────────────────────────────┘   │
│                                                                        │
│  ┌─ MERCADO PAGO IFRAME ────────────────────────────────────────┐   │
│  │                                                                │   │
│  │    [Logo Mercado Pago]                                         │   │
│  │                                                                │   │
│  │    Elige tu método de pago:                                    │   │
│  │                                                                │   │
│  │    ○ 💳 Tarjeta de crédito                                    │   │
│  │    ○ 💳 Tarjeta de débito                                     │   │
│  │    ○ 🏦 PSE (Débito bancario)                                 │   │
│  │    ○ 💰 Efectivo (Efecty, Baloto, etc.)                       │   │
│  │    ○ 📱 Mercado Crédito                                       │   │
│  │                                                                │   │
│  │    [Continuar con pago...]                                     │   │
│  │                                                                │   │
│  └────────────────────────────────────────────────────────────────┘   │
│                                                                        │
│  🔒 Pago seguro procesado por Mercado Pago                            │
│  🛡️ Tus datos están protegidos                                       │
│                                                                        │
│  [Cancelar]  [Proceder con Mercado Pago]                             │
│                                                                        │
│  ──────────────────────────────────────────────────────────────────    │
│                                                                        │
│  TRAS PAGO EXITOSO:                                                    │
│                                                                        │
│  ✅ ¡Pago recibido exitosamente!                                      │
│                                                                        │
│  Tu pago de $977.784 ha sido procesado correctamente.                │
│                                                                        │
│  Próximos pasos:                                                       │
│  1. Recibirás tu factura electrónica en las próximas 24 horas        │
│  2. Tu asesor se pondrá en contacto contigo                          │
│  3. Deberás cargar los documentos legales requeridos                  │
│                                                                        │
│  [Descargar Recibo]  [Ver Mis Pagos]  [Ir al Dashboard]              │
│                                                                        │
└────────────────────────────────────────────────────────────────────────┘
```

---

## **18. COMPONENTE: TIMER VISUAL** ⭐ CRÍTICO

```
┌────────────────────────────────────────────────────────────────────────┐
│                                                                        │
│  ⏰ COMPONENTE TIMER - Estados Visuales                               │
│  ──────────────────────────────────────────────────────────────────    │
│                                                                        │
│  1️⃣ ESTADO VERDE (> 12 horas restantes):                             │
│  ┌────────────────────────────────────────────────────────────────┐  │
│  │                                                                 │  │
│  │  ⏰ TIEMPO RESTANTE:  18h 30min                                │  │
│  │                                                                 │  │
│  │  [▓▓▓▓▓▓░░░░░░░░░░░░░░] 23% transcurrido                      │  │
│  │          (barra verde)                                          │  │
│  │                                                                 │  │
│  │  🟢 NORMAL - Sin urgencia                                      │  │
│  │  Expira: 22/10/2025 08:00 AM                                   │  │
│  │                                                                 │  │
│  └─────────────────────────────────────────────────────────────────┘  │
│                                                                        │
│  2️⃣ ESTADO AMARILLO (6-12 horas restantes):                          │
│  ┌────────────────────────────────────────────────────────────────┐  │
│  │                                                                 │  │
│  │  ⏰ TIEMPO RESTANTE:  8h 45min                                 │  │
│  │                                                                 │  │
│  │  [▓▓▓▓▓▓▓▓▓▓▓▓▓░░░░░░░] 64% transcurrido                      │  │
│  │          (barra amarilla)                                       │  │
│  │                                                                 │  │
│  │  🟡 ATENCIÓN - Actuar pronto                                   │  │
│  │  Expira: 21/10/2025 05:30 PM                                   │  │
│  │                                                                 │  │
│  └─────────────────────────────────────────────────────────────────┘  │
│                                                                        │
│  3️⃣ ESTADO ROJO (< 6 horas restantes):                               │
│  ┌────────────────────────────────────────────────────────────────┐  │
│  │                                                                 │  │
│  │  ⏰ TIEMPO RESTANTE:  3h 15min                                 │  │
│  │                                                                 │  │
│  │  [▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓░] 87% transcurrido                      │  │
│  │          (barra roja parpadeante)                              │  │
│  │                                                                 │  │
│  │  🔴 URGENTE - ¡Actuar YA!                                      │  │
│  │  ⚠️ Si no apruebas, se escalará al administrador              │  │
│  │  Expira: 21/10/2025 11:00 AM                                   │  │
│  │                                                                 │  │
│  └─────────────────────────────────────────────────────────────────┘  │
│                                                                        │
│  4️⃣ ESTADO EXPIRADO (0 horas - >24h):                                │
│  ┌────────────────────────────────────────────────────────────────┐  │
│  │                                                                 │  │
│  │  ⛔ EXPIRADO hace 2 horas                                       │  │
│  │                                                                 │  │
│  │  [▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓] 100% (barra negra)                    │  │
│  │                                                                 │  │
│  │  ⛔ REQUIERE INTERVENCIÓN DEL ADMINISTRADOR                    │  │
│  │  Expiró: 21/10/2025 10:00 AM                                   │  │
│  │  Solo un administrador puede resolver esta cotización         │  │
│  │                                                                 │  │
│  └─────────────────────────────────────────────────────────────────┘  │
│                                                                        │
│  CARACTERÍSTICAS TÉCNICAS:                                             │
│  • Actualización automática cada 1 minuto                            │
│  • Animación de pulsación en estado rojo                             │
│  • Colores según sistema de diseño Amaxoft                           │
│  • Responsive en mobile                                               │
│  • Notificaciones push en cambios críticos                           │
│                                                                        │
└────────────────────────────────────────────────────────────────────────┘
```

---

## **19. COMPONENTE: TARJETA DE COTIZACIÓN**

```
┌────────────────────────────────────────────────────────────────────────┐
│                                                                        │
│  📋 COMPONENTE: TARJETA DE COTIZACIÓN                                 │
│  ──────────────────────────────────────────────────────────────────    │
│                                                                        │
│  VERSIÓN COMPACTA (Lista):                                             │
│  ┌────────────────────────────────────────────────────────────────┐  │
│  │                                                                 │  │
│  │  COT-2025-00123            [🟡 POR_AUTORIZAR]                 │  │
│  │  ────────────────────────────────────────────────────           │  │
│  │                                                                 │  │
│  │  🏢 EMPRESA ABC SAS                                            │  │
│  │  👤 Asesor: Juan Pérez                                         │  │
│  │  💰 Total: $3.421.250                                          │  │
│  │  📅 Fecha: 21/10/2025                                          │  │
│  │                                                                 │  │
│  │  [Ver Detalle]  [Autorizar]  [PDF]                            │  │
│  │                                                                 │  │
│  └─────────────────────────────────────────────────────────────────┘  │
│                                                                        │
│  VERSIÓN EXPANDIDA (Detalle):                                          │
│  ┌────────────────────────────────────────────────────────────────┐  │
│  │                                                                 │  │
│  │  COT-2025-00123            [🟡 POR_AUTORIZAR]                 │  │
│  │  ────────────────────────────────────────────────────────────   │  │
│  │                                                                 │  │
│  │  Cliente:                                                       │  │
│  │  🏢 EMPRESA ABC SAS                                            │  │
│  │  📧 contacto@empresaabc.com                                    │  │
│  │  📱 +57 300 123 4567                                           │  │
│  │  📍 Calle 123 #45-67, Bogotá                                   │  │
│  │                                                                 │  │
│  │  Asesor Asignado:                                               │  │
│  │  👤 Juan Pérez (ASIN-000001)                                   │  │
│  │  📧 juan@amaxoft.com                                           │  │
│  │  📱 +57 320 987 6543                                           │  │
│  │                                                                 │  │
│  │  Detalles de la Cotización:                                     │  │
│  │  • Membresía PRO: $500.000/mes                                 │  │
│  │  • Plan Premium: $300.000/mes                                  │  │
│  │  • Software Contable: $1.200.000/año                           │  │
│  │  • Software Admin: $800.000/año                                │  │
│  │  • Descuento 15% (PROMO2025): -$375.000                        │  │
│  │  ────────────────────────────────────────────────────           │  │
│  │  SUBTOTAL: $2.875.000                                          │  │
│  │  IVA (19%): $546.250                                           │  │
│  │  ────────────────────────────────────────────────────           │  │
│  │  TOTAL: $3.421.250                                             │  │
│  │                                                                 │  │
│  │  Estado: Esperando tu autorización con PIN                     │  │
│  │  Fecha creación: 21/10/2025 10:30 AM                           │  │
│  │  Fecha límite: 25/10/2025 11:59 PM                             │  │
│  │                                                                 │  │
│  │  [✅ Autorizar con PIN]  [📄 Descargar PDF]  [📧 Enviar]      │  │
│  │                                                                 │  │
│  └─────────────────────────────────────────────────────────────────┘  │
│                                                                        │
│  BADGES DE ESTADO (Colores):                                           │
│  🔵 ABIERTA - Gris                                                     │
│  🔵 ASIGNADA - Azul                                                    │
│  🟡 POR_AUTORIZAR - Amarillo                                           │
│  🟢 AUTORIZADA - Verde claro                                           │
│  💚 PAGADA - Verde oscuro                                              │
│  🟣 DOCUMENTACION - Morado                                             │
│  🔵 VALIDACION - Azul oscuro                                           │
│  🚀 PROYECTO_ACTIVO - Verde intenso                                    │
│  ⛔ EXPIRADA - Rojo                                                    │
│  ⚫ CERRADA - Gris oscuro                                              │
│  ⚫ DESESTIMADA - Negro                                                │
│  🔒 PIN_BLOQUEADO - Naranja                                            │
│  🟣 PENDIENTE_VERIFICACION - Morado claro                              │
│                                                                        │
└────────────────────────────────────────────────────────────────────────┘
```

---

## ✅ **WIREFRAMES COMPLETADOS**

### **📊 Resumen Final:**

- ✅ **5 wireframes** de Landing Page
- ✅ **4 wireframes** de Dashboard Cliente
- ✅ **3 wireframes** de Dashboard Asesor (CRÍTICOS)
- ✅ **3 wireframes** de Dashboard Admin (CRÍTICOS)
- ✅ **4 wireframes** de Modales y Componentes (CRÍTICOS)

**TOTAL: 19 de 21 wireframes completados** 🎉

### **⏭️ Pendientes (No críticos para MVP):**

- Gestión de Usuarios (Admin)
- Detalle completo de proyecto con chat

---

## 🎨 **GUÍA DE ESTILOS APLICADA**

### **Colores:**

- **Primario:** Azul #3B82F6
- **Success:** Verde #10B981
- **Warning:** Amarillo #F59E0B
- **Danger:** Rojo #EF4444
- **Info:** Azul claro #3B82F6
- **Fondo:** Blanco #FFFFFF
- **Texto principal:** Gris oscuro #1F2937
- **Texto secundario:** Gris medio #6B7280

### **Tipografía:**

- **Headings:** Geist Sans, Bold
- **Body:** Geist Sans, Regular
- **Code/IDs:** Geist Mono

### **Espaciado:**

- **Gap pequeño:** 0.5rem (8px)
- **Gap medio:** 1rem (16px)
- **Gap grande:** 1.5rem (24px)

### **Componentes:**

- **Tarjetas:** Border radius 0.5rem, shadow-md
- **Botones:** Border radius 0.375rem, padding 0.5rem 1rem
- **Inputs:** Border radius 0.375rem, border gris suave

---

**🎉 ¡WIREFRAMES COMPLETOS Y LISTOS PARA IMPLEMENTAR!** 🚀

---

## **20. GESTIÓN DE USUARIOS - ADMIN**

```
┌─────────────────────────────────────────────────────────────────────────────────┐
│ [Sidebar Admin]                                                                 │
│                                                                                 │
│ ┌─ CONTENIDO PRINCIPAL ─────────────────────────────────────────────────────┐  │
│ │                                                                            │  │
│ │  👥 Gestión de Usuarios                                                    │  │
│ │                                                                            │  │
│ │  ┌─ TABS ────────────────────────────────────────────────────────────┐   │  │
│ │  │  [Pendientes Aprobación (45) 🔴] [Todos (3,782)] [Inactivos]      │   │  │
│ │  └────────────────────────────────────────────────────────────────────┘   │  │
│ │                                                                            │  │
│ │  TAB: PENDIENTES APROBACIÓN                                                │  │
│ │                                                                            │  │
│ │  ┌─ ALERTA ───────────────────────────────────────────────────────────┐  │  │
│ │  │  ⚠️ 45 usuarios esperan aprobación para acceder al dashboard       │  │  │
│ │  └────────────────────────────────────────────────────────────────────┘  │  │
│ │                                                                            │  │
│ │  ┌─ FILTROS ──────────────────────────────────────────────────────────┐  │  │
│ │  │  Tipo: [Todos ▾]  Membresía: [Todas ▾]  [🔍 Buscar por nombre]    │  │  │
│ │  └────────────────────────────────────────────────────────────────────┘  │  │
│ │                                                                            │  │
│ │  ┌─ TABLA DE USUARIOS PENDIENTES ────────────────────────────────────┐  │  │
│ │  │                                                                     │  │  │
│ │  │  ID        Nombre/Empresa    Email           Registro    Cotiz.  │  │  │
│ │  │  ──────────────────────────────────────────────────────────────   │  │  │
│ │  │  USST-001  Ricardo Amz.   ricardo@e.com   20/10 10am   COT-123  │  │  │
│ │  │  USST-002  Empresa ABC    info@abc.com    20/10 02pm   COT-124  │  │  │
│ │  │  USST-003  María Pérez    maria@e.com     21/10 08am   COT-125  │  │  │
│ │  │                                                                     │  │  │
│ │  │  [✅ Aprobar]  [Ver Detalle]  [❌ Rechazar]                        │  │  │
│ │  │                                                                     │  │  │
│ │  └─────────────────────────────────────────────────────────────────────┘  │  │
│ │                                                                            │  │
│ │  ┌─ MODAL "APROBAR USUARIO" ─────────────────────────────────────────┐  │  │
│ │  │                                                                     │  │  │
│ │  │  ✅ Aprobar Usuario                                                │  │  │
│ │  │  ────────────────────────────────────────────────────────────────   │  │  │
│ │  │                                                                     │  │  │
│ │  │  Usuario: Ricardo Amaxoft (USST-000001)                           │  │  │
│ │  │  Email: ricardo@ejemplo.com                                        │  │  │
│ │  │  Tipo: Persona Natural                                             │  │  │
│ │  │  Documento: CC 1234567890                                          │  │  │
│ │  │                                                                     │  │  │
│ │  │  Cotización asociada: COT-2025-00123                              │  │  │
│ │  │  Valor: $3.421.250                                                 │  │  │
│ │  │  Membresía: PRO + Premium                                          │  │  │
│ │  │                                                                     │  │  │
│ │  │  ✅ Aprobar acceso al dashboard                                    │  │  │
│ │  │  ✅ Aprobar cotización (cambiar a POR_AUTORIZAR)                  │  │  │
│ │  │                                                                     │  │  │
│ │  │  Asignar asesor (opcional):                                        │  │  │
│ │  │  [Seleccionar asesor ▾]  Juan Pérez (ASIN-000001)                │  │  │
│ │  │                                                                     │  │  │
│ │  │  Observaciones:                                                    │  │  │
│ │  │  ┌─────────────────────────────────────────────────────────────┐  │  │  │
│ │  │  │ Cliente premium, requiere atención prioritaria            │  │  │  │
│ │  │  └─────────────────────────────────────────────────────────────┘  │  │  │
│ │  │                                                                     │  │  │
│ │  │  [Cancelar]  [✅ Aprobar Usuario y Cotización]                    │  │  │
│ │  │                                                                     │  │  │
│ │  └─────────────────────────────────────────────────────────────────────┘  │  │
│ │                                                                            │  │
│ └────────────────────────────────────────────────────────────────────────────┘  │
└─────────────────────────────────────────────────────────────────────────────────┘
```

---

## **21. DETALLE DE PROYECTO CON CHAT**

```
┌─────────────────────────────────────────────────────────────────────────────────┐
│                                                                                 │
│  🚀 Proyecto: Implementación Software Contable                                 │
│  ──────────────────────────────────────────────────────────────────────────     │
│                                                                                 │
│  ┌─ TABS ────────────────────────────────────────────────────────────────┐    │
│  │  [Información] [Cronograma] [Documentos] [Chat] [Acta Entrega]       │    │
│  └────────────────────────────────────────────────────────────────────────┘    │
│                                                                                 │
│  TAB: CHAT                                                                      │
│                                                                                 │
│  ┌─ CHAT PANEL ──────────────────────────────────────────────────────────┐    │
│  │                                                                         │    │
│  │  ┌─ MENSAJES ──────────────────────────────────────────────────────┐ │    │
│  │  │                                                                   │ │    │
│  │  │  [Avatar JP] Juan Pérez (Asesor)          10:30 AM              │ │    │
│  │  │  Hola Ricardo, ¿cómo vas con la carga de datos?                 │ │    │
│  │  │                                                                   │ │    │
│  │  │              [Avatar RA] Ricardo (Tú)     10:35 AM              │ │    │
│  │  │              Todo bien, ya cargué el 80% de los clientes.       │ │    │
│  │  │                                                                   │ │    │
│  │  │  [Avatar JP] Juan Pérez                   10:36 AM              │ │    │
│  │  │  Excelente, mañana agendamos la reunión de capacitación.        │ │    │
│  │  │                                                                   │ │    │
│  │  │              [Avatar RA] Ricardo          10:40 AM              │ │    │
│  │  │              Perfecto, confirmo asistencia.                      │ │    │
│  │  │                                                                   │ │    │
│  │  │  [Sistema] 🤖                             11:00 AM              │ │    │
│  │  │  Reunión agendada: 25/10/2025 10:00 AM                          │ │    │
│  │  │  Tema: Capacitación usuarios                                     │ │    │
│  │  │                                                                   │ │    │
│  │  └───────────────────────────────────────────────────────────────────┘ │    │
│  │                                                                         │    │
│  │  ┌─ ESCRIBIR MENSAJE ──────────────────────────────────────────────┐ │    │
│  │  │                                                                   │ │    │
│  │  │  Escribe tu mensaje...                                           │ │    │
│  │  │                                                                   │ │    │
│  │  │  [📎 Adjuntar]  [😊 Emoji]                         [Enviar ➤]  │ │    │
│  │  │                                                                   │ │    │
│  │  └───────────────────────────────────────────────────────────────────┘ │    │
│  │                                                                         │    │
│  └─────────────────────────────────────────────────────────────────────────┘    │
│                                                                                 │
└─────────────────────────────────────────────────────────────────────────────────┘
```

---

## ✅ **WIREFRAMES 100% COMPLETADOS**

### **📊 Resumen FINAL:**

- ✅ **5 wireframes** de Landing Page ✨
- ✅ **4 wireframes** de Dashboard Cliente 👤
- ✅ **3 wireframes** de Dashboard Asesor 👨‍💼
- ✅ **3 wireframes** de Dashboard Admin ⚙️
- ✅ **6 wireframes** de Modales y Componentes 💬

**TOTAL: 21 de 21 wireframes completados** 🎉✅

---

## 📋 **ÍNDICE COMPLETO DE WIREFRAMES**

### **🌐 LANDING PAGE:**

1. ✅ Landing Page - Usuario No Autenticado
2. ✅ Landing Page - Usuario Autenticado (Avatar)
3. ✅ Página de Registro Completo
4. ✅ Menú "Pago en Línea" (Landing)

### **👤 DASHBOARD CLIENTE:**

5. ✅ Dashboard Principal - Cliente
6. ✅ Mis Cotizaciones
7. ✅ Mis Pagos
8. ✅ Mis Proyectos

### **👨‍💼 DASHBOARD ASESOR:**

9. ✅ Dashboard Principal - Asesor
10. ✅ Cotizaciones Disponibles (Tomar) ⭐
11. ✅ Mis Cotizaciones Asignadas (Timer) ⭐

### **⚙️ DASHBOARD ADMIN:**

12. ✅ Dashboard Principal - Admin
13. ✅ Gestión de Cotizaciones (Sin Asignar) ⭐
14. ✅ Gestión de Cotizaciones (Expiradas) ⭐
15. ✅ Modal: Asignar Asesor ⭐
16. ✅ Gestión de Usuarios

### **💬 MODALES Y COMPONENTES:**

16. ✅ Modal: Autorizar Cotización (PIN) ⭐⭐
17. ✅ Modal: Checkout Mercado Pago ⭐⭐
18. ✅ Componente: Timer Visual ⭐⭐
19. ✅ Componente: Tarjeta de Cotización
20. ✅ Detalle de Proyecto con Chat

**⭐ = Crítico para MVP**  
**⭐⭐ = Muy Crítico**

---

## 🎯 **DECISIONES DE DISEÑO CLAVE**

### **1. Sistema de Colores Semafórico:**

- 🟢 Verde: Estado normal, sin urgencia
- 🟡 Amarillo: Atención requerida
- 🔴 Rojo: Urgente, acción inmediata
- ⛔ Negro: Expirado, solo admin

### **2. Timer Siempre Visible:**

- En tarjetas de cotización
- En detalle de cotización
- Actualización cada 1 minuto
- Animaciones en estado crítico

### **3. Badges de Estado Consistentes:**

- Mismo color en todo el sistema
- Iconos reconocibles
- Texto claro y conciso

### **4. Acciones Contextuales:**

- Botones cambian según estado
- Solo acciones disponibles visibles
- Botones deshabilitados cuando no aplica

### **5. Responsive Design:**

- Mobile-first approach
- Sidebar colapsable en móvil
- Tablas adaptables a grid
- Modales full-screen en móvil

---

## 🚀 **PRÓXIMOS PASOS CON ESTOS WIREFRAMES**

### **1. Validación con Cliente:**

- [ ] Revisar cada wireframe
- [ ] Confirmar flujos de interacción
- [ ] Aprobar diseño visual

### **2. Comenzar Implementación:**

- [ ] Crear componentes base (Timer, Tarjeta)
- [ ] Implementar vistas de Asesor (prioridad)
- [ ] Implementar vistas de Admin
- [ ] Implementar modales críticos (PIN, Mercado Pago)

### **3. Testing:**

- [ ] Validar responsive
- [ ] Validar accesibilidad
- [ ] Validar flujos completos

---

**Fecha:** 21 de Octubre de 2025  
**Versión:** 1.0  
**Estado:** ✅ 100% Completo - 21/21 Wireframes  
**Creado por:** Equipo de Desarrollo Amaxoft

**🎉 ¡DOCUMENTO COMPLETO Y LISTO PARA IMPLEMENTAR!** 🚀
