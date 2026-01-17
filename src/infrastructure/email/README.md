# Email Infrastructure

Sistema de emails para Amaxoft.

## Componentes

### Email Queue

Cola asíncrona para procesamiento de emails. Usa `setImmediate` para no bloquear el thread principal.

```typescript
import { emailQueue } from "@/infrastructure/email";

// Agregar email a la cola
await emailQueue.add("welcome", {
  user: userObject,
  quotation: quotationObject,
});
```

### Email Service

Servicio para envío de diferentes tipos de emails.

```typescript
import { EmailService } from "@/infrastructure/email";

// Enviar email de bienvenida
await EmailService.sendWelcomeWithQuotation(user, quotation);

// Enviar credenciales
await EmailService.sendUserCredentials(user, tempPassword, {
  role: "USST",
  hasDashboardAccess: false,
});
```

## Tipos de Email Soportados

| Tipo         | Descripción                        |
| ------------ | ---------------------------------- |
| welcome      | Email de bienvenida con cotización |
| quotation    | Notificación de cotización         |
| notification | Notificación general               |
| credentials  | Credenciales de usuario            |

## Notas

- En producción, considerar migrar a BullMQ con Redis
- Los emails se procesan de forma asíncrona
- Errores se registran en el logger
