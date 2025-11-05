// Configuración de productos PDF
export interface PDFProductConfig {
  id: string;
  folderName: string;
  pages: number;
  description: string;
}

export const PDF_PRODUCTS: { [key: string]: PDFProductConfig } = {
  "sistema-contable": {
    id: "sistema-contable",
    folderName: "amaxoft-web",
    pages: 8,
    description: "Software Contable Web - Amaxoft Contable Web",
  },
  "gestion-empresarial-adm": {
    id: "gestion-empresarial-adm",
    folderName: "ADM",
    pages: 8,
    description: "Gestión Empresarial ADM - Sistema Integral de Gestión Administrativa",
  },
  // Agregar más productos aquí:
  // 'pos-almacen-tiendas': {
  //   id: 'pos-almacen-tiendas',
  //   folderName: 'pos-almacen',
  //   pages: 6,
  //   description: 'POS Almacén - Sistema de Punto de Venta'
  // },
};

// Función para generar las rutas de páginas automáticamente
export const generatePagePaths = (folderName: string, totalPages: number): string[] => {
  return Array.from(
    { length: totalPages },
    (_, index) => `/pdf-pages/${folderName}/pdf-page-${index + 1}.png`
  );
};

// Función para obtener la configuración de un producto
export const getProductConfig = (productId: string): PDFProductConfig => {
  return PDF_PRODUCTS[productId] || PDF_PRODUCTS["sistema-contable"];
};
