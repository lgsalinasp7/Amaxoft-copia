import React from 'react';
import { Product } from '@/types/membership';
import { AmaxoftContableWebPDF } from './AmaxoftContableWebPDF';
import { CanvaPDFGenerator } from './CanvaPDFGenerator';
import { ADMPDF } from './ADMPDF';
import { POSAlmacenPDF } from './POSAlmacenPDF';
import { POSBarRestaurantePDF } from './POSBarRestaurantePDF';
import { POSComanderoPDF } from './POSComanderoPDF';
import { POSHostalPDF } from './POSHostalPDF';

interface ProductPDFProps {
  product: Product;
  useCanvaImages?: boolean; // Nueva prop para usar imágenes de Canva
}

export const ProductPDF: React.FC<ProductPDFProps> = ({ 
  product, 
  useCanvaImages = false 
}) => {
  // Para productos con imágenes de Canva, usar siempre CanvaPDFGenerator
  if (product.id === 'sistema-contable' || product.id === 'gestion-empresarial-adm') {
    return <CanvaPDFGenerator productId={product.id} />;
  }

  // Si se especifica usar imágenes de Canva para otros productos
  if (useCanvaImages) {
    return <CanvaPDFGenerator productId={product.id} />;
  }

  // Para otros productos, usar PDF programático según el ID
  switch (product.id) {
    case 'gestion-empresarial-adm':
      return <ADMPDF />;
    
    case 'pos-almacen-tiendas':
      return <POSAlmacenPDF />;
    
    case 'pos-bar-restaurante':
      return <POSBarRestaurantePDF />;
    
    case 'pos-comandero':
      return <POSComanderoPDF />;
    
    case 'pos-hostal-hotel':
      return <POSHostalPDF />;
    
    case 'sistema-contable':
      return <AmaxoftContableWebPDF />;
    
    default:
      return <AmaxoftContableWebPDF />; // Fallback por defecto
  }
};