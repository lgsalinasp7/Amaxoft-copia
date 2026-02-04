# Estado de Testing del Proyecto - Amaxoft

Este documento resume la cobertura y el estado actual de las pruebas unitarias y de extremo a extremo (E2E) del proyecto.

## Resumen General de Cobertura (Jest)

| Métrica        | Porcentaje | Detalle                |
| :------------- | :--------- | :--------------------- |
| **Statements** | 12.02%     | Lógica de sentencias   |
| **Branches**   | 10.20%     | Caminos condicionales  |
| **Functions**  | 11.27%     | Cobertura de funciones |
| **Lines**      | 12.01%     | Cobertura de líneas    |

> [!NOTE]
> La cobertura general parece baja porque incluye componentes UI y rutas de Next.js que no tienen pruebas unitarias. Sin embargo, los **módulos críticos de lógica (Stores)** tienen una cobertura muy alta.

---

## 1. Clasificación por Capas

### 🔵 Frontend (Cliente)

| Módulo               | Cobertura  | Qué se está probando                                                             |
| :------------------- | :--------- | :------------------------------------------------------------------------------- |
| **Stores (Zustand)** | **84.89%** | Lógica de estado global: autenticación, carrito, cotizaciones y flujos de datos. |
| **Hooks**            | 0%         | Hooks personalizados de UI y lógica de componentes.                              |
| **Componentes**      | 0%         | Pruebas de renderizado y eventos de usuario (Unitarias/Snapshot).                |
| **Páginas (App)**    | 0%         | Renderizado inicial de rutas.                                                    |

### 🟢 Backend (Servicios y API)

| Módulo                           | Cobertura | Qué se está probando                                               |
| :------------------------------- | :-------- | :----------------------------------------------------------------- |
| **Services (Lógica de Negocio)** | 15.86%    | Servicios de usuario, proyectos, pagos, notificaciones y métricas. |
| **API Routes**                   | 0%        | Endpoints individuales (aunque se prueban vía E2E).                |
| **Scripts**                      | 0%        | Scripts de mantenimiento y utilidades.                             |

---

## 2. Pruebas de Extremo a Extremo (E2E) - Playwright

Las pruebas E2E son las más robustas en este proyecto y cubren los flujos críticos de negocio:

- **Autenticación**: Login, logout y control de acceso por roles.
- **Flujo de Membresía**: Selección de plan, productos, servicios y generación de cotización.
- **Cotizaciones**: Creación, visualización de estados y flujos de autorización mediante PIN.
- **Proceso de Pago**: Integración con Mercado Pago (simulación y validación de estados).
- **Dashboard**: Acceso restringido y visualización de módulos.

---

## 3. ¿Qué hace falta probar? (Gaps de Cobertura)

### Prioridad Alta (Crítico)

- **Validaciones de API**: Pruebas de integración para los endpoints de `src/app/api`.
- **Lógica de Tenant**: El módulo `modules/tenants` tiene 0% de cobertura; es vital para la arquitectura multi-tenant.
- **Seguridad**: Pruebas unitarias de middlewares y decoradores de roles.

### Prioridad Media

- **Componentes Complejos**: Formularios dinámicos (como `AdvertisementFormModal`) y tablas de datos.
- **Integraciones de Terceros**: Más pruebas sobre el servicio de `EmailService` y `TwilioService`.

---

## Cómo ejecutar las pruebas

- **Unitarias**: `npm test`
- **Cobertura**: `npm run test:coverage`
- **E2E (Playwright)**: `npm run test:e2e`
- **E2E con Interfaz**: `npm run test:e2e:ui`
