import React from "react";
import { pdf } from "@react-pdf/renderer";
import { QuotationPDF } from "@/components/pdf/QuotationPDF";

export interface QuotationPdfData {
  number: string;
  date: string;
  membership: string;
  membershipPrice: number;
  membershipDiscountPercent?: number;
  plan: string;
  planDiscount?: number;
  products: Array<{ name: string; price: number }> | string[];
  services?: Array<{ name: string; price: number; quantity?: number; unit?: string }> | string[];
  productsSubtotal: number;
  servicesSubtotal?: number;
  membershipDiscount?: number;
  contractDiscount?: number;
  totalDiscount: number;
  subtotalBeforeTax?: number;
  iva?: number;
  total: number;
  status: string;
  clientName?: string;
  clientEmail?: string;
  clientPhone?: string;
  clientCustomId?: string;
  advisor?: {
    name: string;
    email: string;
  };
}

export async function generateQuotationPDF(quotation: QuotationPdfData): Promise<void> {
  try {
    // Generar el PDF usando @react-pdf/renderer
    const pdfDocument = React.createElement(QuotationPDF, { quotation });
    // @ts-expect-error - @react-pdf/renderer types are complex, but this works at runtime
    const blob = await pdf(pdfDocument).toBlob();

    // Crear URL del blob
    const url = URL.createObjectURL(blob);

    // Crear enlace de descarga
    const link = document.createElement("a");
    link.href = url;
    link.download = `${quotation.number}.pdf`;

    // Simular click para descargar
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);

    // Limpiar URL
    URL.revokeObjectURL(url);
  } catch (error) {
    console.error("Error al generar el PDF:", error);
    throw new Error("Error al generar el PDF de cotización");
  }
}
