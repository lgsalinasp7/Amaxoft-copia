# Husky Git Hooks

Este proyecto usa Husky para automatizar validaciones antes de commits y pushes.

## Hooks Configurados

### Pre-commit
Ejecuta validaciones rápidas antes de cada commit:
- ✅ Lint con auto-fix
- ✅ Verificación de formato (Prettier)

**Tiempo estimado:** ~10-30 segundos

### Pre-push
Ejecuta validación completa antes de push:
- ✅ Lint
- ✅ Type check
- ✅ Build

**Tiempo estimado:** ~1-3 minutos

## Bypass (Solo en Emergencias)

Si necesitas hacer commit/push sin validaciones (NO RECOMENDADO):

```bash
# Saltar pre-commit
git commit --no-verify

# Saltar pre-push
git push --no-verify
```

⚠️ **Solo usar en casos de emergencia. Siempre es mejor corregir los errores.**

## Configuración

Los hooks se configuran automáticamente al ejecutar `npm install` gracias al script `prepare` en `package.json`.

## Troubleshooting

### Los hooks no se ejecutan
```bash
# Verificar que Husky está configurado
git config core.hooksPath

# Debería mostrar: .husky

# Si no, ejecutar:
git config core.hooksPath .husky
```

### Error de permisos (Linux/Mac)
```bash
chmod +x .husky/pre-commit
chmod +x .husky/pre-push
```

### En Windows
Los permisos de ejecución se manejan automáticamente. No se requiere acción adicional.

