# Checklist de Cobertura Swagger para Endpoints Backend

Este documento lista todos los endpoints del backend agrupados por módulo y su estado de documentación Swagger (`@swagger`).

- [x] = Documentado con Swagger
- [ ] = Falta documentación Swagger

## Endpoints por Módulo

### Usuarios

- [x] /api/users/search (GET)
- [x] /api/users/generate-id (POST)
- [x] /api/users/check-email (GET)
- [x] /api/users/complete-profile (POST)
- [x] /api/users/documents (GET, POST)
- [x] /api/users/documents/upload-url (POST)
- [x] /api/users/[id] (GET, PUT, DELETE)
- [x] /api/users/[id]/membership-history (GET)
- [x] /api/users/[id]/validate-profile (POST)
- [x] /api/users/[id]/change-membership (POST)
- [x] /api/users/profile/avatar (GET, POST)

### Tenants

- [x] /api/tenants (GET, POST)
- [x] /api/tenants/summary (GET)
- [x] /api/tenants/[id] (GET, PATCH, DELETE)
- [x] /api/tenants/[id]/suspend (POST)
- [x] /api/tenants/[id]/provision (POST)
- [x] /api/tenants/[id]/reactivate (POST)
- [x] /api/tenants/[id]/impersonate (POST)
- [x] /api/tenants/[id]/delete (POST)

### Auth

- [x] /api/auth/login (POST)
- [x] /api/auth/logout (POST)
- [x] /api/auth/me (GET)
- [x] /api/auth/forgot-password (POST)
- [x] /api/auth/reset-password (POST)
- [x] /api/auth/google/callback (GET)
- [x] /api/auth/register (POST)
- [x] /api/auth/confirm (POST)

### Pagos

- [x] /api/payments (GET, POST)
- [x] /api/payments/[id] (GET, PUT, DELETE)
- [x] /api/payments/bank-accounts (GET)
- [x] /api/payments/create-preference (POST)
- [x] /api/payments/process-brick (POST)
- [x] /api/payments/methods (GET)
- [x] /api/payments/validate (POST)
- [x] /api/payments/complete (POST)
- [x] /api/payments/[id]/process (POST)

### Membresías

- [x] /api/memberships (GET, POST)
- [x] /api/memberships/[id] (GET, PUT, DELETE)
- [x] /api/memberships/acquire (POST)

### Invitaciones y Tenant-Auth

- [x] /api/tenant-auth/invitations (GET, POST)
- [x] /api/tenant-auth/invitations/accept (POST)
- [x] /api/tenant-auth/invitations/validate (GET)
- [x] /api/tenant-auth/invitations/[invitationId] (DELETE)
- [x] /api/tenant-auth/invitations/[invitationId]/resend (POST)
- [x] /api/tenant-auth/access (GET, POST, PUT, DELETE)
- [x] /api/tenant-auth/enter (POST)
- [x] /api/tenant-auth/refresh (POST)
- [x] /api/tenant-auth/permissions (GET)
- [x] /api/tenant-auth/my-tenants (GET)

### Otros módulos principales

- [x] /api/products (GET, POST)
- [x] /api/products/[id] (GET, PUT, DELETE)
- [x] /api/categories (GET)
- [x] /api/contract-plans (GET)
- [x] /api/discount-codes (GET, POST)
- [x] /api/discount-codes/validate (POST)
- [x] /api/discount-codes/[code] (GET)
- [x] /api/ciiu/sections (GET)
- [x] /api/ciiu/codes (GET)
- [x] /api/tax-obligations (GET)
- [x] /api/stats (GET)
- [x] /api/notifications (GET, POST)
- [x] /api/notifications/[id] (GET, PUT, DELETE)
- [x] /api/notifications/[id]/read (POST)
- [x] /api/invoices (GET, POST)
- [x] /api/invoices/[id] (GET, PUT, DELETE)
- [x] /api/invoices/[id]/xml (GET)
- [x] /api/invoices/consecutive/next (GET)

### Endpoints utilitarios y carga de archivos

- [x] /api/upload/image (POST)
- [x] /api/upload/document (POST)
- [x] /api/test-email (POST)
- [x] /api/test-all-emails (POST)
- [x] /api/webhooks/mercado-pago (POST)

### Otros (agregar según se detecten)

- [ ] ...

---

_Actualiza este checklist conforme se agreguen o documenten nuevos endpoints._
