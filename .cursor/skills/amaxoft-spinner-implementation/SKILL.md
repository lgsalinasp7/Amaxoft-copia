---
name: amaxoft-spinner-implementation
description: Implementa el spinner de carga de Amaxoft en todas las consultas de API. Usa LoadingSpinner de @/components/spinner/LoadingSpinner y el hook useApiQuery para manejar estados de carga automáticamente. Aplica cuando se hacen llamadas fetch, useQuery, o cualquier operación asíncrona que requiera feedback visual de carga.
---

# Implementación del Spinner de Amaxoft

## Propósito

Este skill asegura que todas las consultas de API y operaciones asíncronas muestren el spinner de carga de Amaxoft de manera consistente en toda la aplicación.

## Componente LoadingSpinner

El componente `LoadingSpinner` está disponible en `@/components/spinner/LoadingSpinner` y acepta un prop `size` con valores: `"sm" | "md" | "lg"`.

```tsx
import { LoadingSpinner } from "@/components/spinner/LoadingSpinner";

// Uso básico
<LoadingSpinner />

// Con tamaño específico
<LoadingSpinner size="lg" />
```

## Hook useApiQuery

Para automatizar el manejo del estado de carga, usa el hook `useApiQuery` disponible en `@/hooks/useApiQuery`.

### Uso Básico

```tsx
import { useApiQuery } from "@/hooks/useApiQuery";

function MyComponent() {
  const { data, isLoading, error, refetch } = useApiQuery<MyDataType>(
    `/api/tenant/${slug}/endpoint`,
    { enabled: true }
  );

  if (isLoading) {
    return <LoadingSpinner size="md" />;
  }

  if (error) {
    return <div>Error: {error.message}</div>;
  }

  return <div>{/* Renderizar data */}</div>;
}
```

### Opciones del Hook

- `enabled`: Controla si la consulta se ejecuta automáticamente (default: `true`)
- `refetchOnMount`: Refetch al montar el componente (default: `true`)
- `cacheTime`: Tiempo de cache en ms (default: `5 * 60 * 1000`)

### Ejemplo Completo con Mutaciones

```tsx
import { useApiQuery } from "@/hooks/useApiQuery";
import { LoadingSpinner } from "@/components/spinner/LoadingSpinner";
import { useState } from "react";

function ReservasPage() {
  const [slug] = useState("tenant-slug");
  const { data: reservas, isLoading, refetch } = useApiQuery(`/api/tenant/${slug}/reservas`);

  const handleCreate = async () => {
    setIsLoading(true);
    try {
      await fetch(`/api/tenant/${slug}/reservas`, {
        method: "POST",
        body: JSON.stringify({
          /* datos */
        }),
      });
      refetch(); // Recargar datos
    } finally {
      setIsLoading(false);
    }
  };

  if (isLoading) {
    return <LoadingSpinner size="md" />;
  }

  return <div>{/* Renderizar reservas */}</div>;
}
```

## Patrón de Implementación

### 1. Para Componentes con Consultas Únicas

```tsx
const { data, isLoading } = useApiQuery(url);

if (isLoading) return <LoadingSpinner size="md" />;
```

### 2. Para Múltiples Consultas

```tsx
const { data: data1, isLoading: loading1 } = useApiQuery(url1);
const { data: data2, isLoading: loading2 } = useApiQuery(url2);

if (loading1 || loading2) return <LoadingSpinner size="md" />;
```

### 3. Para Consultas Condicionales

```tsx
const { data, isLoading } = useApiQuery(
  `/api/tenant/${slug}/endpoint`,
  { enabled: !!slug } // Solo ejecutar si slug existe
);

if (isLoading) return <LoadingSpinner size="md" />;
```

### 4. Para Operaciones POST/PUT/DELETE

```tsx
const [isSubmitting, setIsSubmitting] = useState(false);

const handleSubmit = async () => {
  setIsSubmitting(true);
  try {
    await fetch(url, { method: "POST", body: JSON.stringify(data) });
  } finally {
    setIsSubmitting(false);
  }
};

{
  isSubmitting && <LoadingSpinner size="sm" />;
}
```

## Reglas de Aplicación

1. **SIEMPRE** muestra el spinner cuando `isLoading === true`
2. **SIEMPRE** usa `LoadingSpinner` de `@/components/spinner/LoadingSpinner`
3. **PREFIERE** usar `useApiQuery` sobre `useState` + `useEffect` + `fetch` manual
4. **USA** `size="md"` como default, `size="sm"` para operaciones rápidas, `size="lg"` para carga inicial de página
5. **NO** uses spinners personalizados o componentes de loading diferentes

## Tamaños Recomendados

- `sm`: Operaciones rápidas (< 1s), botones, acciones inline
- `md`: Consultas normales (1-3s), listas, formularios
- `lg`: Carga inicial de página, dashboards, datos pesados (> 3s)

## Ejemplos de Reemplazo

### Antes (Manual)

```tsx
const [data, setData] = useState(null);
const [loading, setLoading] = useState(true);

useEffect(() => {
  fetch(url)
    .then((res) => res.json())
    .then((data) => {
      setData(data);
      setLoading(false);
    });
}, []);

if (loading) return <div>Cargando...</div>;
```

### Después (Con Skill)

```tsx
const { data, isLoading } = useApiQuery(url);

if (isLoading) return <LoadingSpinner size="md" />;
```
