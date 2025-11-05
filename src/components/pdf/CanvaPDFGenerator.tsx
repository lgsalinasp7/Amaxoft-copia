import React from 'react';
import { Document, Page, Image, StyleSheet } from '@react-pdf/renderer';
import { getProductConfig, generatePagePaths } from '@/config/pdfProducts';

// Estilos para las páginas
const styles = StyleSheet.create({
  page: {
    flexDirection: 'column',
    backgroundColor: '#ffffff',
    padding: 0, // Sin padding para que la imagen ocupe toda la página
  },
  fullPageImage: {
    width: '100%',
    height: '100%',
    objectFit: 'cover',
  },
});

// Ya no necesitamos esta configuración estática

interface CanvaPDFGeneratorProps {
  productId?: string; // Para personalizar según el producto
}

export const CanvaPDFGenerator: React.FC<CanvaPDFGeneratorProps> = ({ 
  productId = 'sistema-contable' 
}) => {
  // Obtener la configuración del producto
  const productConfig = getProductConfig(productId);
  
  // Generar las rutas de las páginas automáticamente
  const pages = generatePagePaths(productConfig.folderName, productConfig.pages);

  return (
    <Document>
      {pages.map((pageImage, index) => (
        <Page key={index} size="A4" style={styles.page}>
          {/* eslint-disable-next-line jsx-a11y/alt-text */}
          <Image 
            src={pageImage} 
            style={styles.fullPageImage}
          />
        </Page>
      ))}
    </Document>
  );
};
