# 📋 Guía del Proyecto AMAXOFT - Sistema de Membresías y E-commerce

## 🎯 **Visión General del Proyecto**

**AMAXOFT** es una plataforma de software empresarial que ofrece soluciones de gestión administrativa, contable y de punto de venta (POS) para empresas de diferentes tamaños. El proyecto incluye una landing page profesional y un sistema completo de membresías con cotizaciones personalizadas.

---

## 🏗️ **Arquitectura del Proyecto**

### **Stack Tecnológico**

- **Frontend**: Next.js 14, React 18, TypeScript
- **Styling**: Tailwind CSS, Shadcn UI
- **Animaciones**: Framer Motion
- **Base de Datos**: PostgreSQL con Prisma ORM
- **Autenticación**: Supabase Auth
- **Deployment**: Vercel

### **Estructura de Directorios**

```
src/
├── app/                    # App Router de Next.js
│   ├── (auth)/            # Rutas de autenticación
│   ├── (dashboard)/       # Panel de administración
│   └── (landing)/         # Landing page pública
├── components/
│   ├── auth/              # Componentes de autenticación
│   ├── dashboard/         # Componentes del dashboard
│   ├── landing/           # Componentes de la landing page
│   ├── shop/              # Componentes de tienda y cotizaciones
│   └── ui/                # Componentes base (Shadcn UI)
├── lib/                   # Utilidades y configuración
├── services/              # Lógica de negocio y APIs
├── stores/                # Estado global (Zustand)
├── types/                 # Definiciones de TypeScript
└── validations/           # Esquemas de validación
```

---

## 🎨 **Guías de Diseño y UX**

### **Principios de Diseño**

#### **1. Identidad Visual**

- **Colores Primarios**:
  - Azul corporativo: `#166099`
  - Rojo de acento: `#cc131c`
  - Azul claro: `#3698d0`
- **Tipografía**: Inter (principal), sistema de fuentes de fallback
- **Espaciado**: Sistema de 8px (0.5rem, 1rem, 1.5rem, etc.)

#### **2. Componentes UI**

- **Base**: Shadcn UI como sistema de componentes
- **Personalización**: Mantener consistencia con colores corporativos
- **Responsive**: Mobile-first approach
- **Accesibilidad**: Cumplir estándares WCAG 2.1

#### **3. Animaciones**

- **Transiciones**: Suaves y profesionales (300-500ms)
- **Hover Effects**: Subtiles pero notables
- **Loading States**: Siempre mostrar feedback visual
- **Micro-interacciones**: Mejorar la experiencia del usuario

### **Patrones de UX**

#### **Landing Page**

- **Hero Section**: Impacto visual inmediato
- **Navegación**: Clara y accesible
- **Carrusel de Productos**: Rotación automática con controles
- **Sección de Membresías**: Cards atractivas con modales informativos

#### **Flujo de Cotización**

- **Modal con Pestañas**: Proceso guiado paso a paso
- **Progreso Visual**: Indicadores claros del avance
- **Validación en Tiempo Real**: Feedback inmediato
- **Autenticación Obligatoria**: Captura de leads cualificados

---

## 🔧 **Reglas de Desarrollo**

### **Código y Estructura**

#### **1. Convenciones de Naming**

```typescript
// Componentes: PascalCase
const MembershipSection = () => {};

// Hooks: camelCase con prefijo 'use'
const useAuth = () => {};

// Variables y funciones: camelCase
const selectedMembership = "pro";

// Constantes: UPPER_SNAKE_CASE
const MEMBERSHIP_PLANS = [];

// Interfaces: PascalCase con prefijo 'I' o sufijo descriptivo
interface MembershipPlan {}
interface UserData {}
```

#### **2. Estructura de Componentes**

```typescript
// 1. Imports (React, Next.js, librerías, componentes locales)
import React, { useState } from 'react'
import { motion } from 'framer-motion'
import { Button } from '@/components/ui/button'

// 2. Interfaces y tipos
interface ComponentProps {
  // props aquí
}

// 3. Constantes del componente
const CONSTANTS = {}

// 4. Componente principal
const ComponentName: React.FC<ComponentProps> = ({ prop1, prop2 }) => {
  // 5. Hooks y estado
  const [state, setState] = useState()

  // 6. Funciones auxiliares
  const handleAction = () => {}

  // 7. Render
  return (
    <div>
      {/* JSX aquí */}
    </div>
  )
}

// 8. Export
export default ComponentName
```

#### **3. Manejo de Estado**

- **Local**: useState para estado del componente
- **Global**: Zustand para estado compartido
- **Server**: Prisma para persistencia
- **Formularios**: React Hook Form con validación

### **Base de Datos**

#### **1. Convenciones de Prisma**

```prisma
// Nombres de tablas: snake_case, plural
model User {
  id        String   @id @default(cuid())
  email     String   @unique
  createdAt DateTime @default(now())
  updatedAt DateTime @updatedAt

  @@map("users")
}

// Relaciones: nombres descriptivos
model Order {
  userId String
  user   User   @relation(fields: [userId], references: [id])
}
```

#### **2. Validaciones**

- **Frontend**: Zod para validación de formularios
- **Backend**: Prisma para validación de datos
- **API**: Validación en endpoints

### **APIs y Servicios**

#### **1. Estructura de APIs**

```typescript
// services/membership.ts
export const membershipService = {
  getAll: async () => {},
  getById: async (id: string) => {},
  create: async (data: CreateMembershipData) => {},
  update: async (id: string, data: UpdateMembershipData) => {},
  delete: async (id: string) => {},
};
```

#### **2. Manejo de Errores**

```typescript
// Siempre usar try-catch
try {
  const result = await service.action();
  return { success: true, data: result };
} catch (error) {
  console.error("Error:", error);
  return { success: false, error: error.message };
}
```

---

## 🛍️ **Sistema de Membresías y Productos**

### **Estructura de Membresías**

#### **Tipos de Membresía**

1. **Básica** - $600.000 COP/año
   - Descuento: 0% en productos
   - Ideal para pequeños negocios

2. **Pro** - $960.000 COP/año
   - Descuento: 5% en productos
   - Ideal para Pymes medianas

3. **Plus** - $1.200.000 COP/año
   - Descuento: 10% en productos
   - Ideal para Pymes grandes

#### **Planes de Contrato**

1. **Plan 1**: 3 meses - 0% descuento
2. **Plan 2**: 6 meses - 3% descuento
3. **Plan 3**: 12 meses - 5% descuento
4. **Plan 4**: 24 meses - 10% descuento

### **Catálogo de Productos**

#### **Productos Principales**

1. **Sistema Contable**
2. **POS Bar-Restaurante**
3. **Gestión Empresarial ADM**
4. **POS Almacén-Tiendas**
5. **POS Hostal-Hotel**
6. **POS Comandero**

### **Sistema de Cotizaciones**

#### **Flujo de Cotización**

1. **Selección de Membresía** → Modal con pestañas
2. **Selección de Plan de Contrato** → Duración y descuentos
3. **Selección de Productos** → Catálogo con precios
4. **Autenticación Obligatoria** → Registro/Login
5. **Generación de Cotización** → PDF y envío por email

#### **Cálculo de Descuentos**

```typescript
// Descuentos acumulables
const calculateTotal = (subtotal, membershipDiscount, contractDiscount) => {
  const membershipAmount = subtotal * (membershipDiscount / 100);
  const contractAmount = subtotal * (contractDiscount / 100);
  const totalDiscount = membershipAmount + contractAmount;
  return subtotal - totalDiscount;
};
```

---

## 🔐 **Autenticación y Seguridad**

### **Flujo de Autenticación**

- **Registro**: Datos mínimos requeridos
- **Login**: Email/contraseña
- **Recuperación**: Reset de contraseña por email
- **Sesiones**: Manejo seguro con Supabase

### **Protección de Rutas**

- **Públicas**: Landing page, productos, membresías
- **Protegidas**: Dashboard, cotizaciones, perfil
- **Admin**: Gestión de usuarios y productos

---

## 📱 **Responsive Design**

### **Breakpoints**

- **Mobile**: < 768px
- **Tablet**: 768px - 1024px
- **Desktop**: > 1024px

### **Principios**

- **Mobile First**: Diseñar primero para móvil
- **Progressive Enhancement**: Mejorar para pantallas grandes
- **Touch Friendly**: Elementos táctiles apropiados

---

## 🧪 **Testing y Calidad**

### **Estrategia de Testing**

- **Unit Tests**: Funciones y componentes individuales
- **Integration Tests**: Flujos completos
- **E2E Tests**: Casos de uso críticos

### **Herramientas**

- **Jest**: Testing framework
- **React Testing Library**: Testing de componentes
- **Playwright**: E2E testing

---

## 🚀 **Deployment y CI/CD**

### **Ambientes**

- **Development**: Desarrollo local
- **Staging**: Pre-producción
- **Production**: Producción

### **Proceso de Deploy**

1. **Push a main** → Trigger automático
2. **Build** → Compilación y optimización
3. **Test** → Ejecución de tests
4. **Deploy** → Despliegue a Vercel

---

## 📊 **Métricas y Analytics**

### **Métricas Clave**

- **Conversión**: Membresías → Cotizaciones
- **Engagement**: Tiempo en página, scroll depth
- **Leads**: Registros y cotizaciones generadas
- **Performance**: Core Web Vitals

### **Herramientas**

- **Google Analytics**: Tráfico y comportamiento
- **Vercel Analytics**: Performance
- **Hotjar**: Heatmaps y grabaciones

---

## 🔄 **Flujo de Trabajo**

### **Git Workflow**

1. **Feature Branch**: `feature/nombre-funcionalidad`
2. **Development**: Desarrollo y testing
3. **Pull Request**: Revisión de código
4. **Merge**: Integración a main
5. **Deploy**: Despliegue automático

### **Code Review**

- **Revisión obligatoria** antes de merge
- **Testing** debe pasar
- **Linting** sin errores
- **Documentación** actualizada

---

## 📚 **Recursos y Referencias**

### **Documentación**

- [Next.js Docs](https://nextjs.org/docs)
- [Tailwind CSS](https://tailwindcss.com/docs)
- [Shadcn UI](https://ui.shadcn.com)
- [Prisma Docs](https://www.prisma.io/docs)
- [Supabase Docs](https://supabase.com/docs)

### **Herramientas de Desarrollo**

- **VS Code**: Editor recomendado
- **Extensions**: ES7+ React/Redux/React-Native snippets
- **Prettier**: Formateo de código
- **ESLint**: Linting y calidad

---

## 🎯 **Objetivos del Proyecto**

### **Corto Plazo**

- ✅ Landing page profesional
- ✅ Sistema de membresías funcional
- ✅ Flujo de cotización completo
- ✅ Captura de leads efectiva

### **Mediano Plazo**

- 🔄 Dashboard de administración
- 🔄 Sistema de pagos integrado
- 🔄 CRM básico
- 🔄 Analytics avanzados

### **Largo Plazo**

- 🔮 Marketplace de productos
- 🔮 API pública
- 🔮 Integraciones terceros
- 🔮 Escalabilidad internacional

---

## 📞 **Contacto y Soporte**

### **Equipo de Desarrollo**

- **Product Owner**: [Nombre]
- **UX/UI Designer**: [Nombre]
- **Full Stack Developer**: [Nombre]
- **DevOps**: [Nombre]

### **Canales de Comunicación**

- **Slack**: #amaxoft-dev
- **Email**: dev@amaxoft.com
- **GitHub**: Issues y Pull Requests

---

_Última actualización: [Fecha]_
_Versión: 1.0.0_
