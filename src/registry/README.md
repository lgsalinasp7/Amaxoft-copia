# Product Registry

Sistema de registro y configuración de productos/apps multi-tenant para Amaxoft.

## Estructura

```
registry/
├── README.md           # Esta documentación
├── index.ts            # Registry central y helpers
├── types.ts            # Tipos e interfaces
└── products/
    ├── index.ts        # Exportaciones de productos
    ├── gestion-adm.ts  # Configuración Gestión ADM
    └── reservas.ts     # Configuración Sistema Reservas
```

## Uso

### Obtener Productos

```typescript
import { productRegistry, getProduct, getEnabledProducts } from "@/registry";

// Todos los productos
const allProducts = Object.values(productRegistry);

// Solo productos habilitados
const enabledProducts = getEnabledProducts();

// Producto específico
const gestionAdm = getProduct("gestion-adm");
```

### Verificar Features

```typescript
import { isFeatureEnabled } from "@/registry";

// Verificar si facturación está habilitada
if (isFeatureEnabled("gestion-adm", "facturacion")) {
  // Mostrar opciones de facturación
}
```

### Verificar Permisos

```typescript
import { hasProductAccess, hasPermission } from "@/registry";

// Verificar acceso al producto
if (hasProductAccess("gestion-adm", userRole)) {
  // Mostrar acceso
}

// Verificar permiso específico
if (hasPermission("gestion-adm", "ordenes.create", userRole)) {
  // Mostrar botón de crear
}
```

### Obtener Menú

```typescript
import { getMenuItems } from "@/registry";

const menuItems = getMenuItems("gestion-adm");
```

## Agregar Nuevo Producto

### 1. Crear archivo de configuración

```typescript
// src/registry/products/mi-producto.ts
import type { ProductConfig } from "../types";

export const miProductoConfig: ProductConfig = {
  id: "mi-producto",
  name: "Mi Producto",
  description: "Descripción del producto",
  version: "1.0.0",
  enabled: true,

  dashboard: {
    basePath: "/tenant/[tenantId]/mi-producto",
    menuItems: [
      // Items del menú
    ],
  },

  features: [
    // Features disponibles
  ],

  permissions: {
    allowedRoles: ["USST", "ADM1"],
    customPermissions: {
      // Permisos personalizados
    },
  },
};
```

### 2. Exportar en products/index.ts

```typescript
export { miProductoConfig } from "./mi-producto";
```

### 3. Agregar al registry en index.ts

```typescript
import { miProductoConfig } from "./products/mi-producto";

export const productRegistry: ProductRegistry = {
  // ... otros productos
  "mi-producto": miProductoConfig,
};
```

## Configuración de Dashboard

Cada producto puede tener su propia configuración de dashboard:

```typescript
dashboard: {
  basePath: "/tenant/[tenantId]/dashboard",

  // Componente de layout personalizado (lazy loaded)
  layout: () => import("@/modules/mi-producto/components/Layout"),

  // Items del menú lateral
  menuItems: [
    {
      id: "home",
      label: "Inicio",
      icon: "Home",
      path: "/",
    },
    {
      id: "seccion",
      label: "Mi Sección",
      icon: "Folder",
      path: "/seccion",
      permissions: ["seccion.view"], // Opcional: requiere permiso
      children: [
        // Submenús
      ],
    },
  ],

  // Widgets del home (lazy loaded)
  homeWidgets: [
    {
      id: "mi-widget",
      title: "Mi Widget",
      component: () => import("@/components/widgets/MiWidget"),
      size: "medium",
      permissions: ["widget.view"],
    },
  ],

  // Tema personalizado
  theme: {
    primaryColor: "#166099",
    logo: "/logos/mi-producto.svg",
  },
},
```

## Features

Las features permiten habilitar/deshabilitar funcionalidades:

```typescript
features: [
  {
    id: "feature-basica",
    name: "Feature Básica",
    description: "Una feature básica",
    enabled: true,
  },
  {
    id: "feature-avanzada",
    name: "Feature Avanzada",
    description: "Feature que requiere configuración",
    enabled: false,
    config: {
      apiKey: "xxx",
      maxItems: 100,
    },
  },
],
```

## Permisos

Sistema de permisos granular por producto:

```typescript
permissions: {
  // Roles que pueden acceder al producto
  allowedRoles: ["USST", "ADM1", "ADM2"],

  // Permisos específicos
  customPermissions: {
    "recurso.create": {
      name: "Crear Recurso",
      description: "Puede crear nuevos recursos",
      defaultRoles: ["ADM1", "ADM2"],
    },
    "recurso.delete": {
      name: "Eliminar Recurso",
      description: "Puede eliminar recursos",
      defaultRoles: ["ADM2"],
    },
  },
},
```

## Productos Disponibles

| ID          | Nombre                  | Descripción          |
| ----------- | ----------------------- | -------------------- |
| gestion-adm | Gestión Empresarial ADM | Sistema ERP completo |
| reservas    | Sistema de Reservas     | Gestión de reservas  |

## Notas

- Cada producto puede tener su propio schema de Prisma
- Los dashboards se cargan de forma lazy para mejor performance
- Los permisos se verifican tanto en frontend como backend
- Las features pueden tener configuración adicional
