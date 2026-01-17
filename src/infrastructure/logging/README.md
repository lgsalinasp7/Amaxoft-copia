# Logging Infrastructure

Sistema de logging centralizado para Amaxoft.

## Características

- Soporte para Edge Runtime (middleware) y Node.js Runtime (APIs)
- Detección automática del runtime
- Usa Pino en Node.js y logger simplificado en Edge

## Uso

```typescript
import { logger } from "@/infrastructure/logging";

// Logging básico
logger.info("Mensaje simple");
logger.debug({ userId: "123" }, "Usuario procesado");
logger.error({ error }, "Error al procesar");

// Child logger con contexto
const userLogger = logger.child({ userId: "123" });
userLogger.info("Acción del usuario");
```

## Niveles de Log

| Nivel | Uso                                   |
| ----- | ------------------------------------- |
| debug | Información detallada para desarrollo |
| info  | Eventos importantes                   |
| warn  | Situaciones anómalas pero no críticas |
| error | Errores que requieren atención        |

## Configuración

Variable de entorno `LOG_LEVEL` (default: "info"):

- debug
- info
- warn
- error

## Runtime Detection

El logger detecta automáticamente el runtime:

- **Edge Runtime**: Usa logger simplificado con console.\*
- **Node.js Runtime**: Usa Pino para mejor rendimiento y formato
