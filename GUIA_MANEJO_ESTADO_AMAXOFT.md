# 📘 GUÍA PRÁCTICA DE MANEJO DE ESTADO - AMAXOFT

## 🎯 PARA DESARROLLADORES DEL EQUIPO

Esta guía te ayudará a trabajar con el manejo de estado en el proyecto Amaxoft.

---

## 🚀 INICIO RÁPIDO

### ¿Qué es Zustand?
Zustand es una librería minimalista para gestionar estado global en React. Es más simple que Redux y más potente que Context API.

### ¿Por qué Zustand?
- ✅ **Fácil de aprender** - API simple
- ✅ **Menos código** - Sin boilerplate
- ✅ **Mejor performance** - Re-renders optimizados
- ✅ **TypeScript nativo** - Excelente autocompletado
- ✅ **Persistencia built-in** - Guarda datos en localStorage

---

## 📦 STORES DISPONIBLES

### 1. Auth Store (`useAuthStore`)
**Ubicación:** `src/stores/auth-store.ts`

**Para qué sirve:** Manejo de autenticación de usuarios.

**Cómo usar:**
```typescript
import { useAuthStore } from '@/stores/auth-store';

function MiComponente() {
  // Obtener datos y funciones del store
  const { user, isAuthenticated, login, logout } = useAuthStore();
  
  // Usar en tu componente
  if (!isAuthenticated) {
    return <p>No estás logueado</p>;
  }
  
  return (
    <div>
      <p>Hola, {user?.name}</p>
      <button onClick={logout}>Cerrar sesión</button>
    </div>
  );
}
```

**Acciones disponibles:**
- `login(credentials)` - Iniciar sesión
- `register(credentials)` - Registrar usuario
- `logout()` - Cerrar sesión
- `checkAuth()` - Verificar autenticación
- `setUser(user)` - Actualizar usuario
- `setLoading(boolean)` - Control de carga

**Estado disponible:**
- `user` - Datos del usuario actual
- `isAuthenticated` - Si está logueado o no
- `isLoading` - Si está cargando

---

### 2. Cart Store (`useCartStore`)
**Ubicación:** `src/stores/cart-store.ts`

**Para qué sirve:** Manejo del carrito de compras.

**Cómo usar:**
```typescript
import { useCartStore } from '@/stores/cart-store';

function CarritoCompra() {
  const { items, total, addItem, removeItem, clearCart } = useCartStore();
  
  return (
    <div>
      <h2>Mi Carrito ({items.length} items)</h2>
      <p>Total: ${total}</p>
      
      <button onClick={() => addItem(producto, 1)}>
        Agregar producto
      </button>
      
      <button onClick={clearCart}>
        Vaciar carrito
      </button>
    </div>
  );
}
```

**Acciones disponibles:**
- `addItem(product, quantity)` - Agregar producto
- `removeItem(productId)` - Quitar producto
- `updateQuantity(productId, quantity)` - Cambiar cantidad
- `clearCart()` - Vaciar carrito
- `getItemQuantity(productId)` - Obtener cantidad

**Estado disponible:**
- `items` - Array de productos en el carrito
- `total` - Total a pagar
- `itemCount` - Cantidad de items

---

### 3. Quotation Store (`useQuotationStore`)
**Ubicación:** `src/stores/quotation-store.ts`

**Para qué sirve:** Manejo del flujo de cotizaciones (membresías, planes, productos).

**Cómo usar:**
```typescript
import { useQuotationStore } from '@/stores/quotation-store';

function ModalCotizacion() {
  const { 
    selectedMembership,
    selectedProducts,
    toggleProduct,
    getPricing 
  } = useQuotationStore();
  
  const pricing = getPricing();
  
  return (
    <div>
      <h2>Membresía: {selectedMembership?.name}</h2>
      <p>Productos seleccionados: {selectedProducts.length}</p>
      <p>Total con descuentos: ${pricing.finalTotal}</p>
    </div>
  );
}
```

**Acciones disponibles:**
- `openModal(membership)` - Abrir modal
- `closeModal()` - Cerrar modal
- `setActiveTab(tab)` - Cambiar pestaña
- `setSelectedMembership(membership)` - Seleccionar membresía
- `setSelectedContractPlan(plan)` - Seleccionar plan
- `toggleProduct(product)` - Agregar/quitar producto
- `resetQuotation()` - Resetear todo

**Funciones computadas:**
- `getPricing()` - Obtener precios calculados con descuentos
- `canProceedToNext()` - Verificar si puede avanzar
- `getTotalSelectedProducts()` - Contar productos

**Estado disponible:**
- `isOpen` - Si el modal está abierto
- `activeTab` - Pestaña activa actual
- `selectedMembership` - Membresía seleccionada
- `selectedContractPlan` - Plan de contrato seleccionado
- `selectedProducts` - Array de productos seleccionados
- `isAuthenticated` - Si el usuario está autenticado
- `clientData` - Datos del cliente

---

## 💡 PATRONES COMUNES

### Patrón 1: Leer estado
```typescript
// Obtener solo lo que necesitas
const user = useAuthStore(state => state.user);

// O con destructuring
const { user, isAuthenticated } = useAuthStore();
```

### Patrón 2: Modificar estado
```typescript
// Llamar a una acción
const login = useAuthStore(state => state.login);

await login({ email: 'usuario@mail.com', password: '123456' });
```

### Patrón 3: Escuchar cambios
```typescript
// El componente se re-renderiza automáticamente cuando cambia el estado
function MiComponente() {
  const user = useAuthStore(state => state.user);
  
  // Este componente se actualiza automáticamente cuando user cambia
  return <p>{user?.name}</p>;
}
```

### Patrón 4: Usar en efectos
```typescript
import { useEffect } from 'react';
import { useAuthStore } from '@/stores/auth-store';

function MiComponente() {
  const isAuthenticated = useAuthStore(state => state.isAuthenticated);
  
  useEffect(() => {
    if (!isAuthenticated) {
      // Redirigir al login
      router.push('/login');
    }
  }, [isAuthenticated]);
}
```

---

## 🛠️ CASOS DE USO COMUNES

### Caso 1: Verificar si el usuario está logueado
```typescript
import { useAuthStore } from '@/stores/auth-store';

function MiPagina() {
  const isAuthenticated = useAuthStore(state => state.isAuthenticated);
  
  if (!isAuthenticated) {
    return <div>Por favor inicia sesión</div>;
  }
  
  return <div>Contenido protegido</div>;
}
```

### Caso 2: Mostrar nombre del usuario
```typescript
import { useAuthStore } from '@/stores/auth-store';

function Header() {
  const user = useAuthStore(state => state.user);
  
  return (
    <header>
      <p>Bienvenido, {user?.name || 'Invitado'}</p>
    </header>
  );
}
```

### Caso 3: Hacer login
```typescript
import { useState } from 'react';
import { useAuthStore } from '@/stores/auth-store';

function LoginForm() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const login = useAuthStore(state => state.login);
  
  const handleSubmit = async (e) => {
    e.preventDefault();
    
    const result = await login({ email, password });
    
    if (result.success) {
      alert('Login exitoso!');
      // Redirigir...
    } else {
      alert('Error: ' + result.error);
    }
  };
  
  return (
    <form onSubmit={handleSubmit}>
      <input 
        value={email} 
        onChange={(e) => setEmail(e.target.value)}
        placeholder="Email"
      />
      <input 
        type="password"
        value={password} 
        onChange={(e) => setPassword(e.target.value)}
        placeholder="Contraseña"
      />
      <button type="submit">Iniciar Sesión</button>
    </form>
  );
}
```

### Caso 4: Agregar producto al carrito
```typescript
import { useCartStore } from '@/stores/cart-store';

function ProductCard({ producto }) {
  const addItem = useCartStore(state => state.addItem);
  
  const handleAgregar = () => {
    addItem(producto, 1); // Agregar 1 unidad
    alert('Producto agregado al carrito!');
  };
  
  return (
    <div>
      <h3>{producto.name}</h3>
      <p>${producto.price}</p>
      <button onClick={handleAgregar}>
        Agregar al carrito
      </button>
    </div>
  );
}
```

### Caso 5: Cotización con descuentos
```typescript
import { useQuotationStore } from '@/stores/quotation-store';

function ResumenCotizacion() {
  const { 
    selectedMembership, 
    selectedProducts,
    getPricing 
  } = useQuotationStore();
  
  const pricing = getPricing();
  
  return (
    <div>
      <h2>Resumen de Cotización</h2>
      
      <div>
        <h3>Membresía: {selectedMembership?.name}</h3>
        <p>Descuento: {selectedMembership?.discount}%</p>
      </div>
      
      <div>
        <h3>Productos ({selectedProducts.length}):</h3>
        {selectedProducts.map(p => (
          <p key={p.id}>{p.name} - ${p.basePrice}</p>
        ))}
      </div>
      
      <div>
        <p>Subtotal: ${pricing.subtotal}</p>
        <p>Descuento: -${pricing.totalDiscount}</p>
        <p>Total: ${pricing.finalTotal}</p>
      </div>
    </div>
  );
}
```

---

## ⚡ OPTIMIZACIÓN DE PERFORMANCE

### ❌ NO HACER - Suscribirse a todo el store
```typescript
// Esto causa re-renders innecesarios
const store = useAuthStore(); // ❌ Malo
```

### ✅ HACER - Suscribirse solo a lo necesario
```typescript
// Solo se re-renderiza cuando 'user' cambia
const user = useAuthStore(state => state.user); // ✅ Bueno

// O destructurando (también optimizado)
const { user } = useAuthStore(); // ✅ Bueno
```

### 🚀 AVANZADO - Selector personalizado
```typescript
// Para casos más complejos
const userName = useAuthStore(
  state => state.user?.name || 'Invitado'
); // ✅ Óptimo
```

---

## 🔍 DEBUGGING

### Ver el estado actual
```typescript
// En consola del navegador
console.log(useAuthStore.getState());

// O en tu componente
const state = useAuthStore.getState();
console.log('Estado actual:', state);
```

### Suscribirse a cambios (para debug)
```typescript
useEffect(() => {
  const unsubscribe = useAuthStore.subscribe(
    (state) => console.log('Estado cambió:', state)
  );
  
  return unsubscribe;
}, []);
```

### Ver localStorage
```typescript
// Abrir DevTools → Application → Local Storage
// Buscar:
// - auth-storage
// - cart-storage
// - quotation-store
```

---

## 🚨 ERRORES COMUNES Y SOLUCIONES

### Error 1: "Cannot read property 'name' of null"
```typescript
// ❌ Problema
const name = useAuthStore(state => state.user.name);

// ✅ Solución
const name = useAuthStore(state => state.user?.name);
```

### Error 2: El componente no se actualiza
```typescript
// ❌ Problema - no estás suscrito al store
function MiComponente() {
  // No usas el hook, solo llamas a la función
  useAuthStore.getState().login({ email, password });
}

// ✅ Solución - usa el hook
function MiComponente() {
  const login = useAuthStore(state => state.login);
  login({ email, password });
}
```

### Error 3: Estado no persiste
```typescript
// Verifica que el store tenga configurado persist:
persist(
  (set, get) => ({ /* ... */ }),
  { name: 'mi-storage' } // ← Esto es necesario
)
```

---

## 📝 CREAR UNA NUEVA STORE

Si necesitas agregar una nueva store, sigue este template:

```typescript
// src/stores/mi-nueva-store.ts
import { create } from 'zustand';
import { persist } from 'zustand/middleware';

// 1. Define tus tipos
interface MiState {
  // Estado
  data: any[];
  isLoading: boolean;
}

interface MiActions {
  // Acciones
  fetchData: () => Promise<void>;
  addData: (item: any) => void;
  clearData: () => void;
}

// 2. Crea el store
export const useMiStore = create<MiState & MiActions>()(
  persist(
    (set, get) => ({
      // Estado inicial
      data: [],
      isLoading: false,

      // Acciones
      fetchData: async () => {
        set({ isLoading: true });
        try {
          const response = await fetch('/api/data');
          const data = await response.json();
          set({ data, isLoading: false });
        } catch (error) {
          console.error('Error:', error);
          set({ isLoading: false });
        }
      },

      addData: (item) => {
        set((state) => ({
          data: [...state.data, item]
        }));
      },

      clearData: () => {
        set({ data: [] });
      }
    }),
    {
      name: 'mi-storage', // Nombre en localStorage
      partialize: (state) => ({
        data: state.data
        // Solo persiste 'data', no 'isLoading'
      })
    }
  )
);

// 3. Usar en componentes
import { useMiStore } from '@/stores/mi-nueva-store';

function MiComponente() {
  const { data, fetchData } = useMiStore();
  
  useEffect(() => {
    fetchData();
  }, []);
  
  return (
    <div>
      {data.map(item => (
        <div key={item.id}>{item.name}</div>
      ))}
    </div>
  );
}
```

---

## 🎓 MEJORES PRÁCTICAS

### ✅ DO (Hacer)

1. **Mantén las stores pequeñas y enfocadas**
   - Una store por dominio (auth, cart, etc.)
   - No mezcles diferentes responsabilidades

2. **Usa TypeScript siempre**
   - Define interfaces claras
   - Aprovecha el autocompletado

3. **Persiste solo lo necesario**
   ```typescript
   partialize: (state) => ({
     user: state.user,
     // NO persistir isLoading, isError, etc.
   })
   ```

4. **Maneja errores en acciones async**
   ```typescript
   try {
     // operación async
   } catch (error) {
     console.error(error);
     // actualizar estado de error
   }
   ```

5. **Usa nombres descriptivos**
   ```typescript
   // ✅ Bueno
   const { isAuthenticated, login, logout } = useAuthStore();
   
   // ❌ Malo
   const { flag, fn1, fn2 } = useAuthStore();
   ```

### ❌ DON'T (No hacer)

1. **No mutes el estado directamente**
   ```typescript
   // ❌ Malo
   set((state) => {
     state.user.name = 'Nuevo nombre';
     return state;
   });
   
   // ✅ Bueno
   set((state) => ({
     user: { ...state.user, name: 'Nuevo nombre' }
   }));
   ```

2. **No uses stores para estado local temporal**
   ```typescript
   // ❌ Malo - usar store para modal temporal
   const { isModalOpen } = useMiStore();
   
   // ✅ Bueno - usar useState
   const [isModalOpen, setIsModalOpen] = useState(false);
   ```

3. **No almacenes datos sensibles**
   ```typescript
   // ❌ NUNCA hagas esto
   persist(
     (set) => ({
       password: 'mi-contraseña', // ¡¡¡NO!!!
       creditCard: '1234-5678' // ¡¡¡NO!!!
     })
   )
   ```

4. **No crees stores gigantes**
   ```typescript
   // ❌ Malo - una store para todo
   const useMegaStore = create(() => ({
     auth: {},
     cart: {},
     products: {},
     users: {}
   }));
   
   // ✅ Bueno - stores separadas
   const useAuthStore = create(() => ({ /* auth */ }));
   const useCartStore = create(() => ({ /* cart */ }));
   ```

---

## 🔗 RECURSOS ADICIONALES

### Documentación Oficial
- [Zustand GitHub](https://github.com/pmndrs/zustand)
- [Zustand Documentation](https://docs.pmnd.rs/zustand)

### En este proyecto
- `src/stores/` - Todas las stores
- `src/types/` - Tipos TypeScript
- `src/hooks/` - Hooks personalizados

### Preguntar al equipo
Si tienes dudas, pregunta a los compañeros que ya han trabajado con:
- `auth-store.ts` - Para autenticación
- `quotation-store.ts` - Para cotizaciones
- `cart-store.ts` - Para carrito

---

## ✅ CHECKLIST RÁPIDO

Antes de crear/modificar una store, verifica:

- [ ] ¿Necesito estado global o es local?
- [ ] ¿Ya existe una store para esto?
- [ ] ¿Definí los tipos TypeScript?
- [ ] ¿Necesito persistencia? ¿Qué debo persistir?
- [ ] ¿Manejé los estados de loading y error?
- [ ] ¿Las acciones async tienen try-catch?
- [ ] ¿Los nombres son descriptivos?
- [ ] ¿No estoy persistiendo datos sensibles?

---

## 🎯 RESUMEN EJECUTIVO

**Zustand en Amaxoft:**
- ✅ 3 stores implementadas (auth, cart, quotation)
- ✅ TypeScript completo
- ✅ Persistencia en localStorage
- ✅ Código limpio y mantenible
- ✅ Fácil de extender

**Para empezar:**
1. Importa el hook: `import { useAuthStore } from '@/stores/auth-store'`
2. Obtén lo que necesitas: `const { user, login } = useAuthStore()`
3. Úsalo en tu componente como cualquier otro hook de React

**Recuerda:**
- Las stores son globales (accesibles desde cualquier componente)
- Los cambios son reactivos (actualizan automáticamente la UI)
- Los datos persisten entre recargas (gracias a localStorage)

---

**Guía creada para:** Equipo de Desarrollo Amaxoft  
**Última actualización:** 2024  
**Versión:** 1.0

¡Feliz desarrollo! 🚀



