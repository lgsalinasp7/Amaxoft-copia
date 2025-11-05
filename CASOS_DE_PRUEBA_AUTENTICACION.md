# 🧪 Casos de Prueba: Sistema de Autenticación y Dashboard

**Fecha**: 20 de Octubre, 2025  
**Fase**: Semana 1-2 - Autenticación y Gestión de Usuarios  
**Estado**: ✅ Implementado - ⏳ Pendiente de Pruebas

---

## ⚠️ NOTA IMPORTANTE ANTES DE PROBAR

### Generar Cliente de Prisma

Antes de ejecutar las pruebas, necesitas generar el cliente de Prisma con el nuevo campo `password`:

```bash
# Detener el servidor si está corriendo (Ctrl+C)

# Generar cliente de Prisma
npm run db:generate

# O si falla, intentar:
npx prisma generate

# Iniciar servidor nuevamente
npm run dev
```

**Si sigue dando error de permisos en Windows**: Cierra todos los procesos de Node.js y VSCode, luego vuelve a intentar.

---

## 📋 FLUJO COMPLETO: Landing Page → Registro → Dashboard

### 🎯 Caso de Prueba 1: Registro de Usuario Nuevo (Persona Natural)

**Objetivo**: Validar que un usuario puede registrarse como persona natural y acceder al dashboard.

**URL Inicial**: `http://localhost:3000/`

#### Pasos Detallados:

1. **Navegar a la Landing Page**
   - Abre `http://localhost:3000/` en tu navegador
   - Verifica que la página carga correctamente

2. **Ir a la sección de Membresías**
   - Scroll hacia abajo o usa el menú de navegación
   - Busca la sección "Membresías"
   - Deberías ver 3 planes: Básico, Pro, Plus

3. **Seleccionar un Plan**
   - Click en "Seleccionar Plan" en cualquiera de las membresías
   - Esto debería abrir un modal o llevarte a la siguiente sección

4. **Botón de Cotización**
   - Click en el botón "Generar Cotización" o "Cotizar"
   - **Comportamiento Actual**: Por ahora, simplemente navega a `/auth/register`
   - **Comportamiento Futuro**: Se implementará para guardar la selección y redirigir

5. **Página de Registro**
   - URL actual: `http://localhost:3000/auth/register`
   - Completa el formulario con estos datos de prueba:

   ```
   📝 DATOS DE PRUEBA - PERSONA NATURAL
   
   Tipo de Persona: ✓ Persona Natural
   
   --- Datos Comunes ---
   Email: juan.perez@test.com
   Contraseña: Test1234567!
   Confirmar Contraseña: Test1234567!
   Teléfono: +57 300 123 4567
   Ciudad: Bogotá
   Departamento: Cundinamarca
   Dirección: Calle 123 #45-67 Apt 301
   
   --- Datos Persona Natural ---
   Nombre Completo: Juan Pérez González
   Tipo de Documento: Cédula de Ciudadanía
   Número de Documento: 1012345678
   Régimen Tributario: Simplificado
   Número RUT: (opcional, déjalo vacío)
   ```

6. **Click en "Crear cuenta"**
   - El botón debería mostrar "Registrando..." con un spinner
   - Espera 2-3 segundos

7. **Redirección Automática al Dashboard**
   - URL nueva: `http://localhost:3000/dashboard`
   - Deberías ver el dashboard con tu información

#### ✅ Resultados Esperados:

- [x] Formulario de registro acepta todos los datos
- [x] No hay errores de validación
- [x] Usuario es creado en la base de datos
- [x] Token JWT es generado y guardado en localStorage
- [x] Usuario es redirigido a `/dashboard`
- [x] Dashboard muestra información del usuario:
  - ID: `USST-000001` (o el siguiente número si ya hay usuarios)
  - Nombre: "Juan Pérez González"
  - Email visible en el dropdown
  - Rol: "Usuario Estándar"

#### 🔍 Cómo Verificar:

**1. En el Navegador (DevTools)**
```javascript
// Abrir Console (F12)
// Verificar localStorage:
localStorage.getItem('accessToken')  // Debe mostrar un JWT largo
localStorage.getItem('user')          // Debe mostrar el objeto del usuario
JSON.parse(localStorage.getItem('user'))  // Ver estructura completa
```

**2. En Prisma Studio**
```bash
# En otra terminal
npm run db:studio
```
- Navega a la tabla `User`
- Busca el usuario con email `juan.perez@test.com`
- Verifica:
  - `customId` = "USST-000001"
  - `password` tiene un hash (empieza con $2a$ o $2b$)
  - `role` = "USST"
  - `isActive` = true
- Navega a la tabla `Profile`
- Encuentra el perfil relacionado con el userId
- Verifica todos los campos guardados

**3. En los Logs del Servidor**
```
Busca en la consola del servidor:
🔐 [REGISTER] Inicio del proceso de registro
🔐 [REGISTER] Verificando rate limit...
✅ [REGISTER] Rate limit OK
✅ [REGISTER] Datos validados para: juan.perez@test.com
✅ [REGISTER] Email disponible
✅ [REGISTER] Contraseña hasheada
✅ [REGISTER] Usuario creado: USST-000001
✅ [REGISTER] Token generado
✅ [REGISTER] Audit log creado
```

**4. En la Tabla AuditLog**
- Abre Prisma Studio
- Tabla `AuditLog`
- Busca el registro con action = "REGISTER"
- Verifica que contiene el email y customId del nuevo usuario

---

### 🎯 Caso de Prueba 2: Registro de Usuario (Persona Jurídica)

**Objetivo**: Validar registro de empresa.

#### Datos de Prueba:

```
📝 DATOS DE PRUEBA - PERSONA JURÍDICA

Tipo de Persona: ✓ Persona Jurídica

--- Datos Comunes ---
Email: contacto@empresatest.com
Contraseña: Empresa2024!
Confirmar Contraseña: Empresa2024!
Teléfono: +57 601 234 5678
Ciudad: Medellín
Departamento: Antioquia
Dirección: Carrera 50 #32-28 Of 502

--- Datos Persona Jurídica ---
Razón Social: Empresa de Pruebas S.A.S.
NIT: 900123456-7
Régimen Tributario: Responsable de IVA
Nombre del Representante Legal: María González Rodríguez
Cédula del Representante: 43987654
```

#### ✅ Verificar:

- Usuario creado con `name` = "Empresa de Pruebas S.A.S."
- Profile tiene todos los campos de empresa
- `customId` = "USST-000002" (siguiente número)
- En el dashboard aparece el nombre de la empresa con icono de edificio 🏢

---

### 🎯 Caso de Prueba 3: Login con Usuario Existente

**Objetivo**: Validar que usuarios registrados pueden iniciar sesión.

#### Pasos:

1. **Cerrar sesión** (si estás logueado)
   - Click en tu avatar en la esquina superior derecha
   - Click en "Cerrar sesión"
   - Deberías volver a la página de inicio

2. **Ir a Login**
   - Navega a `http://localhost:3000/auth/login`
   - O desde la landing page busca el enlace "Iniciar sesión"

3. **Ingresar Credenciales**
   ```
   Email: juan.perez@test.com
   Contraseña: Test1234567!
   ```

4. **Click en "Iniciar Sesión"**
   - Botón muestra "Iniciando sesión..." con spinner
   - Espera 1-2 segundos

5. **Redirección al Dashboard**
   - URL: `http://localhost:3000/dashboard`
   - Tu información debe aparecer completa

#### ✅ Verificar:

- Login exitoso
- Token JWT guardado
- Dashboard carga correctamente
- Header muestra:
  - Tu ID alfanumérico
  - Tu nombre completo
  - Badge con "Usuario Estándar"

---

### 🎯 Caso de Prueba 4: Validaciones de Formulario

**Objetivo**: Verificar que las validaciones funcionan correctamente.

#### 4.1 Email Inválido

```
Email: correo-invalido
Resultado Esperado: "Email inválido" o error similar
```

#### 4.2 Contraseñas No Coinciden

```
Contraseña: Test1234567!
Confirmar: Test1234567
Resultado Esperado: "Las contraseñas no coinciden"
```

#### 4.3 Contraseña Corta

```
Contraseña: 123
Resultado Esperado: "La contraseña debe tener al menos 8 caracteres"
```

#### 4.4 Email Duplicado

```
Intenta registrar dos veces el mismo email
Resultado Esperado: "Este email ya está registrado"
Status HTTP: 409 Conflict
```

#### 4.5 Campos Requeridos Vacíos

- Deja campos obligatorios vacíos
- Intenta enviar el formulario
- Resultado: Errores de validación en rojo debajo de cada campo

---

### 🎯 Caso de Prueba 5: Protección de Rutas

**Objetivo**: Verificar que el middleware protege las rutas correctamente.

#### 5.1 Acceso al Dashboard sin Autenticación

1. **Cierra sesión** si estás logueado
2. **Limpia localStorage**:
   ```javascript
   localStorage.clear()
   ```
3. **Intenta acceder** a `http://localhost:3000/dashboard`
4. **Resultado Esperado**: Redirección automática a `/auth/login?redirect=/dashboard`

#### 5.2 Acceso al Dashboard con Token Válido

1. Inicia sesión
2. Navega a `/dashboard`
3. **Resultado Esperado**: Acceso permitido, dashboard carga

#### 5.3 Token en las Peticiones API

```javascript
// En DevTools Console
const token = localStorage.getItem('accessToken');
console.log('Token:', token);

// El token debe ser un JWT con 3 partes separadas por puntos
// Ejemplo: eyJhbGciOiJIUzI1NiIs...
```

---

### 🎯 Caso de Prueba 6: Información en el Header del Dashboard

**Objetivo**: Validar que el header muestra toda la información requerida.

#### Desktop (Pantalla Grande)

Deberías ver en la esquina superior derecha:

```
┌─────────────────────────────────────┐
│  🔔  │  [AVATAR]  [USST-000001]     │
│         Juan Pérez González         │
│         🏢 Empresa Test (si aplica) │
└─────────────────────────────────────┘
```

#### Mobile (Pantalla Pequeña)

- Avatar solo, click para ver dropdown con toda la info
- Dropdown debe mostrar:
  - Badge con ID alfanumérico
  - Nombre completo
  - Empresa (si aplica)
  - Email
  - Badge con rol en español

---

### 🎯 Caso de Prueba 7: Flujo de Logout

**Objetivo**: Validar cierre de sesión correcto.

#### Pasos:

1. Estando logueado, click en tu avatar
2. Click en "Cerrar sesión"
3. **Verificar**:
   - Redirección a `/` (landing page)
   - localStorage limpio (sin token ni user)
   - Si intentas volver a `/dashboard`, te redirige a login

```javascript
// Verificar en Console
localStorage.getItem('accessToken')  // debe ser null
localStorage.getItem('user')          // debe ser null
```

---

## 🐛 Errores Comunes y Soluciones

### Error 1: "EPERM: operation not permitted" (Prisma Generate)

**Solución**:
```bash
# Cerrar VSCode y todas las terminales
# Abrir PowerShell como Administrador
cd C:\proyectoRicardo\amaxoft-admin
npm run db:generate
```

### Error 2: "Cannot find module '@prisma/client'"

**Solución**:
```bash
npm install @prisma/client
npm run db:generate
```

### Error 3: "Database connection error"

**Solución**:
- Verifica que tienes el archivo `.env` con la variable `DATABASE_URL`
- Copia de `.env.example` si es necesario
- Asegúrate que la URL de Neon es correcta

### Error 4: "User with email X already exists"

**Solución**: Normal si ya registraste ese email. Usa otro email o elimina el usuario desde Prisma Studio.

### Error 5: "Invalid credentials" al hacer login

**Solución**:
- Verifica que estás usando la contraseña correcta
- Si el usuario fue creado antes de implementar bcrypt, usa `password123` como contraseña temporal

---

## 📊 Checklist de Validación Completa

Marca cada item después de probarlo:

### Registro
- [ ] Registro de persona natural funciona
- [ ] Registro de persona jurídica funciona
- [ ] Validaciones de email funcionan
- [ ] Validaciones de contraseña funcionan
- [ ] Validaciones de campos requeridos funcionan
- [ ] Email duplicado muestra error 409
- [ ] Contraseña se hashea correctamente (bcrypt)
- [ ] ID alfanumérico se genera automáticamente
- [ ] Usuario se guarda en tabla User
- [ ] Profile se guarda en tabla Profile
- [ ] Audit log se crea con action REGISTER
- [ ] Token JWT se genera
- [ ] Token se guarda en localStorage
- [ ] Redirección a dashboard funciona

### Login
- [ ] Login con credenciales correctas funciona
- [ ] Login con credenciales incorrectas muestra error
- [ ] Token se actualiza en localStorage
- [ ] Audit log se crea con action LOGIN
- [ ] Redirección a dashboard funciona

### Dashboard
- [ ] Header muestra foto de perfil (o iniciales)
- [ ] Header muestra ID alfanumérico
- [ ] Header muestra nombre completo
- [ ] Header muestra empresa (si aplica)
- [ ] Dropdown muestra información completa
- [ ] Rol se muestra en español
- [ ] Notificaciones aparecen (mock con número 3)
- [ ] Layout es responsive (prueba en mobile)

### Seguridad
- [ ] Rutas protegidas redirigen si no hay token
- [ ] Token inválido redirige a login
- [ ] Logout limpia localStorage
- [ ] Middleware valida token correctamente
- [ ] Passwords nunca se muestran en logs

### Base de Datos
- [ ] Usuarios se crean correctamente
- [ ] Profiles se relacionan correctamente
- [ ] UserIdSequence incrementa por rol
- [ ] AuditLog registra acciones
- [ ] Passwords están hasheados

---

## 🚀 Próximos Pasos

Una vez validado todo lo anterior, estaremos listos para continuar con:

1. **Dashboard Pages** - Crear páginas de perfil, cotizaciones, pagos
2. **Sistema de Cotizaciones** - Formularios y estados
3. **Generación de PDF** - Templates profesionales
4. **Sistema de PIN** - Validación por email

---

## 📝 Reporte de Pruebas

Por favor, completa este formato después de probar:

```markdown
### Resultados de Pruebas - [Tu Nombre] - [Fecha]

**Navegador**: [Chrome/Firefox/Safari/Edge]
**Sistema Operativo**: [Windows/Mac/Linux]

#### Casos Exitosos:
- Caso 1: ✅ Funciona correctamente
- Caso 2: ✅ Funciona correctamente

#### Casos con Errores:
- Caso X: ❌ Error encontrado
  - Descripción: [Qué pasó]
  - Esperado: [Qué debería pasar]
  - Logs: [Copia los logs relevantes]

#### Comentarios Adicionales:
[Cualquier observación o sugerencia]
```

---

**¿Listo para comenzar las pruebas? Si encuentras algún error, comparte los logs y los detalles para que pueda ayudarte a resolverlo.**

