# PDF Components

Este directorio contiene los componentes para la generación de PDFs de productos.

## Estructura

- `ProductPDF.tsx` - Componente principal que actúa como dispatcher
- `AmaxoftContableWebPDF.tsx` - PDF específico para Amaxoft Contable Web
- `ADMPDF.tsx` - PDF para Gestión Empresarial ADM
- `POSAlmacenPDF.tsx` - PDF para POS Almacén-Tiendas
- `POSBarRestaurantePDF.tsx` - PDF para POS Bar-Restaurante
- `POSComanderoPDF.tsx` - PDF para POS Comandero
- `POSHostalPDF.tsx` - PDF para POS Hostal-Hotel
- `CanvaPDFGenerator.tsx` - Generador de PDFs a partir de imágenes de Canva
- `config/pdfProducts.ts` - Configuración de productos para PDFs de Canva

## Productos Implementados

### PDFs Programáticos (Completos):

- ✅ **POS Almacén-Tiendas** - Sistema de punto de venta para almacenes
- ✅ **POS Bar-Restaurante** - Sistema especializado para bares y restaurantes
- ✅ **POS Comandero** - Sistema de comandas digitales
- ✅ **POS Hostal-Hotel** - Sistema especializado para hoteles y hostales

### PDFs de Canva (Imágenes):

- ✅ **Amaxoft Contable Web** - Usa imágenes de Canva desde `public/pdf-pages/amaxoft-web/`
- ✅ **Gestión Empresarial ADM** - Usa imágenes de Canva desde `public/pdf-pages/ADM/`

## Cómo agregar un nuevo producto

### Para PDFs programáticos:

1. Crear un nuevo archivo `[ProductName]PDF.tsx` en este directorio
2. Implementar el componente siguiendo la estructura de los PDFs existentes
3. Agregar el import y case en `ProductPDF.tsx`

### Para PDFs de Canva:

1. Crear las imágenes en `public/pdf-pages/[product-folder]/pdf-page-1.png` hasta `pdf-page-N.png`
2. Agregar la configuración en `src/config/pdfProducts.ts`
3. El `CanvaPDFGenerator` se encargará automáticamente de generar el PDF

## Ejemplo de uso

```tsx
import { ProductPDF } from '@/components/pdf/ProductPDF';

// Para PDF programático (automático según product.id)
<ProductPDF product={product} />

// Para PDF de Canva (forzar uso de imágenes)
<ProductPDF product={product} useCanvaImages={true} />
```

## Características de los PDFs

Cada PDF incluye:

- **Portada** con logo y descripción del producto
- **Características principales** detalladas
- **Módulos específicos** del sistema
- **Beneficios empresariales** y ROI
- **Implementación y soporte** técnico
- **Integración** con otros módulos AMAXOFT
- **Información de contacto** y garantías

## Notas Técnicas

- Todos los PDFs usan `@react-pdf/renderer`
- Estilos consistentes con la marca AMAXOFT
- Responsive y optimizados para impresión
- Incluyen numeración de páginas y pie de página
- Compatibles con todos los navegadores modernos
