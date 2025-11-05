// Configuración de imágenes para cada producto
export interface ProductImageConfig {
  productId: string;
  images: string[];
  hasCarousel: boolean;
}

export const PRODUCT_IMAGES: { [key: string]: ProductImageConfig } = {
  // Amaxoft Contable Web
  "sistema-contable": {
    productId: "sistema-contable",
    images: [
      "/optimized/contproduct_md.webp",
      "/optimized/CONTA1_md.webp",
      "/optimized/CONTA2_md.webp",
      "/optimized/CONTA3_md.webp",
      "/optimized/CONTA4_md.webp",
      "/optimized/CONTA5_md.webp",
    ],
    hasCarousel: true,
  },
  // Gestión Empresarial ADM
  "gestion-empresarial-adm": {
    productId: "gestion-empresarial-adm",
    images: [
      "/optimized/adminProduct_md.webp",
      "/optimized/ADM02_md.webp",
      "/optimized/ADM03_md.webp",
      "/optimized/ADM04_md.webp",
    ],
    hasCarousel: true,
  },
  // POS Almacén-Tiendas
  "pos-almacen-tiendas": {
    productId: "pos-almacen-tiendas",
    images: [
      "/optimized/almacenProduct_md.webp",
      "/optimized/ALMACEN1_md.webp",
      "/optimized/ALMACEN2_md.webp",
      "/optimized/ALMACEN3_md.webp",
      "/optimized/ALMACEN4_md.webp",
    ],
    hasCarousel: true,
  },
  "pos-bar-restaurante": {
    productId: "pos-bar-restaurante",
    images: [
      "/optimized/restProduct_md.webp",
      "/optimized/BAR-REST1_md.webp",
      "/optimized/BAR-REST2_md.webp",
      "/optimized/BAR-REST3_md.webp",
      "/optimized/BAR-REST4_md.webp",
    ],
    hasCarousel: true,
  },
  "pos-comandero": {
    productId: "pos-comandero",
    images: [
      "/optimized/ComanderoProduct_md.webp",
      "/optimized/COMANDERO1_md.webp",
      "/optimized/COMANDERO2_md.webp",
      "/optimized/COMANDERO3_md.webp",
      "/optimized/COMANDERO4_md.webp",
      "/optimized/COMANDERO5_md.webp",
    ],
    hasCarousel: true,
  },
  "pos-hostal-hotel": {
    productId: "pos-hostal-hotel",
    images: [
      "/optimized/hostalProduct_md.webp",
      "/optimized/POSHOSTAL1_md.webp",
      "/optimized/POSHOSTAL2_md.webp",
      "/optimized/POSHOSTAL3_md.webp",
    ],
    hasCarousel: true,
  },
};

// Función para obtener las imágenes de un producto
export const getProductImages = (productId: string): ProductImageConfig => {
  return (
    PRODUCT_IMAGES[productId] || {
      productId,
      images: ["/placeholder.png"],
      hasCarousel: false,
    }
  );
};

// Función para verificar si un producto tiene carrusel
export const hasProductCarousel = (productId: string): boolean => {
  const config = getProductImages(productId);
  return config.hasCarousel && config.images.length > 1;
};
