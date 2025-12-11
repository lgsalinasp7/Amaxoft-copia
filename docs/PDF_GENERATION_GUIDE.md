# Guía de Generación de PDFs

## 📄 Ubicación del Código de Generación de PDFs

### 1. PDF de Cotizaciones (Principal)

**Archivo:** `src/lib/generate-quotation-pdf.ts` y `src/components/pdf/QuotationPDF.tsx`

Este es el archivo principal para generar PDFs de cotizaciones usando la librería `@react-pdf/renderer`.

**Función principal:**

```typescript
export async function generateQuotationPDF(quotation: QuotationPdfData): Promise<void>;
```

**Componente PDF:**

```typescript
export const QuotationPDF: React.FC<{ quotation: QuotationPdfData }>;
```

**Características:**

- Genera PDFs de cotizaciones con formato profesional usando componentes React
- Incluye información de membresía, productos, servicios, descuentos e impuestos
- Muestra el código consecutivo de la cotización (ej: COT-000001)
- Formato A4, orientación vertical
- Incluye header con logo de AMAXOFT
- Footer con información de contacto
- Más fácil de mantener y personalizar que jsPDF

**Uso:**

```typescript
import { generateQuotationPDF } from "@/lib/generate-quotation-pdf";

await generateQuotationPDF({
  number: "COT-000001", // Código consecutivo
  date: "2024-01-15",
  membership: "BÁSICO",
  // ... otros campos
});
```

---

### 2. Servicio de PDF (Alternativo)

**Archivo:** `src/services/pdfService.ts`

Este servicio proporciona una alternativa usando HTML/CSS para generar PDFs.

**Método principal:**

```typescript
async generateQuotationPDF(
  quotationId: string,
  options: PDFGenerationOptions = {}
): Promise<{ html: string; pdfUrl?: string }>
```

**Características:**

- Genera HTML que puede convertirse a PDF
- Permite personalización de formato, márgenes, header y footer
- Útil para generar PDFs desde HTML

---

### 3. PDFs de Productos Específicos

Los siguientes archivos generan PDFs para productos específicos usando `@react-pdf/renderer`:

#### PDFs de POS (Point of Sale)

- **POS Hostal:** `src/components/pdf/POSHostalPDF.tsx`
- **POS Comandero:** `src/components/pdf/POSComanderoPDF.tsx`
- **POS Bar Restaurante:** `src/components/pdf/POSBarRestaurantePDF.tsx`
- **POS Almacén:** `src/components/pdf/POSAlmacenPDF.tsx`

#### PDFs de Otros Productos

- **ADM:** `src/components/pdf/ADMPDF.tsx`
- **Amaxoft Contable Web:** `src/components/pdf/AmaxoftContableWeb/AmaxoftContableWebPDF.tsx`
  - Componentes relacionados en `src/components/pdf/AmaxoftContableWeb/`

#### Generador de PDFs con Canva

- **Canva PDF Generator:** `src/components/pdf/CanvaPDFGenerator.tsx`

---

## 🔧 Librerías Utilizadas

### @react-pdf/renderer

- **Paquete:** `@react-pdf/renderer` (v4.3.1)
- **Uso:** Generación de PDFs de cotizaciones y productos específicos
- **Archivos:**
  - `src/lib/generate-quotation-pdf.ts` - Función de generación
  - `src/components/pdf/QuotationPDF.tsx` - Componente PDF de cotización
  - `src/components/pdf/` - Otros PDFs de productos

---

## 📝 Cómo Crear un Nuevo PDF

### Usando @react-pdf/renderer (Recomendado - Más fácil y flexible)

1. Crear un componente PDF:

```typescript
import { Document, Page, Text, View, StyleSheet } from "@react-pdf/renderer";

const styles = StyleSheet.create({
  page: { padding: 30 },
  title: { fontSize: 24, marginBottom: 20 }
});

const MyPDF = () => (
  <Document>
    <Page size="A4" style={styles.page}>
      <View>
        <Text style={styles.title}>Mi PDF</Text>
      </View>
    </Page>
  </Document>
);
```

2. Generar el PDF:

```typescript
import { pdf } from "@react-pdf/renderer";

const blob = await pdf(<MyPDF />).toBlob();
// Descargar o mostrar el PDF
```

---

## 🎨 Personalización

### Modificar el PDF de Cotizaciones

Edita el archivo `src/components/pdf/QuotationPDF.tsx`:

- **Estilos:** Modifica el objeto `StyleSheet.create()` para cambiar colores, fuentes y layout
- **Componentes:** Usa componentes de React (`View`, `Text`, etc.) para estructurar el contenido
- **Layout:** Usa `flexDirection`, `padding`, `margin` para ajustar posiciones
- **Contenido:** Modifica las secciones JSX según tus necesidades

Ejemplo de modificación de estilos:

```typescript
const styles = StyleSheet.create({
  header: {
    backgroundColor: "#166099", // Cambiar color de fondo
    padding: 20,
  },
  headerTitle: {
    fontSize: 24, // Cambiar tamaño de fuente
    fontWeight: "bold",
    color: "#ffffff", // Cambiar color de texto
  },
});
```

### Modificar PDFs de Productos

Edita los componentes correspondientes en `src/components/pdf/`:

- Usa `StyleSheet` para definir estilos
- Usa componentes de `@react-pdf/renderer` para estructurar el contenido
- Sigue el patrón de los PDFs existentes

---

## 📍 Endpoints API

### Generar PDF de Cotización

- **Endpoint:** `GET /api/quotations/[id]/pdf`
- **Archivo:** `src/app/api/quotations/[id]/pdf/route.ts`
- **Nota:** Actualmente retorna un placeholder, la generación real se hace en el cliente

---

## ✅ Verificación del Código Consecutivo

El código consecutivo de la cotización (ej: COT-000001) se muestra en:

1. **PDF generado:** `src/components/pdf/QuotationPDF.tsx` - Se muestra en el componente
2. **Email de cotización:** `src/services/emailService.ts` línea 850
3. **Modal de detalle (marketing):** `src/components/marketing/QuotationDetailModal.tsx` línea 172
4. **Modal de detalle (dashboard):** `src/components/dashboard/quotations/QuotationDetailModal.tsx` línea 108

El código se genera automáticamente en `src/services/quotationService.ts` método `generateConsecutiveNumber()`.

---

## 🚀 Próximos Pasos

Si necesitas crear un nuevo tipo de PDF:

1. Decide qué librería usar (jsPDF o @react-pdf/renderer)
2. Crea el archivo en la ubicación apropiada
3. Sigue el patrón de los PDFs existentes
4. Prueba la generación del PDF
5. Integra con el flujo de la aplicación
