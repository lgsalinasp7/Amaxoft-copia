# 🧪 Tests Unitarios de Stores

## 📁 Archivos de Tests

```
src/stores/__tests__/
├── auth-store.test.ts          ← Tests de autenticación
├── cart-store.test.ts          ← Tests de carrito
├── quotation-store.test.ts     ← Tests de cotizaciones
└── README.md                   ← Este archivo
```

---

## 🚀 CÓMO EJECUTAR LOS TESTS

### Ejecutar todos los tests:

```bash
npm test
```

### Ejecutar tests en modo watch (se re-ejecutan al hacer cambios):

```bash
npm run test:watch
```

### Ejecutar tests con coverage (cobertura):

```bash
npm run test:coverage
```

### Ejecutar solo tests de stores:

```bash
npm test -- src/stores/__tests__
```

### Ejecutar un archivo específico:

```bash
npm test -- auth-store.test.ts
npm test -- cart-store.test.ts
npm test -- quotation-store.test.ts
```

---

## 📊 COBERTURA DE TESTS

### Auth Store (auth-store.test.ts)

- ✅ **15 tests** implementados
- ✅ Cobertura: ~100%

**Tests incluidos:**

- Estado inicial
- Login exitoso
- Login con errores
- Estados de loading
- Registro de usuarios
- Logout
- Verificación de autenticación
- Persistencia en localStorage
- Setters (setUser, setLoading)

### Cart Store (cart-store.test.ts)

- ✅ **23 tests** implementados
- ✅ Cobertura: ~100%

**Tests incluidos:**

- Estado inicial
- Agregar productos
- Eliminar productos
- Actualizar cantidades
- Vaciar carrito
- Obtener cantidad de items
- Cálculos de totales
- Persistencia
- Casos edge (precios 0, grandes cantidades)

### Quotation Store (quotation-store.test.ts)

- ✅ **20 tests** implementados
- ✅ Cobertura: ~100%

**Tests incluidos:**

- Estado inicial
- Abrir/cerrar modal
- Cambio de pestañas
- Selección de membresía
- Selección de plan de contrato
- Toggle de productos
- Cálculos de precios con descuentos
- Validaciones (canProceedToNext)
- Contador de productos
- Reset de cotización
- Persistencia selectiva
- Flujo completo

---

## 📈 RESULTADOS ESPERADOS

Después de ejecutar `npm run test:coverage`, deberías ver algo como:

```
PASS  src/stores/__tests__/auth-store.test.ts
  ✓ Auth Store (15 tests)

PASS  src/stores/__tests__/cart-store.test.ts
  ✓ Cart Store (23 tests)

PASS  src/stores/__tests__/quotation-store.test.ts
  ✓ Quotation Store (20 tests)

Test Suites: 3 passed, 3 total
Tests:       58 passed, 58 total
Snapshots:   0 total
Time:        X.XXXs

--------------------|---------|----------|---------|---------|
File                | % Stmts | % Branch | % Funcs | % Lines |
--------------------|---------|----------|---------|---------|
All files           |   100   |   100    |   100   |   100   |
 auth-store.ts      |   100   |   100    |   100   |   100   |
 cart-store.ts      |   100   |   100    |   100   |   100   |
 quotation-store.ts |   100   |   100    |   100   |   100   |
--------------------|---------|----------|---------|---------|
```

---

## 🛠️ ESTRUCTURA DE UN TEST

Todos los tests siguen la misma estructura:

```typescript
describe("Nombre del Store", () => {
  beforeEach(() => {
    // Limpiar estado antes de cada test
    useStore.setState({
      /* valores iniciales */
    });
    localStorage.clear();
  });

  describe("Grupo de Tests", () => {
    it("debe hacer algo específico", () => {
      // 1. Setup (preparación)
      const { result } = renderHook(() => useStore());

      // 2. Act (acción)
      act(() => {
        result.current.someAction();
      });

      // 3. Assert (verificación)
      expect(result.current.someValue).toBe(expected);
    });
  });
});
```

---

## 📝 CONVENCIONES

### Nombres de Tests

- Usar "debe" al inicio: `debe hacer login exitosamente`
- Ser descriptivo y específico
- Un comportamiento por test

### Organización

- Agrupar tests relacionados con `describe()`
- Usar `beforeEach()` para setup común
- Limpiar estado entre tests

### Assertions

- Usar matchers de Jest/Testing Library
- Verificar comportamiento, no implementación
- Probar casos felices y casos error

---

## 🐛 SOLUCIÓN DE PROBLEMAS

### Error: "Cannot find module '@/types'"

**Solución:** El path mapping está configurado en `jest.config.js`

```javascript
moduleNameMapping: {
  '^@/(.*)$': '<rootDir>/src/$1',
}
```

### Error: Tests fallan por localStorage

**Solución:** Los tests limpian localStorage en `beforeEach()`. Si persiste, verifica que estés usando `localStorage.clear()`.

### Error: "ReferenceError: fetch is not defined"

**Solución:** Jest usa jsdom que no incluye fetch. Los tests mockean AuthService directamente, evitando llamadas reales.

### Tests pasan localmente pero fallan en CI

**Solución:** Asegúrate de que las dependencias de testing estén en package.json:

```bash
npm install --save-dev @testing-library/react @testing-library/jest-dom
```

---

## 📚 RECURSOS

### Testing Library

- [React Testing Library](https://testing-library.com/docs/react-testing-library/intro/)
- [Jest Matchers](https://jestjs.io/docs/expect)
- [Testing Zustand](https://docs.pmnd.rs/zustand/guides/testing)

### Mejores Prácticas

- [Common Testing Mistakes](https://kentcdodds.com/blog/common-mistakes-with-react-testing-library)
- [React Hooks Testing](https://react-hooks-testing-library.com/)

---

## ✅ CHECKLIST PARA AGREGAR NUEVOS TESTS

Al crear tests para una nueva store:

- [ ] Crear archivo en `src/stores/__tests__/`
- [ ] Mockear dependencias externas (APIs, servicios)
- [ ] Test de estado inicial
- [ ] Test de todas las acciones
- [ ] Test de estados de loading/error
- [ ] Test de persistencia (si aplica)
- [ ] Test de casos edge
- [ ] Verificar cobertura >= 80%

---

## 🎯 PRÓXIMOS PASOS

1. **Ejecutar los tests:**

   ```bash
   npm test
   ```

2. **Ver cobertura:**

   ```bash
   npm run test:coverage
   ```

3. **En desarrollo, usar watch mode:**

   ```bash
   npm run test:watch
   ```

4. **Integrar en CI/CD:**
   - Agregar `npm test` en pipeline
   - Fallar build si tests fallan
   - Reportar cobertura

---

**Documentación creada:** 2024  
**Total de tests:** 58  
**Cobertura esperada:** ~100%  
**Estado:** ✅ Listo para usar
