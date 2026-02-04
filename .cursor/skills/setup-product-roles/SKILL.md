# Skill: Configurar Roles y Permisos para Nuevos Productos Multi-Tenant

## Propósito

Este skill documenta el proceso completo para agregar roles y permisos cuando se crea un nuevo producto multi-tenant en el sistema Amaxoft. El proceso debe seguirse cada vez que se agrega un nuevo `appType` al sistema.

## Contexto

El sistema Amaxoft usa un modelo multi-tenant donde cada tenant puede tener uno o más productos asociados. Cada producto (`appType`) tiene su propio conjunto de roles y permisos que se gestionan dinámicamente desde el módulo Maestros.

## Productos Actuales

Los productos REALES actualmente en el sistema son:

- **adm-gerencial**: ADM Gerencial (gestión de proyectos tradicional)
- **adm-proyectos**: ADM Proyectos (gestión de proyectos con Scrum)
- **adm-reservas**: ADM Restaurante (gestión de reservas)

## Proceso Paso a Paso

### Paso 1: Definir Permisos Predefinidos

**Archivo:** `prisma/seed-roles.ts` y `src/modules/role-management/types/role.types.ts`

Agregar una nueva sección en `PREDEFINED_PERMISSIONS` con el `appType` como clave:

```typescript
const PREDEFINED_PERMISSIONS: Record<string, PredefinedPermission[]> = {
  // ... productos existentes
  "nuevo-app-type": [
    {
      code: "modulo.accion",
      name: "Nombre del Permiso",
      description: "Descripción clara del permiso",
      module: "modulo",
    },
    // ... más permisos
  ],
};
```

**Consideraciones:**

- Los permisos deben estar alineados con el menú del sidebar del producto
- Usar convención `modulo.accion` (ej: `ordenes.crear`, `proyectos.ver`)
- Agrupar permisos por módulo lógico
- Incluir permisos comunes: `usuarios.*`, `configuracion.*`, `reportes.*`

**Ejemplo para ADM Gerencial:**

```typescript
"adm-gerencial": [
  { code: "ordenes.ver", name: "Ver Órdenes", module: "ordenes", ... },
  { code: "ordenes.crear", name: "Crear Órdenes", module: "ordenes", ... },
  { code: "recursos.equipo.ver", name: "Ver Equipo", module: "recursos", ... },
  // ...
]
```

### Paso 2: Definir Roles Predefinidos

**Archivo:** `prisma/seed-roles.ts` y `src/modules/role-management/types/role.types.ts`

Agregar una nueva sección en `PREDEFINED_ROLES`:

```typescript
const PREDEFINED_ROLES: Record<string, PredefinedRole[]> = {
  // ... productos existentes
  "nuevo-app-type": [
    {
      name: "PROPIETARIO",
      displayName: "Propietario",
      description: "Dueño del tenant con acceso total",
      level: 100,
      isDefault: false,
      isSystem: true,
      permissions: ["*"], // Todos los permisos
    },
    {
      name: "ADMIN",
      displayName: "Administrador",
      description: "Administrador con acceso completo",
      level: 90,
      isDefault: false,
      isSystem: false,
      permissions: [
        "modulo1.ver",
        "modulo1.crear",
        "modulo1.editar",
        // ... lista completa de permisos
      ],
    },
    // ... más roles
  ],
};
```

**Roles Estándar Recomendados:**

- **PROPIETARIO** (level 100, isSystem: true): Acceso total con `permissions: ["*"]`
- **ADMIN** (level 90): Acceso completo excepto eliminaciones críticas
- **SUPERVISOR/GERENTE** (level 50-70): Gestión operativa sin eliminaciones
- **COLABORADOR** (level 10, isDefault: true): Acceso básico para usuarios regulares
- **VISUALIZADOR** (level 1): Solo lectura

**Consideraciones:**

- El rol con `isDefault: true` será asignado automáticamente a nuevos usuarios
- Los roles con `isSystem: true` no pueden ser modificados ni eliminados
- Los niveles determinan jerarquía (mayor nivel = más permisos)

### Paso 3: Agregar a APP_TYPE_CONFIGS

**Archivo:** `prisma/seed-roles.ts`

Agregar entrada en el array `APP_TYPE_CONFIGS`:

```typescript
const APP_TYPE_CONFIGS = [
  // ... productos existentes
  {
    appType: "nuevo-app-type",
    name: "Nombre del Producto",
    description: "Descripción del producto",
  },
];
```

### Paso 4: Actualizar Servicio de Roles

**Archivo:** `src/modules/role-management/services/role-management.service.ts`

Actualizar el objeto `names` en el método `initializeAppType`:

```typescript
const names: Record<string, string> = {
  "adm-gerencial": "ADM Gerencial",
  "adm-proyectos": "ADM Proyectos",
  "adm-reservas": "ADM Restaurante",
  "nuevo-app-type": "Nombre del Producto", // Agregar aquí
};
```

### Paso 5: Sincronizar Cambios

**IMPORTANTE:** Los cambios deben estar sincronizados en ambos archivos:

- `prisma/seed-roles.ts` (usado para seeding de BD)
- `src/modules/role-management/types/role.types.ts` (usado por el servicio en runtime)

Asegurarse de que `PREDEFINED_PERMISSIONS` y `PREDEFINED_ROLES` sean idénticos en ambos archivos.

### Paso 6: Inicialización Automática

La inicialización automática de roles se ejecuta cuando:

1. Se crea un nuevo tenant desde el flujo de pago (`payments/validate/route.ts`)
2. Se aprovisiona un tenant manualmente (`tenant.service.ts` método `provision`)

**Verificar que el código incluya:**

```typescript
// En tenant.service.ts o payments/validate/route.ts
try {
  const { roleManagementService } = await import("@/modules/role-management");
  await roleManagementService.initializeAppType(tenant.appType);
  logger.info({ appType: tenant.appType }, "Roles initialized for tenant");
} catch (error) {
  logger.warn({ error, appType: tenant.appType }, "Failed to initialize roles (non-critical)");
  // No fallar el aprovisionamiento si falla la inicialización
}
```

### Paso 7: Actualizar Documentación

**Archivo:** `.cursor/rules/maestros-module.mdc`

Actualizar la sección "Maestros Disponibles" para incluir el nuevo producto:

```markdown
Permite definir roles y permisos dinámicos para cada tipo de aplicación:

- **adm-gerencial**: ADM Gerencial
- **adm-proyectos**: ADM Proyectos
- **adm-reservas**: ADM Restaurante
- **nuevo-app-type**: Nombre del Producto
```

## Verificación

Después de completar todos los pasos:

1. **Ejecutar seed manualmente** (opcional, para verificar):

   ```bash
   npx ts-node prisma/seed-roles.ts
   ```

2. **Crear un tenant de prueba** con el nuevo `appType`

3. **Verificar en Maestros:**
   - Ir a `/dashboard/maestros/roles`
   - El nuevo producto debe aparecer en la lista
   - Los roles predefinidos deben estar creados
   - Los permisos deben estar disponibles para asignar

4. **Verificar en el Tenant:**
   - Los roles deben estar disponibles al invitar usuarios
   - Los permisos deben funcionar correctamente en las páginas

## Estructura de Archivos Modificados

```
prisma/
└── seed-roles.ts                    # PREDEFINED_PERMISSIONS, PREDEFINED_ROLES, APP_TYPE_CONFIGS

src/modules/role-management/
├── types/
│   └── role.types.ts               # PREDEFINED_PERMISSIONS, PREDEFINED_ROLES (sincronizar)
└── services/
    └── role-management.service.ts  # names object en initializeAppType

.cursor/rules/
└── maestros-module.mdc             # Documentación de productos disponibles
```

## Ejemplo Completo: ADM Gerencial

Ver los archivos mencionados para ver un ejemplo completo de cómo se configuró ADM Gerencial con:

- Permisos para: órdenes, actividades, proyectos, recursos, plantillas, clientes, reportes, usuarios, configuración
- Roles: PROPIETARIO, ADMIN, SUPERVISOR, COLABORADOR, VISUALIZADOR

## Notas Importantes

1. **NO eliminar productos existentes** sin verificar que no haya tenants activos usando ese `appType`
2. **Mantener consistencia** entre `seed-roles.ts` y `role.types.ts`
3. **Los permisos deben reflejar el menú** del sidebar del producto
4. **La inicialización es no-blocking** - no debe fallar el aprovisionamiento si falla
5. **Los roles de sistema** (`isSystem: true`) no pueden ser modificados por usuarios

## Troubleshooting

**Problema:** El producto no aparece en Maestros

- Verificar que esté en `APP_TYPE_CONFIGS`
- Ejecutar seed manualmente si es necesario

**Problema:** Los roles no se inicializan automáticamente

- Verificar que `initializeAppType` esté siendo llamado en `tenant.service.ts` y `payments/validate/route.ts`
- Revisar logs para errores de inicialización

**Problema:** Permisos no funcionan en el frontend

- Verificar que los códigos de permisos coincidan exactamente
- Verificar que el hook `usePermissions` esté usando el código correcto
