# Tests End-to-End (E2E)

Este directorio contiene los tests end-to-end del proyecto usando Playwright.

## Estructura

```
e2e/
├── auth/                    # Tests de autenticación
│   └── login.spec.ts
├── dashboard/              # Tests del dashboard
│   ├── dashboard.spec.ts
│   └── access-control.spec.ts
├── membership/             # Tests de selección de membresía
│   ├── selection-flow.spec.ts
│   ├── complete-flow.spec.ts      # Flujo completo paso a paso
│   └── validation-tests.spec.ts    # Validaciones de reglas de negocio
├── quotation/              # Tests de cotizaciones
│   ├── registration-flow.spec.ts
│   └── pin-authorization.spec.ts
├── helpers/                # Helpers y utilidades
│   ├── auth.ts            # Funciones de autenticación
│   ├── fixtures.ts        # Fixtures de Playwright
│   ├── quotation.ts       # Helpers para cotizaciones
│   └── selectors.ts       # Selectores CSS/data-testid
└── landing.spec.ts         # Tests de landing page
```

## Configuración

### Variables de Entorno

Crea un archivo `.env.local` con las siguientes variables para los tests:

```env
# Credenciales de usuarios de prueba (deben existir en la base de datos)
# Por defecto usa usuarios del seed: visitante@amaxoft.com y admin@amaxoft.com
E2E_ADMIN_EMAIL=admin@amaxoft.com
E2E_ADMIN_PASSWORD=password123
E2E_USER_EMAIL=visitante@amaxoft.com
E2E_USER_PASSWORD=password123

# URL base para los tests (opcional, por defecto http://localhost:3000)
PLAYWRIGHT_TEST_BASE_URL=http://localhost:3000
```

**IMPORTANTE**: Antes de ejecutar los tests e2e, asegúrate de:

1. **Configurar usuarios de prueba e2e** (sin modificar datos existentes):

   ```bash
   npm run e2e:setup-users
   ```

   Este script solo crea usuarios si no existen, no modifica datos existentes.

2. Verificar que la base de datos esté accesible y los usuarios existan

**Nota**: Si ya tienes usuarios con estos emails en tu base de datos, el script los omitirá para no modificar tus datos existentes.

### Instalación

Los tests usan Playwright que ya está instalado como dependencia. Si necesitas reinstalar los navegadores:

```bash
npx playwright install
```

## Ejecución

### Todos los tests

```bash
npm run test:e2e
```

### Tests con UI interactiva

```bash
npm run test:e2e:ui
```

### Tests en modo debug

```bash
npm run test:e2e:debug
```

### Tests con navegador visible

```bash
npm run test:e2e:headed
```

### Tests específicos

```bash
# Ejecutar solo tests de autenticación
npx playwright test e2e/auth

# Ejecutar solo tests de cotizaciones
npx playwright test e2e/quotation

# Ejecutar un archivo específico
npx playwright test e2e/auth/login.spec.ts
```

### Ver reporte HTML

```bash
npm run test:e2e:report
```

## Flujos Cubiertos

### 1. Landing Page

- Carga de página principal
- Navegación a login
- Visualización de secciones de membresía
- Responsive design

### 2. Autenticación

- Formulario de login
- Validación de campos
- Login exitoso
- Manejo de errores

### 3. Selección de Membresía

- Visualización de tarjetas de membresía
- Apertura de modal de membresía
- Navegación entre tabs del modal
- Cierre de modal
- Selección de plan de contrato (obligatorio)
- Selección de productos (obligatorio)
- Selección de servicios (opcional cuando hay membresía)

### 4. Registro a través de Cotización

- Selección de membresía
- Navegación por tabs del modal
- Generación de cotización
- Formulario de registro rápido
- Validación de campos
- Registro exitoso

### 5. Control de Acceso al Dashboard

- Redirección para usuarios sin compra
- Visualización de avatar de usuario
- Opción de pago en línea
- Cerrar sesión

### 6. Autorización de Cotización con PIN

- Visualización de cotizaciones
- Botón de autorizar
- Modal de validación de PIN
- Validación de formato de PIN
- Manejo de PIN incorrecto
- Cierre de modal

### 7. Flujo Completo de Membresía

- Selección de membresía (Estándar, Plus, Pro)
- Selección de plan de contrato
- Selección de productos
- Selección de servicios (opcional)
- Generación de cotización
- Registro de usuario (si no está autenticado)
- Verificación de cotización creada
- Autorización con PIN
- Proceso de pago
- Validación de acceso al dashboard

### 8. Validaciones de Reglas de Negocio

- Servicios opcionales cuando hay membresía
- Campos obligatorios (contrato, productos)
- Validación de formulario de registro
- Control de acceso basado en estado de compra
- Estados de cotización y transiciones

## Helpers Disponibles

### Autenticación

```typescript
import { login, logout, TEST_USERS } from "../helpers/auth";

// Login con credenciales
await login(page, TEST_USERS.user);

// Logout
await logout(page);

// Verificar si está autenticado
const isAuth = await isAuthenticated(page);
```

### Cotizaciones

```typescript
import { selectMembership, generateQuotation } from "../helpers/quotation";

// Seleccionar membresía
await selectMembership(page, "Estándar");

// Generar cotización completa
await generateQuotation(page, {
  membershipPlan: "Estándar",
  contractPlan: "Mensual",
  userData: {
    firstName: "Test",
    lastName: "Usuario",
    email: "test@example.com",
    phone: "3001234567",
    password: "Test123456!",
  },
});
```

### Flujo de Membresía

```typescript
import {
  navigateMembershipFlow,
  verifyDashboardAccess,
  verifyNoDashboardAccess,
} from "../helpers/membership";

// Navegar por el flujo completo de membresía
await navigateMembershipFlow(page, {
  selectContract: true,
  selectProducts: true,
  selectServices: false, // Servicios opcionales
  skipServices: true,
});

// Verificar acceso al dashboard
const hasAccess = await verifyDashboardAccess(page);
const noAccess = await verifyNoDashboardAccess(page);
```

### Selectores

```typescript
import { SELECTORS } from "../helpers/selectors";

// Usar selectores predefinidos
const loginButton = page.locator(SELECTORS.landingPage.loginButton);
const emailInput = page.locator(SELECTORS.auth.emailInput);
```

## Fixtures

### authenticatedPage

Proporciona una página con usuario autenticado:

```typescript
test("mi test", async ({ authenticatedPage }) => {
  await authenticatedPage.goto("/dashboard");
  // Usuario ya está autenticado
});
```

### adminPage

Proporciona una página con usuario admin autenticado:

```typescript
test("mi test admin", async ({ adminPage }) => {
  await adminPage.goto("/admin");
  // Admin ya está autenticado
});
```

## Mejores Prácticas

1. **Usar selectores estables**: Preferir `data-testid` sobre selectores CSS frágiles
2. **Esperar estados**: Usar `waitForLoadState` y `waitForTimeout` cuando sea necesario
3. **Aislar tests**: Cada test debe ser independiente y poder ejecutarse solo
4. **Usar fixtures**: Aprovechar `authenticatedPage` y `adminPage` para evitar duplicación
5. **Manejar condiciones**: Usar `isVisible()` con timeout para elementos opcionales
6. **Limpiar después**: Los fixtures ya manejan login/logout automáticamente

## Troubleshooting

### Tests fallan en CI pero funcionan localmente

- Verificar que las variables de entorno estén configuradas
- Aumentar timeouts si es necesario
- Verificar que el servidor esté corriendo

### Elementos no se encuentran

- Verificar que el elemento tenga `data-testid`
- Aumentar timeout de espera
- Verificar que el elemento esté visible (no solo presente en DOM)

### Tests lentos

- Reducir `waitForTimeout` innecesarios
- Usar `waitForLoadState("networkidle")` solo cuando sea necesario
- Ejecutar tests en paralelo cuando sea posible

## CI/CD

Los tests se ejecutan automáticamente en CI con:

```bash
npm run test:e2e:ci
```

Este comando ejecuta los tests con configuración optimizada para CI (retries, workers limitados, etc.).
