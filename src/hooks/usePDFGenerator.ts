import { useState } from 'react';
import { pdf } from '@react-pdf/renderer';
import { Product } from '@/types/membership';

interface ProductWithCanva extends Product {
  useCanvaImages?: boolean;
}

export const usePDFGenerator = () => {
  const [isGenerating, setIsGenerating] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const generatePDF = async (product: ProductWithCanva) => {
    try {
      setIsGenerating(true);
      setError(null);

      // Importar dinámicamente el componente PDF
      const { ProductPDF } = await import('@/components/pdf/ProductPDF');
      
      // Generar el PDF
      const pdfDoc = ProductPDF({ product, useCanvaImages: product.useCanvaImages });
      const blob = await pdf(pdfDoc as any).toBlob();
      
      // Crear URL del blob
      const url = URL.createObjectURL(blob);
      
      // Crear enlace de descarga
      const link = document.createElement('a');
      link.href = url;
      link.download = `${product.name.replace(/\s+/g, '_')}_AMAXOFT.pdf`;
      
      // Simular click para descargar
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      
      // Limpiar URL
      URL.revokeObjectURL(url);
      
      return true;
          } catch {
            setError('Error al generar el PDF. Por favor, inténtalo de nuevo.');
            return false;
          } finally {
      setIsGenerating(false);
    }
  };

  const previewPDF = async (product: ProductWithCanva) => {
    try {
      setIsGenerating(true);
      setError(null);

      // Importar dinámicamente el componente PDF
      const { ProductPDF } = await import('@/components/pdf/ProductPDF');
      
      // Generar el PDF
      const pdfDoc = ProductPDF({ product, useCanvaImages: product.useCanvaImages });
      const blob = await pdf(pdfDoc as any).toBlob();
      
      // Crear URL del blob
      const url = URL.createObjectURL(blob);
      
      // Abrir en nueva ventana
      window.open(url, '_blank');
      
      return true;
          } catch {
            setError('Error al previsualizar el PDF. Por favor, inténtalo de nuevo.');
            return false;
          } finally {
      setIsGenerating(false);
    }
  };

  return {
    generatePDF,
    previewPDF,
    isGenerating,
    error,
    clearError: () => setError(null)
  };
};