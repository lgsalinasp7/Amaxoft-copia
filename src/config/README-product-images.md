# Configuración de Imágenes de Productos

Este archivo explica cómo agregar múltiples imágenes a los productos para que tengan funcionalidad de carrusel en el modal.

## Archivo de Configuración

El archivo `src/config/productImages.ts` contiene la configuración de imágenes para cada producto.

## Cómo Agregar Imágenes a un Producto

### Paso 1: Agregar las imágenes a la carpeta `public/`

Coloca las imágenes en la carpeta `public/` con nombres descriptivos:

```
public/
  ├── contproduct.png
  ├── CONTA1.jpg
  ├── CONTA2.jpg
  ├── CONTA3.jpg
  ├── CONTA4.jpg
  ├── CONTA5.jpg
  ├── adminProduct.png
  ├── almacenProduct.png
  ├── restProduct.png
  ├── ComanderoProduct.png
  └── hostalProduct.png
```

### Paso 2: Actualizar la configuración en `productImages.ts`

```typescript
'gestion-empresarial-adm': {
  productId: 'gestion-empresarial-adm',
  images: [
    '/adminProduct.png',
    '/adminImage1.jpg',    // Nueva imagen
    '/adminImage2.jpg',    // Nueva imagen
    '/adminImage3.jpg'     // Nueva imagen
  ],
  hasCarousel: true
},
```

### Paso 3: Verificar que funcione

1. Abre el modal del producto
2. Deberías ver el carrusel con las imágenes
3. Los controles de navegación deberían funcionar

## Estructura de Configuración

```typescript
export interface ProductImageConfig {
  productId: string;        // ID del producto
  images: string[];         // Array de rutas de imágenes
  hasCarousel: boolean;    // Si tiene carrusel (true si images.length > 1)
}
```

## Funciones Disponibles

- `getProductImages(productId)`: Obtiene la configuración de imágenes de un producto
- `hasProductCarousel(productId)`: Verifica si un producto tiene carrusel

## Ejemplo Completo

```typescript
'pos-almacen-tiendas': {
  productId: 'pos-almacen-tiendas',
  images: [
    '/almacenProduct.png',     // Imagen principal
    '/almacen1.jpg',           // Imagen adicional 1
    '/almacen2.jpg',           // Imagen adicional 2
    '/almacen3.jpg',           // Imagen adicional 3
    '/almacen4.jpg'            // Imagen adicional 4
  ],
  hasCarousel: true
},
```

## Notas Importantes

- Las imágenes deben estar en la carpeta `public/`
- Las rutas deben empezar con `/`
- Si solo hay una imagen, `hasCarousel` será `false`
- El carrusel se activa automáticamente si hay más de una imagen
- Las imágenes se muestran en el orden del array

## Características del Carrusel

- **Auto-play**: Cambia automáticamente cada 3 segundos
- **Controles**: Botones de anterior/siguiente
- **Play/Pause**: Botón para pausar/reanudar
- **Indicadores**: Puntos que muestran la posición actual
- **Contador**: Muestra "1 / 5" por ejemplo
- **Hover**: Se pausa cuando el mouse está sobre el carrusel
