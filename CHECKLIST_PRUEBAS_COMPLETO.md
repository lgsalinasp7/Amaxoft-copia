# Checklist Completo de Pruebas - AMAXOFT Admin

Este documento contiene un checklist detallado para probar manualmente todas las funcionalidades del proyecto, con referencias específicas al código (Frontend, Backend y Base de Datos) para cada punto.

---

## 📋 ÍNDICE

1. [Landing Page - Secciones](#1-landing-page---secciones)
2. [Autenticación y Registro](#2-autenticación-y-registro)
3. [Flujo de Cotizaciones](#3-flujo-de-cotizaciones)
4. [Dashboard por Rol](#4-dashboard-por-rol)
5. [Gestión de Pagos](#5-gestión-de-pagos)
6. [Gestión de Usuarios y Perfiles](#6-gestión-de-usuarios-y-perfiles)
7. [Gestión de Productos y Servicios](#7-gestión-de-productos-y-servicios)
8. [Gestión de Membresías](#8-gestión-de-membresías)
9. [Sistema de Asesores](#9-sistema-de-asesores)
10. [Notificaciones y Emails](#10-notificaciones-y-emails)
11. [Facturación Electrónica](#11-facturación-electrónica)
12. [Proyectos y Documentos](#12-proyectos-y-documentos)

---

## 1. LANDING PAGE - SECCIONES

### 1.1 Header y Navegación

**Frontend:**

- `src/components/marketing/Header.tsx` - Componente principal del header
- `src/components/marketing/UserAvatar.tsx` - Avatar con menú de usuario

**Backend:**

- `src/app/api/auth/me/route.ts` - Verificar estado de autenticación

**Base de Datos:**

- Tabla `users` - Verificar `hasCompletedPurchase`, `role`

**Checklist:**

- [ ] **Header se muestra correctamente** - Logo, navegación, botones
- [ ] **Navegación funciona** - Scroll a secciones (inicio, nosotros, historia, membresía, productos, servicios, contacto)
- [ ] **Selector de idioma funciona** - Cambio entre ES/EN
- [ ] **Menú móvil funciona** - Se abre/cierra correctamente
- [ ] **Botón "Iniciar Sesión"** - Aparece para usuarios no autenticados
- [ ] **UserAvatar** - Aparece para usuarios autenticados
- [ ] **Botón "Dashboard"** - Solo aparece si `hasCompletedPurchase = true`
- [ ] **Botón "Pago en Línea"** - Aparece para usuarios autenticados sin compra

---

### 1.2 Sección Hero / Carousel de Anuncios

**Frontend:**

- `src/components/marketing/AdvertisementCarousel.tsx` - Carousel principal

**Backend:**

- `src/app/api/advertisements/route.ts` - GET - Listar anuncios activos

**Base de Datos:**

- Tabla `advertisements` - Campos: `title`, `description`, `image`, `isActive`, `displayOrder`

**Checklist:**

- [ ] **Carousel se carga** - Muestra anuncios activos
- [ ] **Navegación del carousel** - Botones anterior/siguiente funcionan
- [ ] **Auto-play funciona** - Cambia automáticamente (si está configurado)
- [ ] **Imágenes se cargan** - Sin errores de carga
- [ ] **Orden correcto** - Respeta `displayOrder`

---

### 1.3 Sección "Conoce a AMAXOFT"

**Frontend:**

- `src/components/marketing/AmaxoftLandingPage.tsx` (líneas 196-247) - Sección "nosotros"
- `src/components/marketing/AboutUsCard.tsx` - Tarjetas de Visión, Misión, Objetivos
- `src/components/marketing/ADNSection.tsx` - Tarjeta ADN

**Backend:**

- No requiere backend (contenido estático)

**Base de Datos:**

- No utiliza base de datos

**Checklist:**

- [ ] **Sección se muestra** - Título y descripción visibles
- [ ] **4 tarjetas se muestran** - Visión, Misión, Objetivos, ADN
- [ ] **Imágenes cargan** - Sin errores
- [ ] **Contenido es legible** - Textos completos y formateados
- [ ] **Animaciones funcionan** - Efectos de entrada al hacer scroll

---

### 1.4 Sección "Nuestra Evolución" (Historia)

**Frontend:**

- `src/components/marketing/AboutUsSection/AboutUsSection.tsx` - Timeline completo
- `src/components/marketing/AboutUsSection/timelineData.ts` - Datos del timeline

**Backend:**

- No requiere backend (contenido estático)

**Base de Datos:**

- No utiliza base de datos

**Checklist:**

- [ ] **Sección se carga** - Lazy loading funciona
- [ ] **Timeline se muestra** - Eventos históricos visibles
- [ ] **Navegación del timeline** - Botones funcionan
- [ ] **Imágenes cargan** - Sin errores
- [ ] **Scroll funciona** - Se puede navegar por el timeline

---

### 1.5 Sección de Membresías

**Frontend:**

- `src/components/marketing/MembershipSection/MembershipSection.tsx` - Sección principal
- `src/components/marketing/MembershipSection/MembershipCard.tsx` - Tarjetas de membresía
- `src/components/marketing/MembershipModal/MembershipModal.tsx` - Modal de cotización

**Backend:**

- `src/app/api/memberships/route.ts` - GET - Listar membresías activas

**Base de Datos:**

- Tabla `memberships` - Campos: `name`, `price`, `period`, `features`, `isActive`, `color`, `bgGradient`

**Checklist:**

- [ ] **Membresías se cargan** - Desde API, solo activas
- [ ] **Tarjetas se muestran** - Con colores y gradientes correctos
- [ ] **Botón "Seleccionar" funciona** - Abre modal de cotización
- [ ] **Modal se abre** - Con información de la membresía seleccionada
- [ ] **Precios correctos** - Se muestran con formato adecuado
- [ ] **Features se muestran** - Lista de características visible

---

### 1.6 Sección de Productos

**Frontend:**

- `src/components/marketing/ProductsSection.tsx` - Sección principal
- `src/components/marketing/ProductModal.tsx` - Modal de producto

**Backend:**

- `src/app/api/products/route.ts` - GET - Listar productos activos

**Base de Datos:**

- Tabla `products` - Campos: `name`, `description`, `price`, `isActive`, `categoryId`
- Tabla `categories` - Categorías de productos

**Checklist:**

- [ ] **Productos se cargan** - Desde API, solo activos
- [ ] **Grid de productos** - Se muestra correctamente
- [ ] **Imágenes cargan** - Sin errores
- [ ] **Modal de producto** - Se abre al hacer clic
- [ ] **Información completa** - Descripción, precio, características
- [ ] **Botón "Agregar a Cotización"** - Funciona correctamente

---

### 1.7 Sección de Servicios

**Frontend:**

- `src/components/marketing/AmaxoftLandingPage.tsx` (líneas 297-403) - Sección servicios
- `src/components/marketing/MembershipModal/tabs/ServicesTab.tsx` - Pestaña de servicios en modal

**Backend:**

- `src/app/api/services/route.ts` - GET - Listar servicios activos
- `src/app/api/categories/route.ts` - GET - Listar categorías de servicios

**Base de Datos:**

- Tabla `services` - Campos: `name`, `description`, `price`, `pricingType`, `categoryId`, `isActive`
- Tabla `service_categories` - Categorías de servicios

**Checklist:**

- [ ] **3 categorías se muestran** - Soporte, Profesionales, Capacitaciones
- [ ] **Botón "Ver Servicios" funciona** - Abre modal en pestaña de servicios
- [ ] **Servicios se cargan** - Por categoría
- [ ] **Precios correctos** - Según tipo de pricing (FIXED, PER_HOUR, etc.)
- [ ] **Selección de servicios** - Se pueden agregar a cotización

---

### 1.8 Sección de Gestión de Membresía (Usuarios Autenticados)

**Frontend:**

- `src/components/marketing/UnifiedMembershipSection.tsx` - Sección de gestión

**Backend:**

- `src/app/api/users/[id]/membership-history/route.ts` - GET - Historial de membresía
- `src/app/api/memberships/[id]/route.ts` - GET - Detalles de membresía

**Base de Datos:**

- Tabla `users` - Campo `currentMembershipId`
- Tabla `membership_histories` - Historial de membresías del usuario
- Tabla `memberships` - Información de la membresía actual

**Checklist:**

- [ ] **Sección solo para autenticados** - No aparece si no está logueado
- [ ] **Estado actual se muestra** - Membresía activa/inactiva
- [ ] **Beneficios incluidos** - Lista de características
- [ ] **Botón "Dashboard"** - Solo si `hasCompletedPurchase = true`
- [ ] **Botón "Pago en Línea"** - Para usuarios sin compra
- [ ] **Historial de membresía** - Se muestra correctamente

---

### 1.9 Footer

**Frontend:**

- `src/components/marketing/footer.tsx` - Componente del footer

**Backend:**

- No requiere backend

**Base de Datos:**

- No utiliza base de datos

**Checklist:**

- [ ] **Footer se muestra** - En la parte inferior
- [ ] **Enlaces funcionan** - Política de datos, Términos y condiciones
- [ ] **Información de contacto** - Teléfono, email visibles
- [ ] **Métodos de pago** - Iconos visibles

---

## 2. AUTENTICACIÓN Y REGISTRO

### 2.1 Login

**Frontend:**

- `src/app/(auth)/login/page.tsx` - Página de login
- `src/components/auth/AuthModal.tsx` - Modal de autenticación

**Backend:**

- `src/app/api/auth/login/route.ts` - POST - Iniciar sesión

**Base de Datos:**

- Tabla `users` - Campos: `email`, `password` (hasheado), `isActive`
- Tabla `audit_logs` - Registro de intentos de login

**Checklist:**

- [ ] **Formulario de login** - Email y password
- [ ] **Validación de campos** - Mensajes de error apropiados
- [ ] **Login exitoso** - Redirige según `hasCompletedPurchase`
  - Si `hasCompletedPurchase = true` → `/dashboard`
  - Si `hasCompletedPurchase = false` → `/` (landing)
- [ ] **Token JWT se guarda** - En cookie HttpOnly
- [ ] **Estado de autenticación** - Se actualiza en Zustand store
- [ ] **Error de credenciales** - Mensaje apropiado
- [ ] **Usuario inactivo** - Mensaje de error apropiado
- [ ] **Audit log** - Se registra el intento de login

---

### 2.2 Registro Completo (Tradicional)

**Frontend:**

- `src/components/auth/RegistrationModal.tsx` - Modal de registro completo
- `src/app/(auth)/register/page.tsx` - Página de registro (si existe)

**Backend:**

- `src/app/api/auth/register/route.ts` - POST - Registrar usuario

**Base de Datos:**

- Tabla `users` - Crear nuevo usuario con `role = USST`
- Tabla `profiles` - Crear perfil con datos fiscales
- Tabla `user_id_sequences` - Generar `customId` (USST-000001)
- Tabla `audit_logs` - Registrar creación de usuario

**Checklist:**

- [ ] **Formulario completo** - Todos los campos requeridos
- [ ] **Tipo de usuario** - Persona Natural / Jurídica
- [ ] **Validación de datos** - Según tipo de usuario
  - Natural: `fullName`, `documentType`, `documentNumber`, `taxRegime`
  - Jurídica: `companyName`, `nit`, `companyTaxRegime`, `legalRepresentativeName`
- [ ] **Consentimientos legales** - `acceptDataPolicy`, `acceptTerms` (obligatorios)
- [ ] **Password hasheado** - Con bcrypt (cost 12)
- [ ] **CustomId generado** - Formato correcto (USST-000001)
- [ ] **Email de confirmación** - Se envía automáticamente
- [ ] **Usuario autenticado** - Después del registro
- [ ] **Estado inicial** - `hasCompletedPurchase = false`, `role = USST`

---

### 2.3 Registro Rápido (Desde Cotización)

**Frontend:**

- `src/components/auth/QuickRegistrationModal.tsx` - Modal de registro rápido
- `src/components/marketing/MembershipModal/MembershipModal.tsx` - Integración con cotización

**Backend:**

- `src/app/api/auth/register/route.ts` - POST - Con `quickRegister = true`

**Base de Datos:**

- Tabla `users` - Crear usuario básico
- Tabla `profiles` - Crear perfil mínimo
- Tabla `quotations` - Vincular cotizaciones temporales al usuario

**Checklist:**

- [ ] **Modal aparece** - Al intentar generar cotización sin estar autenticado
- [ ] **Campos mínimos** - `name`, `email`, `phone`, `password`
- [ ] **Consentimientos** - Obligatorios
- [ ] **Registro exitoso** - Continúa con generación de cotización
- [ ] **Cotizaciones temporales** - Se vinculan al usuario nuevo

---

### 2.4 Google OAuth

**Frontend:**

- `src/components/auth/GoogleAuthButton.tsx` - Botón de Google
- `src/app/(auth)/login/page.tsx` - Integración en login

**Backend:**

- `src/app/api/auth/google/callback/route.ts` - Callback de Google OAuth
- `src/lib/auth-google.ts` - Lógica de autenticación Google

**Base de Datos:**

- Tabla `users` - Campo `googleId` (único)
- Tabla `profiles` - Crear perfil si no existe

**Checklist:**

- [ ] **Botón Google funciona** - Redirige a Google OAuth
- [ ] **Callback funciona** - Procesa respuesta de Google
- [ ] **Usuario existente** - Se autentica si `googleId` existe
- [ ] **Usuario nuevo** - Se crea con datos de Google
- [ ] **Perfil se completa** - Si falta información

---

### 2.5 Recuperación de Contraseña

**Frontend:**

- `src/app/(auth)/forgot-password/page.tsx` - Página de recuperación
- `src/app/(auth)/reset-password/page.tsx` - Página de reset

**Backend:**

- `src/app/api/auth/forgot-password/route.ts` - POST - Enviar código de recuperación
- `src/app/api/auth/reset-password/route.ts` - POST - Resetear contraseña
- `src/app/api/pins/send/route.ts` - Enviar PIN por email

**Base de Datos:**

- Tabla `verification_codes` - Códigos de verificación
- Tabla `users` - Actualizar `password`

**Checklist:**

- [ ] **Formulario de recuperación** - Email requerido
- [ ] **Código se envía** - Por email
- [ ] **Página de reset** - Con código de verificación
- [ ] **Nueva contraseña** - Se guarda hasheada
- [ ] **Código expira** - Después del tiempo configurado
- [ ] **Login con nueva contraseña** - Funciona correctamente

---

### 2.6 Logout

**Frontend:**

- `src/components/marketing/UserAvatar.tsx` - Botón de cerrar sesión

**Backend:**

- `src/app/api/auth/logout/route.ts` - POST - Cerrar sesión

**Base de Datos:**

- No requiere cambios en BD (solo limpiar cookies/tokens)

**Checklist:**

- [ ] **Botón logout** - Aparece en menú de usuario
- [ ] **Logout exitoso** - Limpia cookies y localStorage
- [ ] **Redirección** - A landing page (`/`)
- [ ] **Estado de autenticación** - Se limpia en Zustand store

---

## 3. FLUJO DE COTIZACIONES

### 3.1 Creación de Cotización (Con Membresía)

**Frontend:**

- `src/components/marketing/MembershipModal/MembershipModal.tsx` - Modal principal
- `src/components/marketing/MembershipModal/tabs/MembershipTab.tsx` - Selección de membresía
- `src/components/marketing/MembershipModal/tabs/ContractTab.tsx` - Selección de plan
- `src/components/marketing/MembershipModal/tabs/ProductsTab.tsx` - Productos opcionales
- `src/components/marketing/MembershipModal/tabs/ServicesTab.tsx` - Servicios opcionales
- `src/components/shop/QuotationSummary/QuotationSummary.tsx` - Resumen de cotización

**Backend:**

- `src/app/api/quotations/route.ts` - POST - Crear cotización
- `src/services/quotationService.ts` - Lógica de negocio

**Base de Datos:**

- Tabla `quotations` - Crear nueva cotización con `status = OPEN`
- Tabla `quotation_items` - Productos incluidos
- Tabla `quotation_service_items` - Servicios incluidos
- Tabla `quotation_status_history` - Historial de estado

**Checklist:**

- [ ] **Selección de membresía** - Se puede elegir entre activas
- [ ] **Selección de plan** - Plan de contrato requerido
- [ ] **Productos opcionales** - Se pueden agregar
- [ ] **Servicios opcionales** - Se pueden agregar
- [ ] **Cálculo de precios** - Subtotal, descuentos, total
- [ ] **Código de descuento** - Se puede aplicar (opcional)
- [ ] **Datos del cliente** - Se prellenan si está autenticado
- [ ] **Generar cotización** - Crea registro en BD con estado `OPEN`
- [ ] **Número consecutivo** - Se genera automáticamente
- [ ] **Validez de 24 horas** - Campo `validity` se establece
- [ ] **Email de confirmación** - Se envía al cliente

---

### 3.2 Creación de Cotización (Solo Servicios - Sin Membresía)

**Frontend:**

- `src/components/marketing/MembershipModal/tabs/ServicesTab.tsx` - Pestaña de servicios
- `src/components/marketing/MembershipModal/tabs/QuotationTab.tsx` - Resumen y generación

**Backend:**

- `src/app/api/quotations/route.ts` - POST - Sin `membershipId`, requiere servicios

**Base de Datos:**

- Tabla `quotations` - Crear sin `membershipId`
- Tabla `quotation_service_items` - Servicios incluidos

**Checklist:**

- [ ] **Modal se abre** - En pestaña de servicios
- [ ] **Categorías se muestran** - Soporte, Profesionales, Capacitaciones
- [ ] **Servicios se listan** - Por categoría
- [ ] **Selección múltiple** - Se pueden agregar varios servicios
- [ ] **Cantidades** - Se pueden ajustar
- [ ] **Cálculo de total** - Suma correcta de servicios
- [ ] **Generar cotización** - Crea registro sin membresía
- [ ] **Estado inicial** - `status = OPEN`

---

### 3.3 Cotizaciones Temporales (Sin Autenticación)

**Frontend:**

- `src/components/marketing/MembershipModal/MembershipModal.tsx` - Manejo de cotizaciones temporales

**Backend:**

- `src/app/api/quotations/temporary/route.ts` - POST - Crear cotización temporal
- `src/lib/quotation-temporary.ts` - Lógica de cotizaciones temporales

**Base de Datos:**

- Tabla `quotations` - Campo `temporaryEmail`, `temporaryPhone`
- Tabla `users` - Vincular después del registro

**Checklist:**

- [ ] **Cotización temporal** - Se crea sin `userId`
- [ ] **Email temporal** - Se guarda en `temporaryEmail`
- [ ] **Teléfono temporal** - Se guarda en `temporaryPhone`
- [ ] **Después del registro** - Se vincula al usuario nuevo
- [ ] **Historial preservado** - No se pierde información

---

### 3.4 Asignación de Cotización a Asesor

**Frontend:**

- `src/components/dashboard/quotations/AssignAdvisorModal.tsx` - Modal de asignación
- `src/components/dashboard/quotations/QuotationsPage.tsx` - Lista de cotizaciones

**Backend:**

- `src/app/api/quotations/assign/route.ts` - POST - Asignar cotización
- `src/app/api/advisors/route.ts` - GET - Listar asesores disponibles
- `src/app/api/advisors/[id]/assign-quotation/route.ts` - POST - Asignar a asesor específico

**Base de Datos:**

- Tabla `advisor_quotations` - Crear relación asesor-cotización
- Tabla `quotations` - Actualizar `status = ASSIGNED`
- Tabla `quotation_status_history` - Registrar cambio de estado
- Tabla `advisors` - Verificar disponibilidad

**Checklist:**

- [ ] **Lista de asesores** - Se muestra para admin/CEO
- [ ] **Asignación manual** - Admin puede asignar
- [ ] **Asignación automática** - Asesor puede tomar cotización
- [ ] **Estado cambia** - `OPEN` → `ASSIGNED`
- [ ] **Timer inicia** - 24 horas desde asignación
- [ ] **Notificación** - Se envía al asesor asignado
- [ ] **Historial** - Se registra la asignación

---

### 3.5 Proceso de Negociación (Asesor)

**Frontend:**

- `src/components/dashboard/quotations/QuotationCRMView.tsx` - Vista CRM
- `src/components/dashboard/quotations/CreateInteractionModal.tsx` - Registrar interacción
- `src/components/dashboard/quotations/CreateTaskModal.tsx` - Crear tarea

**Backend:**

- `src/app/api/quotations/[id]/interactions/route.ts` - POST - Crear interacción
- `src/app/api/quotations/[id]/tasks/route.ts` - POST - Crear tarea
- `src/app/api/quotations/[id]/route.ts` - GET - Detalles de cotización

**Base de Datos:**

- Tabla `quotation_interactions` - Registrar contactos con cliente
- Tabla `quotation_tasks` - Tareas del asesor
- Tabla `advisor_quotations` - Actualizar `status = IN_NEGOTIATION`

**Checklist:**

- [ ] **Vista CRM** - Se muestra para asesor asignado
- [ ] **Registrar interacción** - Email, teléfono, WhatsApp, reunión
- [ ] **Crear tarea** - Con prioridad y fecha límite
- [ ] **Estado cambia** - `ASSIGNED` → `IN_NEGOTIATION`
- [ ] **Historial de interacciones** - Se muestra cronológicamente
- [ ] **Tareas pendientes** - Se listan

---

### 3.6 Autorización con PIN

**Frontend:**

- `src/components/dashboard/quotations/PINModal.tsx` - Modal de PIN
- `src/components/marketing/QuotationDetailModal.tsx` - Vista de cotización para cliente

**Backend:**

- `src/app/api/quotations/[id]/pin/generate/route.ts` - POST - Generar PIN
- `src/app/api/pins/send/route.ts` - POST - Enviar PIN por email
- `src/app/api/pins/verify/route.ts` - POST - Verificar PIN
- `src/app/api/quotations/[id]/authorize/route.ts` - POST - Autorizar cotización

**Base de Datos:**

- Tabla `quotation_pins` - Guardar PIN generado
- Tabla `quotations` - Actualizar `status = AUTHORIZED`, `authorizedAt`
- Tabla `advisor_quotations` - Actualizar `status = AUTHORIZED`
- Tabla `quotation_status_history` - Registrar cambio

**Checklist:**

- [ ] **Generar PIN** - Asesor/admin puede generar
- [ ] **PIN se envía** - Por email al cliente
- [ ] **Validar perfil** - Cliente debe tener datos completos (DIAN)
- [ ] **Verificar PIN** - Cliente ingresa PIN recibido
- [ ] **Intentos limitados** - Máximo 3 intentos
- [ ] **Bloqueo temporal** - Si se exceden intentos
- [ ] **Autorización exitosa** - Estado cambia a `AUTHORIZED`
- [ ] **Fecha de autorización** - Se registra

---

### 3.7 Proceso de Pago

**Frontend:**

- `src/components/marketing/PaymentModal.tsx` - Modal de pago
- `src/components/shop/QuotationSummary/QuotationSummary.tsx` - Resumen antes de pagar

**Backend:**

- `src/app/api/payments/route.ts` - POST - Crear pago
- `src/app/api/payments/[id]/process/route.ts` - POST - Procesar pago
- `src/app/api/webhooks/mercado-pago/route.ts` - POST - Webhook de Mercadopago
- `src/app/api/payments/complete/route.ts` - POST - Completar pago

**Base de Datos:**

- Tabla `payments` - Crear registro de pago
- Tabla `quotations` - Actualizar `status = PAID`, `paidAt`
- Tabla `advisor_quotations` - Actualizar `status = PAID`
- Tabla `accounts_receivable` - Crear cuenta por cobrar
- Tabla `users` - Actualizar `hasCompletedPurchase = true`

**Checklist:**

- [ ] **Modal de pago** - Se abre desde cotización autorizada
- [ ] **Métodos de pago** - Mercadopago, transferencia bancaria
- [ ] **Datos bancarios** - Se muestran para transferencia
- [ ] **Proceso Mercadopago** - Redirige a checkout
- [ ] **Webhook funciona** - Confirma pago exitoso
- [ ] **Estado cambia** - `AUTHORIZED` → `PAID`
- [ ] **Cuenta por cobrar** - Se crea automáticamente
- [ ] **Usuario actualizado** - `hasCompletedPurchase = true`
- [ ] **Email de confirmación** - Se envía al cliente

---

### 3.8 Cierre de Cotización

**Frontend:**

- `src/components/dashboard/quotations/ChangeStatusModal.tsx` - Cambiar estado

**Backend:**

- `src/app/api/quotations/[id]/route.ts` - PATCH - Actualizar estado
- `src/app/api/payments/complete/route.ts` - POST - Completar proceso

**Base de Datos:**

- Tabla `quotations` - Actualizar `status = CLOSED`
- Tabla `advisor_quotations` - Actualizar `status = CLOSED`
- Tabla `quotation_status_history` - Registrar cambio
- Tabla `users` - Activar membresía/servicios

**Checklist:**

- [ ] **Cambio de estado** - Admin/CEO puede cerrar
- [ ] **Credenciales generadas** - Si aplica
- [ ] **Email de credenciales** - Se envía al cliente
- [ ] **Membresía activada** - Si hay membresía
- [ ] **Servicios activados** - Si hay servicios
- [ ] **Estado final** - `PAID` → `CLOSED`

---

### 3.9 Desestimación de Cotización

**Frontend:**

- `src/components/dashboard/quotations/ChangeStatusModal.tsx` - Modal con motivo

**Backend:**

- `src/app/api/quotations/[id]/route.ts` - PATCH - Cambiar a `DISMISSED`

**Base de Datos:**

- Tabla `quotations` - Actualizar `status = DISMISSED`, `dismissalReason`
- Tabla `advisor_quotations` - Actualizar `status = DISMISSED`
- Tabla `quotation_status_history` - Registrar cambio

**Checklist:**

- [ ] **Motivo obligatorio** - No se puede desestimar sin motivo
- [ ] **Estado cambia** - Cualquier estado → `DISMISSED`
- [ ] **Motivo se guarda** - En `dismissalReason`
- [ ] **Historial** - Se registra el cambio

---

### 3.10 Timer de 24 Horas

**Frontend:**

- `src/components/dashboard/quotations/QuotationTrackingPanel.tsx` - Panel de seguimiento

**Backend:**

- `src/app/api/quotations/[id]/timer/route.ts` - GET - Tiempo restante
- `src/app/api/quotations/[id]/extend-timer/route.ts` - POST - Extender timer
- `src/services/timerService.ts` - Lógica de timers

**Base de Datos:**

- Tabla `advisor_quotations` - Campo `timerExpiresAt`
- Tabla `quotations` - Campo `validity`

**Checklist:**

- [ ] **Timer inicia** - Al asignar cotización
- [ ] **Tiempo restante** - Se muestra correctamente
- [ ] **Extender timer** - Admin/CEO puede extender
- [ ] **Expiración** - Estado cambia a `EXPIRED` si vence
- [ ] **Notificación** - Se envía antes de expirar

---

### 3.11 Visualización de PDF

**Frontend:**

- `src/components/marketing/QuotationDetailModal.tsx` - Vista de cotización
- `src/components/pdf/ProductPDF.tsx` - Generador de PDF

**Backend:**

- `src/app/api/quotations/[id]/pdf/route.ts` - GET - Generar PDF
- `src/lib/generate-quotation-pdf.ts` - Lógica de generación

**Base de Datos:**

- Tabla `quotations` - Datos para PDF
- Tabla `quotation_items` - Productos en PDF
- Tabla `quotation_service_items` - Servicios en PDF

**Checklist:**

- [ ] **Botón "Ver PDF"** - Disponible para cliente y admin
- [ ] **PDF se genera** - Con todos los datos
- [ ] **Formato correcto** - Diseño profesional
- [ ] **Datos completos** - Cliente, productos, servicios, totales
- [ ] **Descarga funciona** - Se puede descargar

---

## 4. DASHBOARD POR ROL

### 4.1 Dashboard de Cliente (USST, USPR, USPL)

**Frontend:**

- `src/app/(dashboard)/dashboard/page.tsx` - Página principal
- `src/components/dashboard/cards/ClientDashboardCards.tsx` - Cards específicas
- `src/components/dashboard/layout/DashboardSidebar.tsx` - Sidebar con navegación

**Backend:**

- `src/app/api/stats/route.ts` - GET - Estadísticas del usuario
- `src/app/api/quotations/user/route.ts` - GET - Cotizaciones del usuario

**Base de Datos:**

- Tabla `users` - Verificar `hasCompletedPurchase = true`
- Tabla `quotations` - Filtrar por `userId`
- Tabla `projects` - Proyectos del usuario

**Checklist:**

- [ ] **Acceso al dashboard** - Solo si `hasCompletedPurchase = true`
- [ ] **Cards se muestran** - Estadísticas del cliente
- [ ] **Navegación funciona** - Sidebar con opciones permitidas
- [ ] **Mis cotizaciones** - Se listan correctamente
- [ ] **Mis proyectos** - Se muestran
- [ ] **Mi membresía** - Estado actual visible
- [ ] **Restricciones** - No puede acceder a funciones de admin

---

### 4.2 Dashboard de Asesor (ASIN, ASEX)

**Frontend:**

- `src/components/dashboard/cards/AsesorDashboardCards.tsx` - Cards de asesor
- `src/components/dashboard/quotations/QuotationsPage.tsx` - Gestión de cotizaciones

**Backend:**

- `src/app/api/advisors/[id]/metrics/route.ts` - GET - Métricas del asesor
- `src/app/api/quotations/available/route.ts` - GET - Cotizaciones disponibles
- `src/app/api/quotations/take/route.ts` - POST - Tomar cotización

**Base de Datos:**

- Tabla `advisors` - Verificar asesor activo
- Tabla `advisor_quotations` - Cotizaciones asignadas
- Tabla `quotation_interactions` - Interacciones registradas

**Checklist:**

- [ ] **Cards de asesor** - Métricas y estadísticas
- [ ] **Cotizaciones asignadas** - Se listan
- [ ] **Tomar cotización** - Puede tomar disponibles
- [ ] **Vista CRM** - Gestión de cotizaciones
- [ ] **Registrar interacciones** - Contactos con clientes
- [ ] **Crear tareas** - Seguimiento de cotizaciones
- [ ] **Métricas** - Conversión, tiempo promedio, etc.

---

### 4.3 Dashboard de Administrador (ADM1, ADM2)

**Frontend:**

- `src/components/dashboard/cards/AdminDashboardCards.tsx` - Cards de admin
- `src/app/(dashboard)/dashboard/clients/page.tsx` - Gestión de clientes
- `src/app/(dashboard)/dashboard/quotations/page.tsx` - Gestión de cotizaciones
- `src/app/(dashboard)/dashboard/settings/page.tsx` - Configuración

**Backend:**

- `src/app/api/users/route.ts` - GET - Listar usuarios
- `src/app/api/quotations/route.ts` - GET - Todas las cotizaciones
- `src/app/api/stats/route.ts` - GET - Estadísticas generales

**Base de Datos:**

- Tabla `users` - Acceso a todos los usuarios
- Tabla `quotations` - Acceso a todas las cotizaciones
- Tabla `audit_logs` - Logs de auditoría

**Checklist:**

- [ ] **Cards de admin** - Estadísticas generales
- [ ] **Gestión de clientes** - Ver, editar, validar perfiles
- [ ] **Gestión de cotizaciones** - Ver todas, asignar, cambiar estado
- [ ] **Configuración** - Productos, servicios, membresías
- [ ] **Logs de auditoría** - Ver historial de cambios
- [ ] **Asignar asesores** - Manualmente

---

### 4.4 Dashboard de CEO (CEO1, CEO2, CEO3, CEOM)

**Frontend:**

- `src/components/dashboard/cards/CEODashboardCards.tsx` - Cards de CEO
- `src/app/(dashboard)/dashboard/settings/page.tsx` - Configuración avanzada

**Backend:**

- `src/app/api/analytics/overview/route.ts` - GET - Análisis general
- `src/app/api/stats/route.ts` - GET - Estadísticas completas

**Base de Datos:**

- Todas las tablas - Acceso completo
- Tabla `audit_logs` - Logs completos

**Checklist:**

- [ ] **Cards de CEO** - Métricas ejecutivas
- [ ] **Análisis completo** - Ventas, conversiones, ingresos
- [ ] **Gestión total** - Todos los recursos
- [ ] **Reportes** - Generación de reportes
- [ ] **Configuración avanzada** - Todos los ajustes

---

### 4.5 Navegación del Dashboard

**Frontend:**

- `src/components/dashboard/layout/DashboardSidebar.tsx` - Sidebar
- `src/components/dashboard/layout/DashboardHeader.tsx` - Header

**Backend:**

- No requiere endpoints específicos

**Base de Datos:**

- Tabla `users` - Verificar rol para mostrar opciones

**Checklist:**

- [ ] **Sidebar responsive** - Menú hamburguesa en móvil
- [ ] **Opciones por rol** - Solo se muestran permitidas
- [ ] **Navegación funciona** - Rutas correctas
- [ ] **Header** - Muestra nombre y rol del usuario
- [ ] **Logout** - Funciona desde header

---

## 5. GESTIÓN DE PAGOS

### 5.1 Métodos de Pago

**Frontend:**

- `src/components/marketing/PaymentModal.tsx` - Selección de método
- `src/app/api/payments/methods/route.ts` - Listar métodos disponibles

**Backend:**

- `src/app/api/payments/methods/route.ts` - GET - Métodos disponibles
- `src/app/api/payments/bank-accounts/route.ts` - GET - Cuentas bancarias

**Base de Datos:**

- Tabla `bank_account_configs` - Configuración de cuentas bancarias

**Checklist:**

- [ ] **Métodos disponibles** - Mercadopago, transferencia bancaria
- [ ] **Cuentas bancarias** - Se muestran para transferencia
- [ ] **Datos bancarios** - Completos y correctos
- [ ] **Selección funciona** - Cambia según método elegido

---

### 5.2 Pago con Mercadopago

**Frontend:**

- `src/components/marketing/PaymentModal.tsx` - Integración Mercadopago

**Backend:**

- `src/app/api/payments/route.ts` - POST - Crear pago
- `src/app/api/payments/[id]/process/route.ts` - POST - Procesar con Mercadopago
- `src/app/api/webhooks/mercado-pago/route.ts` - POST - Webhook

**Base de Datos:**

- Tabla `payments` - Crear registro
- Tabla `quotations` - Actualizar estado

**Checklist:**

- [ ] **Redirección a Mercadopago** - Funciona correctamente
- [ ] **Checkout se muestra** - Con datos de la cotización
- [ ] **Pago exitoso** - Webhook confirma
- [ ] **Pago fallido** - Manejo de errores
- [ ] **Estado se actualiza** - En base de datos

---

### 5.3 Pago por Transferencia Bancaria

**Frontend:**

- `src/components/marketing/PaymentModal.tsx` - Opción de transferencia
- `src/components/shop/QuotationSummary/PaymentProofUpload.tsx` - Subir comprobante

**Backend:**

- `src/app/api/users/documents/upload-url/route.ts` - POST - URL de subida
- `src/app/api/users/documents/route.ts` - POST - Registrar documento

**Base de Datos:**

- Tabla `user_documents` - Guardar comprobante
- Tabla `payment_proofs` - Comprobante de pago
- Tabla `payments` - Estado `PENDING`

**Checklist:**

- [ ] **Datos bancarios** - Se muestran correctamente
- [ ] **Subir comprobante** - Funciona
- [ ] **Validación de archivo** - Tipo y tamaño
- [ ] **Estado pendiente** - Hasta verificación
- [ ] **Notificación** - Se envía a admin para verificar

---

### 5.4 Verificación de Comprobantes

**Frontend:**

- `src/components/dashboard/clients/UserDetailModal.tsx` - Ver comprobantes

**Backend:**

- `src/app/api/users/documents/route.ts` - GET - Listar documentos
- `src/app/api/payments/[id]/route.ts` - PATCH - Verificar comprobante

**Base de Datos:**

- Tabla `payment_proofs` - Actualizar `status`, `verifiedBy`, `verifiedAt`
- Tabla `payments` - Actualizar `status = COMPLETED`

**Checklist:**

- [ ] **Lista de comprobantes** - Se muestra para admin
- [ ] **Ver comprobante** - Descarga funciona
- [ ] **Aprobar** - Cambia estado a `VERIFIED`
- [ ] **Rechazar** - Requiere motivo
- [ ] **Notificación** - Se envía al cliente

---

### 5.5 Cuentas por Cobrar

**Frontend:**

- `src/app/(dashboard)/dashboard/accounts-receivable/page.tsx` - Gestión CxC

**Backend:**

- `src/app/api/accounts-receivable/route.ts` - GET - Listar CxC
- `src/app/api/accounts-receivable/generate-monthly/route.ts` - POST - Generar mensuales
- `src/app/api/accounts-receivable/[id]/route.ts` - GET/PATCH - Detalles

**Base de Datos:**

- Tabla `accounts_receivable` - Cuentas por cobrar
- Tabla `memberships` - Para generar mensuales

**Checklist:**

- [ ] **Lista de CxC** - Se muestra correctamente
- [ ] **Filtros** - Por estado, usuario, fecha
- [ ] **Generar mensuales** - Para membresías activas
- [ ] **Marcar como pagada** - Actualiza estado
- [ ] **Verificar** - Admin puede verificar pago
- [ ] **Número consecutivo** - Se genera automáticamente

---

## 6. GESTIÓN DE USUARIOS Y PERFILES

### 6.1 Perfil de Usuario

**Frontend:**

- `src/components/marketing/ProfileModal.tsx` - Modal de perfil
- `src/app/(dashboard)/dashboard/settings/page.tsx` - Configuración de perfil

**Backend:**

- `src/app/api/users/profile/route.ts` - GET/PATCH - Perfil del usuario
- `src/app/api/users/[id]/route.ts` - GET/PATCH - Perfil de otro usuario (admin)

**Base de Datos:**

- Tabla `users` - Datos básicos
- Tabla `profiles` - Datos fiscales completos

**Checklist:**

- [ ] **Ver perfil** - Datos completos
- [ ] **Editar perfil** - Campos editables
- [ ] **Validación de datos** - Según tipo de usuario
- [ ] **Foto de perfil** - Subir/actualizar
- [ ] **Datos fiscales** - Completos para DIAN

---

### 6.2 Validación de Perfil (Admin)

**Frontend:**

- `src/components/dashboard/clients/ProfileValidationModal.tsx` - Modal de validación

**Backend:**

- `src/app/api/users/[id]/validate-profile/route.ts` - POST - Validar perfil

**Base de Datos:**

- Tabla `profiles` - Actualizar `profileValidated`, `profileValidatedBy`, `profileValidatedAt`
- Tabla `profiles` - Campo `profileRejectionReason` si se rechaza

**Checklist:**

- [ ] **Revisar perfil** - Admin puede ver todos los datos
- [ ] **Aprobar** - Marca como validado
- [ ] **Rechazar** - Requiere motivo
- [ ] **Notificación** - Se envía al usuario
- [ ] **Historial** - Se registra quién validó

---

### 6.3 Gestión de Clientes (Admin)

**Frontend:**

- `src/app/(dashboard)/dashboard/clients/page.tsx` - Lista de clientes
- `src/components/dashboard/clients/ClientsPage.tsx` - Componente principal
- `src/components/dashboard/clients/UserDetailModal.tsx` - Detalles de usuario
- `src/components/dashboard/clients/CreateUserModal.tsx` - Crear usuario

**Backend:**

- `src/app/api/users/route.ts` - GET/POST - Listar/crear usuarios
- `src/app/api/users/[id]/route.ts` - GET/PATCH/DELETE - Operaciones CRUD

**Base de Datos:**

- Tabla `users` - CRUD completo
- Tabla `profiles` - Crear/actualizar perfil

**Checklist:**

- [ ] **Lista de clientes** - Filtros y búsqueda
- [ ] **Ver detalles** - Información completa
- [ ] **Crear usuario** - Admin puede crear
- [ ] **Editar usuario** - Actualizar datos
- [ ] **Cambiar membresía** - Actualizar `currentMembershipId`
- [ ] **Activar/desactivar** - Campo `isActive`

---

### 6.4 Historial de Membresía

**Frontend:**

- `src/app/(dashboard)/dashboard/settings/page.tsx` - Historial del usuario
- `src/components/marketing/UnifiedMembershipSection.tsx` - Historial en landing

**Backend:**

- `src/app/api/users/[id]/membership-history/route.ts` - GET - Historial

**Base de Datos:**

- Tabla `membership_histories` - Historial completo
- Tabla `memberships` - Información de membresías

**Checklist:**

- [ ] **Historial se muestra** - Todas las membresías del usuario
- [ ] **Fechas correctas** - Inicio y fin
- [ ] **Estados** - ACTIVE, EXPIRED, CANCELLED
- [ ] **Autorizaciones** - Quién autorizó cambios

---

## 7. GESTIÓN DE PRODUCTOS Y SERVICIOS

### 7.1 Productos

**Frontend:**

- `src/app/(dashboard)/dashboard/settings/products/page.tsx` - Gestión de productos
- `src/components/dashboard/settings/ProductsManager.tsx` - Componente principal

**Backend:**

- `src/app/api/products/route.ts` - GET/POST - Listar/crear productos
- `src/app/api/products/[id]/route.ts` - GET/PATCH/DELETE - Operaciones CRUD

**Base de Datos:**

- Tabla `products` - CRUD completo
- Tabla `categories` - Categorías de productos

**Checklist:**

- [ ] **Lista de productos** - Se muestra correctamente
- [ ] **Crear producto** - Formulario completo
- [ ] **Editar producto** - Actualizar datos
- [ ] **Eliminar producto** - Soft delete (isActive = false)
- [ ] **Categorías** - Asignar categoría
- [ ] **Imágenes** - Subir múltiples imágenes
- [ ] **Precios** - Base price y precio de venta
- [ ] **Campos de landing** - Modal, PDF, etc.

---

### 7.2 Servicios

**Frontend:**

- `src/app/(dashboard)/dashboard/settings/services/page.tsx` - Gestión de servicios
- `src/components/dashboard/settings/ServicesManager.tsx` - Componente principal

**Backend:**

- `src/app/api/services/route.ts` - GET/POST - Listar/crear servicios
- `src/app/api/services/[id]/route.ts` - GET/PATCH/DELETE - Operaciones CRUD

**Base de Datos:**

- Tabla `services` - CRUD completo
- Tabla `service_categories` - Categorías de servicios

**Checklist:**

- [ ] **Lista de servicios** - Por categoría
- [ ] **Crear servicio** - Con tipo de pricing
- [ ] **Editar servicio** - Actualizar datos
- [ ] **Eliminar servicio** - Soft delete
- [ ] **Tipos de pricing** - FIXED, PER_HOUR, PER_MONTH, PER_MODULE
- [ ] **Cantidades** - Min/max si aplica

---

### 7.3 Categorías

**Frontend:**

- `src/components/dashboard/settings/ProductsManager.tsx` - Gestión de categorías

**Backend:**

- `src/app/api/categories/route.ts` - GET/POST - Listar/crear categorías

**Base de Datos:**

- Tabla `categories` - Categorías de productos
- Tabla `service_categories` - Categorías de servicios

**Checklist:**

- [ ] **Lista de categorías** - Se muestra
- [ ] **Crear categoría** - Nombre y descripción
- [ ] **Editar categoría** - Actualizar datos
- [ ] **Eliminar categoría** - Solo si no tiene productos

---

## 8. GESTIÓN DE MEMBRESÍAS

### 8.1 Membresías

**Frontend:**

- `src/app/(dashboard)/dashboard/settings/memberships/page.tsx` - Gestión de membresías
- `src/components/dashboard/settings/MembershipsManager.tsx` - Componente principal
- `src/components/dashboard/settings/memberships/MembershipFormModal.tsx` - Formulario

**Backend:**

- `src/app/api/memberships/route.ts` - GET/POST - Listar/crear membresías
- `src/app/api/memberships/[id]/route.ts` - GET/PATCH/DELETE - Operaciones CRUD

**Base de Datos:**

- Tabla `memberships` - CRUD completo

**Checklist:**

- [ ] **Lista de membresías** - Se muestra correctamente
- [ ] **Crear membresía** - Nombre, precio, período, features
- [ ] **Editar membresía** - Actualizar datos
- [ ] **Eliminar membresía** - Soft delete (isActive = false)
- [ ] **Colores y gradientes** - Configuración visual
- [ ] **Features** - Array de características
- [ ] **Marcar como popular** - Campo `popular`

---

### 8.2 Planes de Contrato

**Frontend:**

- `src/components/shop/ContractPlanSelector.tsx` - Selector de planes

**Backend:**

- `src/app/api/contract-plans/route.ts` - GET - Listar planes activos

**Base de Datos:**

- Tabla `contract_plans` - Planes disponibles

**Checklist:**

- [ ] **Lista de planes** - Se muestra en modal de cotización
- [ ] **Duración** - En meses
- [ ] **Descuento** - Porcentaje o monto
- [ ] **Selección** - Funciona correctamente

---

## 9. SISTEMA DE ASESORES

### 9.1 Gestión de Asesores

**Frontend:**

- `src/app/(dashboard)/dashboard/settings/advisors/page.tsx` - Gestión de asesores

**Backend:**

- `src/app/api/advisors/route.ts` - GET/POST - Listar/crear asesores
- `src/app/api/advisors/[id]/route.ts` - GET/PATCH/DELETE - Operaciones CRUD

**Base de Datos:**

- Tabla `advisors` - CRUD completo
- Tabla `users` - Usuario asociado al asesor

**Checklist:**

- [ ] **Lista de asesores** - Internos y externos
- [ ] **Crear asesor** - Asociar a usuario existente
- [ ] **Editar asesor** - Actualizar datos
- [ ] **Especialización** - Array de especialidades
- [ ] **Región y territorio** - Asignación geográfica
- [ ] **Comisión** - Tasa de comisión
- [ ] **Activar/desactivar** - Campo `isActive`

---

### 9.2 Métricas de Asesores

**Frontend:**

- `src/components/dashboard/quotations/AdvisorMetrics.tsx` - Métricas del asesor

**Backend:**

- `src/app/api/advisors/[id]/metrics/route.ts` - GET - Métricas

**Base de Datos:**

- Tabla `advisor_quotations` - Cotizaciones asignadas
- Tabla `quotation_interactions` - Interacciones
- Tabla `quotations` - Estado de cotizaciones

**Checklist:**

- [ ] **Métricas se muestran** - Conversión, tiempo promedio
- [ ] **Cotizaciones asignadas** - Total y por estado
- [ ] **Tasa de conversión** - CLOSED / TOTAL
- [ ] **Tiempo promedio** - De asignación a cierre
- [ ] **Score de desempeño** - Campo `performanceScore`

---

## 10. NOTIFICACIONES Y EMAILS

### 10.1 Notificaciones en App

**Frontend:**

- `src/components/dashboard/shared/AlertCard.tsx` - Notificaciones

**Backend:**

- `src/app/api/notifications/route.ts` - GET - Listar notificaciones
- `src/app/api/notifications/[id]/read/route.ts` - POST - Marcar como leída

**Base de Datos:**

- Tabla `notifications` - Notificaciones del usuario

**Checklist:**

- [ ] **Lista de notificaciones** - Se muestra
- [ ] **Marcar como leída** - Funciona
- [ ] **Tipos** - QUOTATION_CREATED, PAYMENT_RECEIVED, etc.
- [ ] **Canales** - EMAIL, WHATSAPP, SMS, IN_APP

---

### 10.2 Envío de Emails

**Backend:**

- `src/services/emailService.ts` - Servicio de emails
- `src/lib/email-queue.ts` - Cola de emails
- `src/app/api/test-email/route.ts` - Endpoint de prueba

**Base de Datos:**

- Tabla `notifications` - Registro de emails enviados

**Checklist:**

- [ ] **Email de registro** - Se envía al crear usuario
- [ ] **Email de cotización** - Confirmación de creación
- [ ] **Email de PIN** - Autorización de cotización
- [ ] **Email de pago** - Confirmación de pago
- [ ] **Email de credenciales** - Al cerrar cotización
- [ ] **Cola de emails** - Procesa correctamente
- [ ] **Plantillas** - Formato correcto

---

## 11. FACTURACIÓN ELECTRÓNICA

### 11.1 Generación de Facturas

**Frontend:**

- `src/app/(dashboard)/dashboard/invoices/page.tsx` - Gestión de facturas

**Backend:**

- `src/app/api/invoices/route.ts` - GET/POST - Listar/crear facturas
- `src/app/api/invoices/[id]/route.ts` - GET - Detalles
- `src/app/api/invoices/[id]/xml/route.ts` - GET - XML de factura

**Base de Datos:**

- Tabla `electronic_invoices` - Facturas electrónicas
- Tabla `invoice_lines` - Líneas de factura

**Checklist:**

- [ ] **Lista de facturas** - Se muestra
- [ ] **Generar factura** - Desde orden o cotización
- [ ] **Número consecutivo** - Se genera automáticamente
- [ ] **CUFE** - Código único de factura electrónica
- [ ] **XML** - Se genera correctamente
- [ ] **PDF** - Se genera para visualización
- [ ] **Envío a DIAN** - Integración (si está configurada)

---

### 11.2 Estados de Factura

**Backend:**

- `src/app/api/invoices/[id]/route.ts` - PATCH - Actualizar estado

**Base de Datos:**

- Tabla `electronic_invoices` - Campo `status`, `dianStatus`

**Checklist:**

- [ ] **Estados** - DRAFT, PENDING_DIAN, APPROVED, REJECTED
- [ ] **Respuesta DIAN** - Se guarda en `dianResponse`
- [ ] **QR Code** - Se genera para factura aprobada

---

## 12. PROYECTOS Y DOCUMENTOS

### 12.1 Gestión de Proyectos

**Frontend:**

- `src/app/(dashboard)/dashboard/projects/page.tsx` - Gestión de proyectos

**Backend:**

- `src/app/api/projects/route.ts` - GET/POST - Listar/crear proyectos
- `src/app/api/projects/[id]/route.ts` - GET/PATCH/DELETE - Operaciones CRUD

**Base de Datos:**

- Tabla `projects` - CRUD completo
- Tabla `project_milestones` - Hitos del proyecto
- Tabla `meetings` - Reuniones del proyecto

**Checklist:**

- [ ] **Lista de proyectos** - Se muestra
- [ ] **Crear proyecto** - Desde cotización u orden
- [ ] **Estados** - PLANNING, IN_PROGRESS, ON_HOLD, COMPLETED
- [ ] **Hitos** - Crear y gestionar milestones
- [ ] **Reuniones** - Programar y gestionar
- [ ] **Documentos** - Subir y gestionar

---

### 12.2 Documentos de Proyecto

**Frontend:**

- `src/components/dashboard/projects/DocumentsList.tsx` - Lista de documentos

**Backend:**

- `src/app/api/users/documents/upload-url/route.ts` - POST - URL de subida
- `src/app/api/users/documents/route.ts` - POST - Registrar documento

**Base de Datos:**

- Tabla `documents` - Documentos de proyecto
- Tabla `user_documents` - Documentos de usuario

**Checklist:**

- [ ] **Subir documento** - Funciona correctamente
- [ ] **Tipos permitidos** - PDF, imágenes, etc.
- [ ] **Validación** - Admin puede verificar
- [ ] **Categorías** - RUT, Cámara de Comercio, etc.
- [ ] **Estados** - PENDING, UNDER_REVIEW, VERIFIED, REJECTED

---

## 📝 NOTAS FINALES

### Cómo Usar Este Checklist

#### Opción 1: Página Interactiva (Recomendado)

1. **Acceder a la página interactiva** - Visita `/checklist` en tu navegador
2. **Marcar items completados** - Haz clic en los checkboxes para marcar lo que ya probaste
3. **Ver progreso** - La barra de progreso muestra cuánto has completado
4. **Exportar progreso** - Usa el botón "Exportar" para guardar tu progreso en JSON
5. **Resetear** - Si necesitas empezar de nuevo, usa el botón "Resetear"
6. **Tu progreso se guarda automáticamente** - Se guarda en localStorage del navegador

#### Opción 2: Archivo Markdown (Manual)

1. **Revisar cada sección** - Comenzar por Landing Page y seguir el flujo
2. **Verificar código** - Revisar los archivos indicados en Frontend/Backend
3. **Validar base de datos** - Verificar que las tablas se actualicen correctamente
4. **Probar casos límite** - Errores, validaciones, estados extremos
5. **Documentar problemas** - Anotar cualquier issue encontrado
6. **Marcar manualmente** - Edita este archivo y cambia `- [ ]` por `- [x]` cuando completes un item

### Eliminar la Página Interactiva Después de Usar

Cuando termines todas las pruebas, puedes eliminar estos archivos sin afectar el proyecto:

- `src/app/checklist/page.tsx` - Página interactiva
- `src/app/api/checklist-content/route.ts` - API para servir el markdown
- `src/components/ui/progress.tsx` - Componente de progreso (solo si no se usa en otro lugar)

**Nota:** El archivo `CHECKLIST_PRUEBAS_COMPLETO.md` puedes mantenerlo como referencia o eliminarlo también.

### Flujos Críticos a Probar

1. **Flujo completo de compra** - Registro → Cotización → Autorización → Pago → Dashboard
2. **Flujo de asesor** - Asignación → Negociación → Autorización → Cierre
3. **Flujo de admin** - Gestión de usuarios, cotizaciones, productos
4. **Flujo de pago** - Mercadopago y transferencia bancaria

### Herramientas Útiles

- **Swagger UI** - `/api-docs` - Documentación de API
- **Logs** - Revisar `audit_logs` para seguimiento
- **Base de datos** - Usar Prisma Studio para inspección directa

---

**Última actualización:** $(date)
**Versión del proyecto:** Ver `package.json`
