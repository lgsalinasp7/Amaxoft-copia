# Implementación del Sistema de Logging - Nivel Ingeniero Senior

## Resumen Ejecutivo

Este documento describe la implementación completa del sistema de logging estructurado del proyecto, diseñado siguiendo las mejores prácticas de ingeniería senior. El sistema permite resolver incidentes en producción en minutos, no horas, mediante logs contextualizados, correlación entre servicios y métricas útiles.

## Filosofía

> "Cuando tu aplicación se cae de madrugada, no falla el código: falla el logging. Mensajes como 'Error: null' o 'Success!' convierten un problema trivial en horas de pánico, porque no dicen qué pasó, a quién le pasó ni dónde buscar."

**La diferencia entre un desarrollador junior y uno senior no está en cuántos logs escribe, sino en qué información contienen.**

## Arquitectura del Sistema

### Componentes Principales

```
src/
├── infrastructure/
│   └── logging/
│       ├── index.ts          # Re-export del logger
│       └── README.md         # Documentación básica
├── lib/
│   ├── logger.ts             # Logger base (Pino/EdgeLogger)
│   ├── api-context.ts       # Extracción de contexto de requests
│   ├── api-logger.ts         # Funciones especializadas de logging
│   └── error-handler.ts      # Manejo centralizado de errores (mejorado)
└── middleware.ts             # Generación de Request ID
```

### Flujo de Logging

```
Request → Middleware (genera Request ID)
       → API Route (logApiStart)
       → Lógica de Negocio
       → logApiSuccess / logApiError
       → handleApiError (con contexto)
```

## Componentes Detallados

### 1. Logger Base (`src/lib/logger.ts`)

**Propósito**: Logger centralizado con detección automática de runtime.

**Características**:

- ✅ Detección automática Edge Runtime vs Node.js Runtime
- ✅ Usa Pino en Node.js para mejor rendimiento
- ✅ Usa logger simplificado en Edge Runtime (compatible con middleware)
- ✅ Soporta niveles configurables (debug, info, warn, error)
- ✅ Soporta child loggers con contexto

**Uso básico**:

```typescript
import { logger } from "@/infrastructure/logging";

logger.info("Mensaje simple");
logger.debug({ userId: "123" }, "Usuario procesado");
logger.error({ error }, "Error al procesar");

// Child logger con contexto
const userLogger = logger.child({ userId: "123" });
userLogger.info("Acción del usuario");
```

**Cumplimiento con reglas**:

- ✅ Cumple con `infrastructure-layer.mdc`: Usa `logger` desde `@/infrastructure/logging`
- ✅ Cumple con `modular-architecture.mdc`: NO usa `console.log` directamente
- ✅ Cumple con `use-cases-pattern.mdc`: Soporta `logger.debug`, `logger.info`, `logger.error`

### 2. Extracción de Contexto (`src/lib/api-context.ts`)

**Propósito**: Centraliza la extracción de contexto completo de una request.

**Información extraída**:

- `requestId`: ID único para correlación entre servicios (generado por middleware)
- `userId`: ID del usuario autenticado (desde header `x-user-id`)
- `userEmail`: Email del usuario (desde header `x-user-email`)
- `tenantId`: ID del tenant (desde header `x-tenant-id`)
- `tenantSlug`: Slug del tenant (desde header `x-tenant-slug` o params)
- `method`: Método HTTP (GET, POST, etc.)
- `endpoint`: Pathname de la API
- `ip`: IP del cliente (desde `x-forwarded-for` o `x-real-ip`)
- `userAgent`: User-Agent del cliente

**Uso**:

```typescript
import { extractApiContext } from "@/lib/api-context";

const context = extractApiContext(request, { slug: "tenant-slug" });
// context contiene toda la información estructurada
```

**Beneficios**:

- ✅ Contexto completo en un solo objeto
- ✅ Reutilizable en múltiples funciones de logging
- ✅ Consistente en toda la aplicación

### 3. Logger Especializado para APIs (`src/lib/api-logger.ts`)

**Propósito**: Funciones de alto nivel para logging estructurado en API routes.

#### `logApiStart()`

Registra el inicio de una operación con contexto completo.

**Incluye automáticamente**:

- Todo el contexto de la request (requestId, userId, tenantId, etc.)
- Query parameters (opcional)
- Body sanitizado (opcional, campos sensibles removidos)
- Timestamp de inicio

**Uso**:

```typescript
const context = logApiStart(request, "crear_reserva", {
  params: { slug },
  query: Object.fromEntries(new URL(request.url).searchParams),
  body: data, // Será sanitizado automáticamente
});
```

#### `logApiSuccess()`

Registra el éxito de una operación con métricas útiles.

**Incluye automáticamente**:

- Todo el contexto de la request
- Duración de la operación (ms)
- Cantidad de registros procesados
- ID del recurso creado/modificado
- Metadatos adicionales

**Uso**:

```typescript
logApiSuccess(context, "crear_reserva", {
  duration: Date.now() - startTime,
  recordCount: 1,
  resultId: reserva.id,
  metadata: {
    tipoReserva: reserva.tipoReserva,
    estado: reserva.estado,
  },
});
```

#### `logApiError()`

Registra un error con contexto completo y stack trace.

**Incluye automáticamente**:

- Todo el contexto de la request
- Mensaje de error
- Stack trace completo
- Código de error estructurado (detecta automáticamente o usa el proporcionado)
- Tipo de error
- Contexto adicional específico del error

**Uso**:

```typescript
logApiError(context, "crear_reserva", {
  error: error,
  errorCode: ErrorCode.VALIDATION_ERROR, // Opcional
  context: {
    campo: "email",
    valor: "invalid-email",
  },
});
```

#### `logApiOperation()`

Registra operaciones intermedias en procesos complejos.

**Uso**:

```typescript
logApiOperation(context, "procesar_archivo", "Iniciando procesamiento de fila 100", {
  totalFilas: 1000,
  filaActual: 100,
});
```

**Características especiales**:

- ✅ Sanitización automática de datos sensibles (passwords, tokens, etc.)
- ✅ Detección automática de códigos de error (ZodError → VALIDATION_ERROR)
- ✅ Extracción estructurada de detalles de error (message, stack, code, type)

### 4. Manejo Centralizado de Errores (`src/lib/error-handler.ts`)

**Mejoras implementadas**:

- ✅ Acepta `ApiContext` opcional para enriquecer logs de error
- ✅ Logs de error más descriptivos con Request ID
- ✅ Integración completa con el sistema de logging estructurado

**Uso**:

```typescript
try {
  // ...
} catch (error) {
  logApiError(context, "operacion", { error });
  return handleApiError(error, context); // Pasar contexto para logging mejorado
}
```

**Cumplimiento con reglas**:

- ✅ Cumple con `error-handling-standardization.mdc`: Usa `handleApiError` para todos los errores
- ✅ Integra códigos de error estructurados (`ErrorCode`)
- ✅ Mensajes descriptivos con contexto

### 5. Middleware (`src/middleware.ts`)

**Propósito**: Genera Request ID único y propaga contexto.

**Funcionalidad**:

- Genera `requestId` único usando `crypto.randomUUID()`
- Establece header `x-request-id` para correlación
- Establece headers de contexto (`x-user-id`, `x-tenant-id`, etc.)
- Crea child logger con contexto para el middleware

**Cumplimiento con reglas**:

- ✅ Genera Request ID para correlación entre servicios
- ✅ Propaga contexto mediante headers HTTP

## Patrón de Uso Completo

### Ejemplo: API Route Completa

```typescript
import { NextRequest, NextResponse } from "next/server";
import { logApiStart, logApiSuccess, logApiError } from "@/lib/api-logger";
import { handleApiError } from "@/lib/error-handler";

export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ slug: string }> }
) {
  const startTime = Date.now();
  const { slug } = await params;
  const body = await request.json();

  // 1. Iniciar logging con contexto completo
  const context = logApiStart(request, "crear_reserva", {
    params: { slug },
    body, // Será sanitizado automáticamente
  });

  try {
    // 2. Validar datos
    const data = createReservaSchema.parse(body);

    // 3. Lógica de negocio
    const reserva = await reservaService.crearReserva(data);
    const duration = Date.now() - startTime;

    // 4. Log de éxito con métricas
    logApiSuccess(context, "crear_reserva", {
      duration,
      resultId: reserva.id,
      metadata: {
        tipoReserva: reserva.tipoReserva,
        estado: reserva.estado,
      },
    });

    return NextResponse.json({ success: true, data: reserva }, { status: 201 });
  } catch (error) {
    // 5. Log de error con contexto completo
    logApiError(context, "crear_reserva", { error });
    return handleApiError(error, context);
  }
}
```

## Cumplimiento con Estándares del Proyecto

### ✅ Reglas Cumplidas

1. **`infrastructure-layer.mdc`**:
   - ✅ Usa `logger` desde `@/infrastructure/logging`
   - ✅ NO usa `console.log` directamente
   - ✅ Logging centralizado

2. **`error-handling-standardization.mdc`**:
   - ✅ Usa `handleApiError` para todos los errores
   - ✅ Integra códigos de error estructurados
   - ✅ Mensajes descriptivos con contexto

3. **`use-cases-pattern.mdc`**:
   - ✅ Soporta `logger.debug`, `logger.info`, `logger.error`
   - ✅ Logging estructurado con contexto

4. **`modular-architecture.mdc`**:
   - ✅ Usa `logger` para logging, NO `console.log`
   - ✅ Logging estructurado

## Características de Nivel Ingeniero Senior

### 1. Contexto Completo

Cada log contiene información suficiente para resolver el problema:

- ✅ Request ID para correlación
- ✅ Usuario que causó el error
- ✅ Tenant donde ocurrió
- ✅ Endpoint y método HTTP
- ✅ Parámetros y body (sanitizado)
- ✅ Stack trace completo en errores

### 2. Correlación entre Servicios

- ✅ Request ID único generado por middleware
- ✅ Propagado mediante headers HTTP
- ✅ Permite seguir un request completo a través de múltiples servicios

### 3. Métricas Útiles

- ✅ Duración de operaciones (ms)
- ✅ Cantidad de registros procesados
- ✅ IDs de recursos creados/modificados
- ✅ Metadatos relevantes

### 4. Códigos de Error Estructurados

- ✅ Detección automática de tipos de error
- ✅ Códigos específicos (`VALIDATION_ERROR`, `DATABASE_ERROR`, etc.)
- ✅ Integración con `ErrorCode` enum

### 5. Sanitización de Datos Sensibles

- ✅ Remoción automática de passwords, tokens, etc.
- ✅ Sanitización recursiva en objetos anidados
- ✅ Reemplazo con `[REDACTED]` para seguridad

### 6. Niveles Correctos

- ✅ `debug`: Información detallada para desarrollo
- ✅ `info`: Eventos importantes del negocio
- ✅ `warn`: Situaciones anómalas pero no críticas
- ✅ `error`: Errores que requieren atención

## Búsqueda y Correlación

### Buscar por Request ID

```bash
grep "requestId.*abc-123-def" logs.json
```

### Buscar por Usuario

```bash
grep "userId.*user-123" logs.json | grep "status.*error"
```

### Buscar por Tenant

```bash
grep "tenantSlug.*tenant-abc" logs.json
```

### Buscar por Operación

```bash
grep "operation.*crear_reserva" logs.json
```

## Beneficios Medibles

1. **Resolución de incidentes**: De horas a minutos
2. **Debugging eficiente**: Stack traces estructurados facilitan encontrar la causa raíz
3. **Observabilidad mejorada**: Métricas de tiempo y cantidad permiten identificar problemas de rendimiento
4. **Correlación entre servicios**: Request ID permite seguir un request completo
5. **Seguridad**: Sanitización automática previene exposición de datos sensibles

## Migración de APIs Existentes

Ver guía completa en `docs/LOGGING_GUIDE.md` para pasos detallados de migración.

## Conclusión

Este sistema de logging implementa las mejores prácticas de ingeniería senior:

- ✅ **Contexto completo**: Cada log contiene información suficiente para resolver incidentes
- ✅ **Correlación**: Request ID permite seguir requests a través de servicios
- ✅ **Métricas útiles**: Duración, cantidad de registros, IDs de recursos
- ✅ **Códigos estructurados**: Errores identificables y rastreables
- ✅ **Seguridad**: Sanitización automática de datos sensibles
- ✅ **Niveles correctos**: Uso apropiado de debug, info, warn, error

**No es más logging. Es logging que sirve.**
