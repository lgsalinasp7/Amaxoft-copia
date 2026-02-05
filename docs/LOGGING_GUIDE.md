# Guía de Logging - Mejores Prácticas

## Filosofía

> "Cuando tu aplicación se cae de madrugada, no falla el código: falla el logging. Mensajes como 'Error: null' o 'Success!' convierten un problema trivial en horas de pánico, porque no dicen qué pasó, a quién le pasó ni dónde buscar."

**La diferencia entre un desarrollador junior y uno senior no está en cuántos logs escribe, sino en qué información contienen.**

Un buen log permite reconstruir toda la historia: pedido, usuario, error, tiempo y contexto. Un mal log obliga a adivinar. Y en producción, adivinar es perder tiempo, dinero y credibilidad.

## Principios Fundamentales

### 1. Contexto Completo

Cada log debe contener información suficiente para resolver el problema sin necesidad de adivinar:

- **Request ID**: Para correlación entre servicios
- **Usuario**: Quién causó el error
- **Tenant**: En qué contexto ocurrió
- **Endpoint**: Dónde ocurrió
- **Parámetros**: Qué datos causaron el problema
- **Stack Trace**: Dónde exactamente falló el código

### 2. Niveles Correctos

- **DEBUG**: Información detallada para desarrollo (no en producción)
- **INFO**: Eventos importantes del negocio (operaciones exitosas, cambios de estado)
- **WARN**: Situaciones anómalas pero no críticas (datos faltantes opcionales, valores por defecto)
- **ERROR**: Errores que requieren atención (fallos de operaciones, excepciones)

### 3. Códigos de Error Estructurados

Usar códigos de error específicos (`ErrorCode`) en lugar de mensajes genéricos:

- ✅ `ERROR_CODE: VALIDATION_ERROR`
- ❌ `"Error: null"`

### 4. Métricas Útiles

Incluir métricas que permitan identificar problemas de rendimiento:

- Tiempo de ejecución
- Cantidad de registros procesados
- Tamaño de datos procesados

## Uso del Sistema de Logging

### Infraestructura Base

El proyecto incluye tres componentes principales:

1. **`api-context.ts`**: Extrae contexto de requests automáticamente
2. **`api-logger.ts`**: Funciones especializadas de logging
3. **`error-handler.ts`**: Manejo centralizado de errores con contexto

### Patrón Básico

```typescript
import { logApiStart, logApiSuccess, logApiError } from "@/lib/api-logger";
import { handleApiError } from "@/lib/error-handler";

export async function GET(request: NextRequest, { params }: { params: Promise<{ slug: string }> }) {
  const startTime = Date.now();
  const { slug } = await params;

  // 1. Iniciar logging con contexto completo
  const context = logApiStart(request, "listar_reservas", {
    params: { slug },
    query: Object.fromEntries(new URL(request.url).searchParams),
  });

  try {
    // 2. Lógica de negocio
    const result = await reservaService.listarReservas(filters);
    const duration = Date.now() - startTime;

    // 3. Log de éxito con métricas
    logApiSuccess(context, "listar_reservas", {
      duration,
      recordCount: result.data?.length || 0,
      metadata: { filters },
    });

    return NextResponse.json({ success: true, data: result });
  } catch (error) {
    // 4. Log de error con contexto completo
    logApiError(context, "listar_reservas", { error });
    return handleApiError(error, context);
  }
}
```

### Funciones Disponibles

#### `logApiStart()`

Registra el inicio de una operación con contexto completo.

```typescript
const context = logApiStart(request, "crear_reserva", {
  params: { slug },
  query: { page: "1" },
  body: data, // Será sanitizado automáticamente (campos sensibles removidos)
});
```

**Incluye automáticamente:**

- Request ID
- User ID (si está autenticado)
- Tenant ID/Slug
- Método HTTP y endpoint
- IP y User-Agent
- Timestamp

#### `logApiSuccess()`

Registra el éxito de una operación con métricas útiles.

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

**Incluye automáticamente:**

- Todo el contexto de la request
- Duración de la operación
- Cantidad de registros procesados
- ID del recurso creado/modificado
- Metadatos adicionales

#### `logApiError()`

Registra un error con contexto completo y stack trace.

```typescript
logApiError(context, "crear_reserva", {
  error: error,
  errorCode: ErrorCode.VALIDATION_ERROR, // Opcional, se detecta automáticamente
  context: {
    // Contexto adicional específico del error
    campo: "email",
    valor: "invalid-email",
  },
});
```

**Incluye automáticamente:**

- Todo el contexto de la request
- Mensaje de error
- Stack trace completo
- Código de error estructurado
- Tipo de error
- Contexto adicional específico

#### `logApiOperation()`

Registra operaciones intermedias en procesos complejos.

```typescript
logApiOperation(context, "procesar_archivo", "Iniciando procesamiento de fila 100", {
  totalFilas: 1000,
  filaActual: 100,
});
```

### Manejo de Errores

El `handleApiError()` ahora acepta contexto opcional:

```typescript
try {
  // ...
} catch (error) {
  logApiError(context, "operacion", { error });
  return handleApiError(error, context); // Pasar contexto para logging mejorado
}
```

## Ejemplos Prácticos

### Ejemplo 1: Operación Simple (GET)

```typescript
export async function GET(request: NextRequest, { params }: { params: Promise<{ slug: string }> }) {
  const startTime = Date.now();
  const { slug } = await params;
  const context = logApiStart(request, "obtener_reserva", { params: { slug } });

  try {
    const reserva = await reservaService.obtenerReserva(id);
    const duration = Date.now() - startTime;

    logApiSuccess(context, "obtener_reserva", {
      duration,
      resultId: reserva.id,
    });

    return NextResponse.json({ success: true, data: reserva });
  } catch (error) {
    logApiError(context, "obtener_reserva", { error });
    return handleApiError(error, context);
  }
}
```

### Ejemplo 2: Operación con Body (POST)

```typescript
export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ slug: string }> }
) {
  const startTime = Date.now();
  const { slug } = await params;
  const body = await request.json();

  const context = logApiStart(request, "crear_reserva", {
    params: { slug },
    body, // Será sanitizado automáticamente
  });

  try {
    const reserva = await reservaService.crearReserva(data);
    const duration = Date.now() - startTime;

    logApiSuccess(context, "crear_reserva", {
      duration,
      resultId: reserva.id,
      metadata: { tipoReserva: reserva.tipoReserva },
    });

    return NextResponse.json({ success: true, data: reserva }, { status: 201 });
  } catch (error) {
    logApiError(context, "crear_reserva", { error });
    return handleApiError(error, context);
  }
}
```

### Ejemplo 3: Operación Compleja con Múltiples Pasos

```typescript
export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ slug: string }> }
) {
  const startTime = Date.now();
  const { slug } = await params;
  const context = logApiStart(request, "importar_reservas_excel", { params: { slug } });

  try {
    logApiOperation(context, "importar_reservas_excel", "Iniciando lectura de archivo Excel");
    const fileData = await parseExcelFile(file);

    logApiOperation(
      context,
      "importar_reservas_excel",
      `Archivo leído: ${fileData.rows.length} filas`,
      {
        totalFilas: fileData.rows.length,
      }
    );

    let exitosos = 0;
    let fallidos = 0;
    const errores: string[] = [];

    for (let i = 0; i < fileData.rows.length; i++) {
      try {
        await reservaService.crearReserva(fileData.rows[i]);
        exitosos++;
      } catch (error) {
        fallidos++;
        errores.push(`Fila ${i + 1}: ${error.message}`);
      }
    }

    const duration = Date.now() - startTime;
    logApiSuccess(context, "importar_reservas_excel", {
      duration,
      recordCount: exitosos,
      metadata: {
        totalFilas: fileData.rows.length,
        exitosos,
        fallidos,
        errores: errores.slice(0, 10), // Limitar a 10 errores en el log
      },
    });

    return NextResponse.json({
      success: true,
      data: { exitosos, fallidos, errores },
    });
  } catch (error) {
    logApiError(context, "importar_reservas_excel", { error });
    return handleApiError(error, context);
  }
}
```

## Qué NO Hacer

### ❌ Logs sin contexto

```typescript
logger.error({ error }, "Error");
```

### ✅ Logs con contexto completo

```typescript
logApiError(context, "crear_reserva", { error });
```

### ❌ Logs genéricos

```typescript
logger.info("Success!");
```

### ✅ Logs descriptivos con métricas

```typescript
logApiSuccess(context, "crear_reserva", {
  duration: 150,
  resultId: reserva.id,
  metadata: { tipoReserva: reserva.tipoReserva },
});
```

### ❌ Exponer datos sensibles

```typescript
logger.info({ password: userPassword }, "Usuario creado");
```

### ✅ Sanitización automática

```typescript
logApiStart(request, "crear_usuario", {
  body: { password: userPassword }, // Será sanitizado automáticamente a "[REDACTED]"
});
```

## Búsqueda y Correlación

### Buscar por Request ID

Todos los logs de una request tienen el mismo `requestId`, permitiendo seguir el flujo completo:

```bash
# Buscar todos los logs de una request específica
grep "requestId.*abc-123-def" logs.json
```

### Buscar por Usuario

```bash
# Buscar todos los errores de un usuario específico
grep "userId.*user-123" logs.json | grep "status.*error"
```

### Buscar por Tenant

```bash
# Buscar todos los logs de un tenant
grep "tenantSlug.*tenant-abc" logs.json
```

### Buscar por Operación

```bash
# Buscar todas las operaciones de crear_reserva
grep "operation.*crear_reserva" logs.json
```

## Beneficios

1. **Resolución de incidentes en minutos**: Request ID permite seguir un error a través de toda la aplicación
2. **Contexto completo**: Cada log contiene información suficiente para resolver el problema
3. **Correlación entre servicios**: Request ID propagado permite seguir un request completo
4. **Mejor observabilidad**: Métricas de tiempo y cantidad de registros permiten identificar problemas de rendimiento
5. **Debugging eficiente**: Stack traces estructurados facilitan encontrar la causa raíz

## Migración de APIs Existentes

Para migrar una API existente:

1. Importar las funciones de logging:

```typescript
import { logApiStart, logApiSuccess, logApiError } from "@/lib/api-logger";
```

2. Reemplazar `logger.info()` con `logApiStart()`:

```typescript
// Antes
logger.info({ slug }, "Operación iniciada");

// Después
const startTime = Date.now();
const context = logApiStart(request, "nombre_operacion", { params: { slug } });
```

3. Agregar `logApiSuccess()` antes de retornar:

```typescript
const duration = Date.now() - startTime;
logApiSuccess(context, "nombre_operacion", { duration, recordCount: result.length });
```

4. Reemplazar `logger.error()` con `logApiError()` y pasar contexto a `handleApiError()`:

```typescript
// Antes
logger.error({ error }, "Error");
return handleApiError(error);

// Después
logApiError(context, "nombre_operacion", { error });
return handleApiError(error, context);
```

## Conclusión

Los logs no son solo para "ver si algo pasó". Son herramientas para resolver incidentes en minutos. Contexto, niveles correctos, códigos de error y correlación entre servicios convierten el caos en señal.

**No es más logging. Es logging que sirve.**
