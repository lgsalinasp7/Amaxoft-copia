# 🔧 Solución Rápida: Error de Conexión PostgreSQL Cerrada

## ❌ Error que estás viendo

```
prisma:error Error in PostgreSQL connection: Error { kind: Closed, cause: None }
```

Este error aparece después de varios minutos sin usar la aplicación.

---

## ✅ Solución en 3 Pasos

### **Paso 1: Actualizar tu `DATABASE_URL`**

Abre tu archivo `.env.local` y actualiza tu `DATABASE_URL` para incluir estos parámetros:

**Antes:**

```env
DATABASE_URL="postgresql://usuario:contraseña@host:5432/db?sslmode=require"
```

**Después (con parámetros de timeout):**

```env
DATABASE_URL="postgresql://usuario:contraseña@host:5432/db?sslmode=require&pgbouncer=true&connect_timeout=60&pool_timeout=20&connection_limit=10&statement_cache_size=0"
```

⚠️ **IMPORTANTE:** El parámetro `statement_cache_size=0` es **CRÍTICO** si usas PgBouncer (como Neon). Sin él, seguirás viendo el error.

### **Paso 2: Verificar tu configuración**

Ejecuta este script para verificar que todo esté correcto:

```bash
node scripts/check-database-url.js
```

El script te dirá si tu configuración es correcta y te sugerirá mejoras si es necesario.

### **Paso 3: Reiniciar el servidor**

```bash
# Detén el servidor actual (Ctrl + C)

# Opcional: Limpiar caché
rm -rf .next

# Reiniciar el servidor
npm run dev
```

---

## 🎯 ¿Qué hacen estos parámetros?

| Parámetro              | Valor  | ¿Para qué sirve?                                                     |
| ---------------------- | ------ | -------------------------------------------------------------------- |
| `connect_timeout`      | `60`   | Tiempo máximo (segundos) para establecer una nueva conexión          |
| `pool_timeout`         | `20`   | Tiempo máximo (segundos) para obtener una conexión del pool          |
| `connection_limit`     | `10`   | Número máximo de conexiones simultáneas                              |
| `statement_cache_size` | `0`    | **CRÍTICO** Desactiva prepared statements (necesario para PgBouncer) |
| `pgbouncer`            | `true` | Optimiza para PgBouncer (si usas Neon)                               |

Estos parámetros previenen que Prisma intente usar conexiones que PostgreSQL ya cerró por inactividad.

---

## 📋 Ejemplo Completo

### Si usas **Neon** (recomendado para este proyecto):

```env
DATABASE_URL="postgresql://neondb_owner:TuPassword123@ep-jolly-morning-ahqdm7y6-pooler.c-3.us-east-1.aws.neon.tech:5432/neondb?sslmode=require&pgbouncer=true&connect_timeout=60&pool_timeout=20&connection_limit=10&statement_cache_size=0"
```

**Notas importantes:**

- Asegúrate de usar el endpoint `-pooler` en el host (ejemplo: `ep-nombre-pooler.region.aws.neon.tech`)
- El parámetro `statement_cache_size=0` es **ESENCIAL** - sin él, el error persistirá

### Si usas **PostgreSQL local o estándar**:

```env
DATABASE_URL="postgresql://postgres:password@localhost:5432/mydb?sslmode=prefer&connect_timeout=60&pool_timeout=20&connection_limit=10&statement_cache_size=0"
```

---

## ⚠️ Si tu contraseña tiene caracteres especiales

Debes codificar los caracteres especiales en la URL:

| Carácter | Código |
| -------- | ------ |
| `@`      | `%40`  |
| `#`      | `%23`  |
| `%`      | `%25`  |
| `&`      | `%26`  |

**Ejemplo:**

- Contraseña original: `Mi@Pass#123`
- Contraseña codificada: `Mi%40Pass%23123`

```env
DATABASE_URL="postgresql://user:Mi%40Pass%23123@host:5432/db?..."
```

---

## 🧪 Probar que funciona

1. **Reinicia el servidor** con `npm run dev`
2. **Usa la aplicación** normalmente
3. **Espera 5-10 minutos** sin hacer nada
4. **Haz una petición** (navega a cualquier página)
5. **Verifica que NO aparezca el error** en los logs

---

## 🆘 Si aún tienes problemas

### 1. Verifica que el archivo sea correcto

```bash
# En Windows PowerShell
Get-Content .env.local | Select-String "DATABASE_URL"

# En terminal Linux/Mac
grep DATABASE_URL .env.local
```

### 2. Verifica la conexión directa

```bash
npm run db:studio
```

Si Prisma Studio se abre, la conexión funciona.

### 3. Revisa los logs del servidor

Busca mensajes específicos de error para identificar el problema exacto.

---

## 📚 Documentación adicional

- Ver `.cursor/rules/prisma-connection-timeout.mdc` para información detallada
- Ver `GUIA_CONFIGURACION_ENV.md` para configuración completa de variables de entorno

---

## ✅ Checklist Final

- [ ] Actualicé `DATABASE_URL` con los parámetros de timeout
- [ ] Si uso Neon, agregué `pgbouncer=true` y uso endpoint `-pooler`
- [ ] Codifiqué caracteres especiales en mi contraseña (si aplica)
- [ ] Ejecuté `node scripts/check-database-url.js`
- [ ] Reinicié el servidor con `npm run dev`
- [ ] Probé después de varios minutos de inactividad
- [ ] El error ya NO aparece ✅

---

**¡Listo!** Con estos cambios, el error de conexión cerrada debería estar resuelto.
