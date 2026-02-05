# Plan de Mejora del Sistema de Logging

## Análisis del Estado Actual

### Problemas Identificados

1. **Logs sin contexto suficiente**
   - Ejemplo actual: `logger.error({ error }, "Error listando reservas")`
   - Falta: Request ID, User ID, Tenant ID, endpoint, parámetros de entrada, stack trace estructurado

2. **Request ID no se propaga**
   - El middleware genera `requestId` pero las APIs no lo extraen ni lo usan
   - No hay correlación entre servicios

3. **Errores genéricos sin información útil**
   - No dice QUÉ falló, DÓNDE ocurrió exactamente, QUÉ datos causaron el problema
   - No incluye códigos de error estructurados

4. **Logs de éxito pobres**
   - No incluyen métricas útiles (tiempo de ejecución, cantidad de registros procesados)
   - No permiten entender el flujo completo de la operación

5. **No hay información de usuario/tenant en errores**
   - Cuando un error ocurre, no sabemos quién lo causó ni en qué contexto

## Solución Propuesta

### 1. Helper para Extraer Contexto de Request

Crear `src/lib/api-context.ts` que extraiga automáticamente:

- Request ID del header `x-request-id`
- User ID del header `x-user-id` (si existe)
- Tenant ID/Slug de headers o params
- Método HTTP y endpoint
- IP del cliente
- User-Agent

### 2. Mejora del Logger con Contexto Estructurado

Extender el logger para incluir automáticamente:

- Request ID en todos los logs
- Timestamp estructurado (ya existe con Pino)
- Stack traces completos en errores
- Códigos de error estructurados

### 3. Función Helper para Logging de APIs

Crear `src/lib/api-logger.ts` con funciones especializadas:

- `logApiStart()`: Log de inicio con contexto completo
- `logApiSuccess()`: Log de éxito con métricas (tiempo, cantidad de registros)
- `logApiError()`: Log de error con contexto completo y stack trace
- `logApiOperation()`: Log de operaciones intermedias

### 4. Mejorar handleApiError

Extender `src/lib/error-handler.ts` para incluir:

- Request ID en el log de error
- Contexto completo (usuario, tenant, endpoint)
- Stack trace estructurado
- Código de error específico

### 5. Actualizar Todas las APIs

Migrar todas las APIs para usar el nuevo sistema:

- Extraer contexto al inicio
- Usar `logApiStart()` al inicio
- Usar `logApiSuccess()` al finalizar exitosamente
- Usar `logApiError()` en catch blocks

## Beneficios Esperados

1. **Resolución de incidentes en minutos**
   - Request ID permite seguir un error a través de toda la aplicación
   - Contexto completo permite entender QUÉ pasó, QUIÉN lo causó, DÓNDE ocurrió

2. **Logs que sirven**
   - Cada log contiene información suficiente para resolver el problema
   - Stack traces estructurados facilitan debugging
   - Métricas de tiempo permiten identificar problemas de rendimiento

3. **Correlación entre servicios**
   - Request ID propagado permite seguir un request completo
   - Logs estructurados facilitan búsqueda y filtrado

4. **Mejor observabilidad**
   - Métricas de tiempo de ejecución
   - Conteo de registros procesados
   - Identificación de patrones de error
