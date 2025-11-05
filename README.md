# 🚀 Amaxoft - Módulo Administrativo

Un sistema completo de gestión administrativa con tienda en línea y pasarela de pagos, construido con tecnologías modernas y siguiendo las mejores prácticas de desarrollo.

## 📋 Tabla de Contenidos

- [🛠️ Stack Tecnológico](#🛠️-stack-tecnológico)
- [🏗️ Arquitectura del Proyecto](#🏗️-arquitectura-del-proyecto)
- [📁 Estructura de Archivos](#📁-estructura-de-archivos)
- [🚀 Instalación y Configuración](#🚀-instalación-y-configuración)
- [📋 Scripts Disponibles](#📋-scripts-disponibles)
- [🧩 Componentes Principales](#🧩-componentes-principales)
- [🗄️ Base de Datos](#🗄️-base-de-datos)
- [🛍️ Productos y Servicios](#🛍️-productos-y-servicios)
- [💎 Planes de Membresía](#💎-planes-de-membresía)
- [🔧 Configuración](#🔧-configuración)
- [📚 Documentación para Desarrolladores](#📚-documentación-para-desarrolladores)

## 🛠️ Stack Tecnológico

### Frontend
- **Next.js 15** - Framework React con App Router
- **TypeScript** - Tipado estático para mayor seguridad
- **Tailwind CSS** - Framework CSS utilitario
- **Shadcn UI** - Componentes reutilizables y accesibles
- **Framer Motion** - Animaciones fluidas y profesionales

### Backend & Base de Datos
- **PostgreSQL** - Base de datos relacional robusta
- **Prisma ORM** - ORM moderno para TypeScript
- **Supabase** - Backend como servicio para autenticación

### Estado Global & Validación
- **Zustand** - Estado global ligero y eficiente
- **Zod** - Validación de esquemas y tipos

### Testing & Quality
- **Jest** - Framework de testing
- **Testing Library** - Testing de componentes React
- **ESLint** - Linting y calidad de código

## 🏗️ Arquitectura del Proyecto

El proyecto sigue una arquitectura modular y escalable:

```
┌─────────────────┐    ┌─────────────────┐    ┌─────────────────┐
│   Frontend      │    │   Estado Global │    │   Base de Datos │
│   (Next.js)     │◄──►│   (Zustand)     │◄──►│   (PostgreSQL)  │
│                 │    │                 │    │                 │
│ • Componentes   │    │ • Auth Store    │    │ • Prisma ORM    │
│ • Páginas       │    │ • Cart Store    │    │ • Supabase      │
│ • Layouts       │    │ • UI Store      │    │ • Migrations    │
└─────────────────┘    └─────────────────┘    └─────────────────┘
```

## 📁 Estructura de Archivos

```
src/
├── app/                     # App Router de Next.js
│   ├── (auth)/             # Rutas de autenticación
│   ├── (dashboard)/        # Rutas del dashboard admin
│   ├── (landing)/          # Rutas de landing page
│   └── api/                # API routes
│
├── components/             # Componentes reutilizables
│   ├── ui/                # Componentes base (Shadcn UI)
│   ├── auth/              # Componentes de autenticación
│   ├── dashboard/         # Componentes del dashboard
│   ├── landing/           # Componentes de landing page
│   └── shop/              # Componentes de e-commerce
│
├── lib/                    # Utilidades y configuraciones
│   ├── prisma.ts          # Cliente de Prisma
│   └── utils.ts           # Utilidades generales
│
├── stores/                # Stores de Zustand
│   ├── auth-store.ts      # Estado de autenticación
│   └── cart-store.ts      # Estado del carrito
│
├── types/                 # Tipos TypeScript
│   └── index.ts           # Tipos centralizados
│
├── hooks/                 # Custom hooks
├── utils/                 # Funciones utilitarias
├── services/              # Servicios externos
├── validations/           # Esquemas de Zod
└── constants/             # Constantes del proyecto
```

## 🚀 Instalación y Configuración

### 1. Prerrequisitos

- Node.js 18+ 
- npm o yarn
- PostgreSQL
- Cuenta de Supabase

### 2. Clonar e instalar

```bash
git clone <repository-url>
cd amaxoft
npm install
```

### 3. Configurar variables de entorno

```bash
cp env.example .env.local
```

Edita `.env.local` con tus credenciales:

```env
# Base de Datos
DATABASE_URL="postgresql://user:password@localhost:5432/amaxoft_db"

# Supabase
# Base de datos Neon (Vercel)
DATABASE_URL="postgresql://neondb_owner:password@ep-shy-night-adsnwd3x-pooler.c-2.us-east-1.aws.neon.tech/neondb?sslmode=require"
POSTGRES_PRISMA_URL="postgresql://neondb_owner:password@ep-shy-night-adsnwd3x-pooler.c-2.us-east-1.aws.neon.tech/neondb?connect_timeout=15&sslmode=require"

# Pasarelas de Pago
STRIPE_SECRET_KEY="your-stripe-secret-key"
NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY="your-stripe-publishable-key"

MERCADOPAGO_ACCESS_TOKEN="your-mercadopago-access-token"
NEXT_PUBLIC_MERCADOPAGO_PUBLIC_KEY="your-mercadopago-public-key"

# Resend Email Service
RESEND_API_KEY="re_7ja6J9XK_JpUkevarVqPCADnADtvfZx6e"
RESEND_FROM_EMAIL="noreply@updates.amaxoft.com"
RESEND_FROM_NAME="Amaxoft"
```

**📧 Sistema de Emails:**
- Configurado con Resend para envío automático de emails
- Emails desde: `noreply@updates.amaxoft.com` (dominio verificado)
- Tipos de emails: confirmación de cuenta, cotizaciones, PIN, alertas
- Ver guía completa: [CONFIGURACION_RESEND_VERCEL.md](CONFIGURACION_RESEND_VERCEL.md)

### 4. Configurar la base de datos

```bash
# Generar el cliente de Prisma
npm run db:generate

# Ejecutar las migraciones
npm run db:migrate

# (Opcional) Ejecutar el seed de datos
npm run db:seed
```

### 5. Iniciar el servidor de desarrollo

```bash
npm run dev
```

El proyecto estará disponible en `http://localhost:3000`

## 📋 Scripts Disponibles

```bash
# Desarrollo
npm run dev              # Servidor de desarrollo con Turbopack
npm run build            # Build para producción
npm run start            # Servidor de producción

# Base de datos
npm run db:generate      # Generar cliente Prisma
npm run db:push          # Sincronizar esquema con DB
npm run db:migrate       # Ejecutar migraciones
npm run db:studio        # Abrir Prisma Studio
npm run db:seed          # Ejecutar seed de datos

# Testing
npm run test             # Ejecutar tests
npm run test:watch       # Tests en modo watch
npm run test:coverage    # Reporte de cobertura

# Linting
npm run lint             # Ejecutar ESLint
```

## 🧩 Componentes Principales

### Landing Page Completa

#### AmaxoftLandingPage
```typescript
import AmaxoftLandingPage from '@/components/landing/AmaxoftLandingPage'

<AmaxoftLandingPage onLoginClick={handleLogin} />
```
Componente principal que integra toda la landing page con navegación, carrusel de anuncios, secciones de servicios y membresías.

#### Header
```typescript
import Header from '@/components/landing/Header'

<Header onLoginClick={handleLogin} onNavigate={scrollToSection} />
```
Header premium con logo animado, navegación responsive, selector de idioma y efectos de scroll.

#### AdvertisementCarousel
```typescript
import AdvertisementCarousel from '@/components/landing/AdvertisementCarousel'

<AdvertisementCarousel />
```
Carrusel automático con anuncios de productos principales (POS Restaurantes, Contabilidad, Nómina, POS Farmacias, Facturación).

#### MembershipSection
```typescript
import MembershipSection from '@/components/landing/MembershipSection'

<MembershipSection />
```
Sección de planes de membresía con modal detallado (Standard, Premium, Gold) y especificaciones completas.

#### HeroSection
```typescript
import { HeroSection } from '@/components/landing/hero-section'

<HeroSection />
```
Sección principal con título, descripción y CTAs.

#### FeaturesSection  
```typescript
import { FeaturesSection } from '@/components/landing/features-section'

<FeaturesSection 
  features={customFeatures}
  showCTA={true}
/>
```
Muestra características del producto en grid.

#### Navbar
```typescript
import { Navbar } from '@/components/landing/navbar'

<Navbar />
```
Navegación principal responsive con menú móvil.

### Características de la Landing Page

#### 🎨 Diseño Premium
- **Gradientes y Efectos Visuales**: Fondos con gradientes complejos y patrones SVG animados
- **Animaciones Fluidas**: Transiciones suaves con Framer Motion en todos los elementos
- **Responsive Design**: Adaptación perfecta a todos los dispositivos
- **Efectos de Scroll**: Animaciones que se activan al hacer scroll

#### 🚀 Funcionalidades Principales
- **Carrusel de Anuncios**: Rotación automática de productos principales
- **Sección de Servicios Premium**: Implementación Express, Soporte Platinum, Capacitación Elite
- **Planes de Membresía**: Modal detallado con especificaciones completas
- **Navegación Inteligente**: Scroll suave entre secciones
- **Selector de Idioma**: Soporte para español e inglés

#### 📱 Componentes Interactivos
- **Header Dinámico**: Cambia de apariencia al hacer scroll
- **Logo Animado**: Hexágono con gradientes y efectos hover
- **Modales Detallados**: Información completa de planes y servicios
- **Efectos Hover**: Interacciones visuales en todos los elementos

### Componentes UI Base

Todos los componentes UI están construidos con Shadcn UI y son completamente personalizables:

```typescript
import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'
import { Input } from '@/components/ui/input'

<Button variant="default" size="lg">
  Botón Principal
</Button>
```

## 🗄️ Base de Datos

### Modelos Principales

- **User** - Usuarios del sistema con roles
- **Product** - Productos del catálogo
- **Category** - Categorías de productos
- **Order** - Órdenes de compra
- **OrderItem** - Items individuales de órdenes
- **Payment** - Transacciones de pago
- **Review** - Reseñas de productos
- **Address** - Direcciones de envío

## 🛍️ Productos y Servicios

### Soluciones Empresariales Principales

#### 🍽️ Sistema POS Restaurantes
- **Control Inteligente de Mesas**: Gestión avanzada de ocupación y rotación
- **Inventario con IA**: Predicción automática de stock y alertas inteligentes
- **Analytics Avanzado**: Métricas en tiempo real de ventas y rendimiento
- **Integración Cloud**: Sincronización automática multi-dispositivo

#### 📊 Contabilidad Empresarial
- **Automatización Total**: Procesamiento automático de transacciones
- **Cumplimiento Fiscal**: Garantía de cumplimiento con regulaciones locales
- **Reportes Ejecutivos**: Dashboards personalizados para toma de decisiones
- **Auditoría Digital**: Trazabilidad completa de todas las operaciones

#### 👥 Sistema de Nómina
- **Cálculo Automático**: Procesamiento automático de salarios y prestaciones
- **Prestaciones Inteligentes**: Gestión automática de beneficios sociales
- **Compliance Laboral**: Cumplimiento automático de regulaciones laborales
- **Portal Empleados**: Acceso directo para consultas y trámites

#### 💊 POS Farmacias
- **Control de Vencimientos**: Alertas automáticas de caducidad
- **Recetas Digitales**: Gestión electrónica de prescripciones médicas
- **Trazabilidad Total**: Seguimiento completo del ciclo de vida de medicamentos
- **Alertas Inteligentes**: Notificaciones automáticas de stock y vencimientos

#### 📄 Facturación Electrónica
- **Certificación SENIAT**: Cumplimiento total con regulaciones venezolanas
- **Envío Automático**: Distribución automática de facturas electrónicas
- **Archivo Digital**: Almacenamiento seguro y permanente de documentos
- **API Completa**: Integración con sistemas externos y ERP

### Relaciones

```sql
User ||--o{ Order : places
User ||--o{ Review : writes
User ||--o{ Address : has

Product ||--o{ OrderItem : contains
Product ||--o{ Review : receives
Category ||--o{ Product : contains

Order ||--o{ OrderItem : includes
Order ||--|| Payment : has
Order ||--|| Address : ships_to
```

## 💎 Planes de Membresía

### Plan Standard - $29/mes
**Ideal para Pequeñas Empresas**
- Dashboard intuitivo y fácil de usar
- Gestión básica de inventario
- Reportes mensuales automatizados
- Integración con herramientas básicas
- Backup automático semanal
- Acceso móvil completo
- **Implementación en 24 horas**
- **Capacitación básica incluida**

### Plan Premium - $79/mes ⭐ **Más Popular**
**Diseñado para Empresas en Crecimiento**
- Dashboard personalizable con widgets
- Gestión avanzada de inventario y ventas
- Reportes en tiempo real con BI
- API completa para integraciones
- Backup automático diario
- Aplicaciones móviles nativas
- Automatización de procesos
- Gestión de roles y permisos
- **Implementación express en 12 horas**
- **Soporte prioritario 24/7**

### Plan Gold - $149/mes
**Solución Enterprise Completa**
- Dashboard enterprise con IA integrada
- Gestión completa multi-sucursal
- Analytics predictivos con ML
- API enterprise sin límites
- Backup en tiempo real multi-región
- Suite móvil completa personalizada
- Automatización avanzada con IA
- Gestión enterprise de usuarios
- Módulos personalizados
- Integración con sistemas legacy
- **Implementación VIP en 6 horas**
- **Account Manager dedicado**
- **SLA garantizado 99.99%**

## 🔧 Configuración

### Tipos TypeScript

Todos los tipos están centralizados en `src/types/index.ts`:

```typescript
// Ejemplo de uso
import type { User, Product, Feature } from '@/types'

const user: User = {
  id: '1',
  email: 'user@example.com',
  name: 'Usuario',
  role: 'USER',
  // ...
}
```

### Constantes

Las constantes del proyecto están en `src/constants/index.ts`:

```typescript
import { SITE_CONFIG, LANDING_FEATURES } from '@/constants'

// Configuración del sitio
console.log(SITE_CONFIG.name) // "Amaxoft"

// Características para la landing page
const features = LANDING_FEATURES
```

### Stores de Estado

```typescript
// Auth Store
import { useAuthStore } from '@/stores/auth-store'

const { user, login, logout } = useAuthStore()

// Cart Store  
import { useCartStore } from '@/stores/cart-store'

const { items, addItem, removeItem } = useCartStore()
```

## 📚 Documentación para Desarrolladores

### 📖 Documentación Adicional

- **[GUIA_VALIDACION_PRE_DEPLOYMENT.md](GUIA_VALIDACION_PRE_DEPLOYMENT.md)** - ⚠️ **CRÍTICO**: Guía obligatoria antes de hacer push
- **[CONFIGURACION_RESEND_VERCEL.md](CONFIGURACION_RESEND_VERCEL.md)** - Configuración completa de emails con Resend
- **[DEPLOYMENT.md](DEPLOYMENT.md)** - Guía de despliegue en GitHub y Vercel
- **[PLAN_COMPLETO_SISTEMA_AMAXOFT.md](PLAN_COMPLETO_SISTEMA_AMAXOFT.md)** - Plan maestro del sistema completo
- **[PROJECT_GUIDE.md](PROJECT_GUIDE.md)** - Guía completa del proyecto

### Convenciones de Código

1. **Componentes**: PascalCase (`HeroSection.tsx`)
2. **Archivos**: kebab-case (`hero-section.tsx`)
3. **Variables**: camelCase (`userName`)
4. **Constantes**: UPPER_SNAKE_CASE (`SITE_CONFIG`)

### Estructura de Componentes

```typescript
// =============================================================================
// COMPONENT NAME
// =============================================================================
// Descripción del componente y su propósito

'use client' // Si es necesario

import { ... }

interface ComponentProps {
  // Props tipadas
}

export function Component({ ...props }: ComponentProps) {
  return (
    // JSX
  )
}

// Exportaciones adicionales si es necesario
export { SubComponent }
```

### Patrones de Animación

Usar las configuraciones predefinidas:

```typescript
import { ANIMATION_CONFIG } from '@/constants'

<motion.div
  initial={ANIMATION_CONFIG.variants.fadeIn.initial}
  animate={ANIMATION_CONFIG.variants.fadeIn.animate}
  transition={{ duration: ANIMATION_CONFIG.durations.normal }}
>
  Content
</motion.div>
```

### Testing

```typescript
// Ejemplo de test
import { render, screen } from '@testing-library/react'
import { HeroSection } from '@/components/landing/hero-section'

describe('HeroSection', () => {
  it('renders main heading', () => {
    render(<HeroSection />)
    expect(screen.getByRole('heading', { level: 1 })).toBeInTheDocument()
  })
})
```

## 🤝 Contribución

1. Fork el proyecto
2. Crea una rama para tu feature (`git checkout -b feature/AmazingFeature`)
3. Commit tus cambios (`git commit -m 'Add some AmazingFeature'`)
4. Push a la rama (`git push origin feature/AmazingFeature`)
5. Abre un Pull Request

## 📄 Licencia

Este proyecto está bajo la Licencia MIT. Ver el archivo `LICENSE` para más detalles.

---

**Desarrollado con ❤️ por el equipo de Amaxoft**#   F o r c e   d e p l o y m e n t   -   1 0 / 1 6 / 2 0 2 5   1 4 : 5 6 : 5 7 
 
 