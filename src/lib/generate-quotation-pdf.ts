import jsPDF from "jspdf";

interface QuotationPdfData {
  number: string;
  date: string;
  membership: string;
  membershipPrice: number;
  plan: string;
  planDiscount?: number;
  products: string[];
  productsSubtotal: number;
  totalDiscount: number;
  total: number;
  status: string;
  clientName?: string;
  clientEmail?: string;
  clientPhone?: string;
  advisor?: {
    name: string;
    email: string;
  };
}

export function generateQuotationPDF(quotation: QuotationPdfData): void {
  const doc = new jsPDF();
  const pageWidth = doc.internal.pageSize.getWidth();
  let yPosition = 20;

  // Helper para centrar texto
  const centerText = (text: string, y: number, fontSize: number = 12) => {
    doc.setFontSize(fontSize);
    const textWidth = doc.getTextWidth(text);
    doc.text(text, (pageWidth - textWidth) / 2, y);
  };

  // Helper para formato de moneda
  const formatCurrency = (value: number) => {
    return `$${Math.round(value).toLocaleString("es-CO")}`;
  };

  // ========== HEADER ==========
  // Logo/Nombre de la empresa
  doc.setFillColor(22, 96, 153); // amaxoft-blue
  doc.rect(0, 0, pageWidth, 40, "F");

  doc.setTextColor(255, 255, 255);
  doc.setFontSize(24);
  doc.setFont("helvetica", "bold");
  centerText("AMAXOFT", 20, 24);

  doc.setFontSize(12);
  doc.setFont("helvetica", "normal");
  centerText("Soluciones Empresariales Integrales", 30, 12);

  yPosition = 55;

  // ========== TÍTULO COTIZACIÓN ==========
  doc.setTextColor(22, 96, 153);
  doc.setFontSize(18);
  doc.setFont("helvetica", "bold");
  centerText("COTIZACIÓN", yPosition, 18);
  yPosition += 10;

  doc.setTextColor(100, 100, 100);
  doc.setFontSize(14);
  doc.setFont("helvetica", "normal");
  centerText(quotation.number, yPosition, 14);
  yPosition += 15;

  // ========== INFORMACIÓN GENERAL ==========
  doc.setDrawColor(200, 200, 200);
  doc.line(20, yPosition, pageWidth - 20, yPosition);
  yPosition += 10;

  doc.setTextColor(60, 60, 60);
  doc.setFontSize(10);

  // Fecha
  doc.setFont("helvetica", "bold");
  doc.text("Fecha de emisión:", 20, yPosition);
  doc.setFont("helvetica", "normal");
  doc.text(quotation.date, 70, yPosition);

  // Estado
  doc.setFont("helvetica", "bold");
  doc.text("Estado:", pageWidth - 80, yPosition);
  doc.setFont("helvetica", "normal");
  const statusText = getStatusText(quotation.status);
  doc.text(statusText, pageWidth - 55, yPosition);
  yPosition += 15;

  // ========== DATOS DEL CLIENTE ==========
  if (quotation.clientName || quotation.clientEmail) {
    doc.setFillColor(245, 245, 245);
    doc.rect(20, yPosition - 5, pageWidth - 40, 35, "F");

    doc.setTextColor(22, 96, 153);
    doc.setFontSize(11);
    doc.setFont("helvetica", "bold");
    doc.text("DATOS DEL CLIENTE", 25, yPosition + 5);

    doc.setTextColor(60, 60, 60);
    doc.setFontSize(10);
    doc.setFont("helvetica", "normal");

    if (quotation.clientName) {
      doc.text(`Nombre: ${quotation.clientName}`, 25, yPosition + 15);
    }
    if (quotation.clientEmail) {
      doc.text(`Email: ${quotation.clientEmail}`, 25, yPosition + 22);
    }
    if (quotation.clientPhone) {
      doc.text(`Teléfono: ${quotation.clientPhone}`, 120, yPosition + 15);
    }

    yPosition += 40;
  }

  // ========== DETALLE DE LA COTIZACIÓN ==========
  doc.setTextColor(22, 96, 153);
  doc.setFontSize(11);
  doc.setFont("helvetica", "bold");
  doc.text("DETALLE DE LA COTIZACIÓN", 20, yPosition);
  yPosition += 10;

  // Tabla header
  doc.setFillColor(22, 96, 153);
  doc.rect(20, yPosition - 5, pageWidth - 40, 10, "F");
  doc.setTextColor(255, 255, 255);
  doc.setFontSize(10);
  doc.text("Concepto", 25, yPosition + 2);
  doc.text("Valor", pageWidth - 50, yPosition + 2);
  yPosition += 12;

  // Membresía
  doc.setTextColor(60, 60, 60);
  doc.setFont("helvetica", "normal");
  doc.text(`Membresía ${quotation.membership}`, 25, yPosition);
  doc.text(formatCurrency(quotation.membershipPrice), pageWidth - 50, yPosition);
  yPosition += 8;

  // Plan
  doc.text(`${quotation.plan}`, 25, yPosition);
  if (quotation.planDiscount && quotation.planDiscount > 0) {
    doc.setTextColor(34, 139, 34);
    doc.text(`(-${quotation.planDiscount}% desc.)`, 80, yPosition);
    doc.setTextColor(60, 60, 60);
  }
  yPosition += 8;

  // Productos
  if (quotation.products.length > 0) {
    doc.setFont("helvetica", "bold");
    doc.text("Productos incluidos:", 25, yPosition);
    yPosition += 6;
    doc.setFont("helvetica", "normal");

    quotation.products.forEach((product) => {
      doc.text(`• ${product}`, 30, yPosition);
      yPosition += 6;
    });

    doc.text("Subtotal productos:", 25, yPosition);
    doc.text(formatCurrency(quotation.productsSubtotal), pageWidth - 50, yPosition);
    yPosition += 10;
  }

  // Línea separadora
  doc.setDrawColor(200, 200, 200);
  doc.line(20, yPosition, pageWidth - 20, yPosition);
  yPosition += 8;

  // ========== RESUMEN DE PRECIOS ==========
  // Descuentos
  if (quotation.totalDiscount > 0) {
    doc.setTextColor(34, 139, 34);
    doc.text("Descuentos aplicados:", 25, yPosition);
    doc.text(`-${formatCurrency(quotation.totalDiscount)}`, pageWidth - 50, yPosition);
    doc.setTextColor(60, 60, 60);
    yPosition += 8;
  }

  // Subtotal antes de IVA
  const subtotalBeforeTax =
    quotation.membershipPrice + quotation.productsSubtotal - quotation.totalDiscount;
  doc.text("Subtotal:", 25, yPosition);
  doc.text(formatCurrency(subtotalBeforeTax), pageWidth - 50, yPosition);
  yPosition += 8;

  // IVA
  const iva = subtotalBeforeTax * 0.19;
  doc.text("IVA (19%):", 25, yPosition);
  doc.text(formatCurrency(iva), pageWidth - 50, yPosition);
  yPosition += 10;

  // Total
  doc.setFillColor(22, 96, 153);
  doc.rect(20, yPosition - 5, pageWidth - 40, 12, "F");
  doc.setTextColor(255, 255, 255);
  doc.setFontSize(12);
  doc.setFont("helvetica", "bold");
  doc.text("TOTAL A PAGAR:", 25, yPosition + 3);
  doc.text(formatCurrency(quotation.total), pageWidth - 55, yPosition + 3);
  yPosition += 20;

  // ========== ASESOR ==========
  if (quotation.advisor) {
    doc.setTextColor(60, 60, 60);
    doc.setFontSize(10);
    doc.setFont("helvetica", "normal");
    doc.text(`Asesor: ${quotation.advisor.name}`, 20, yPosition);
    doc.text(`Contacto: ${quotation.advisor.email}`, 20, yPosition + 6);
    yPosition += 20;
  }

  // ========== FOOTER ==========
  doc.setFillColor(245, 245, 245);
  doc.rect(0, doc.internal.pageSize.getHeight() - 30, pageWidth, 30, "F");

  doc.setTextColor(100, 100, 100);
  doc.setFontSize(8);
  doc.setFont("helvetica", "normal");
  centerText(
    "www.amaxoft.com | info@amaxoft.com | +57 300 000 0000",
    doc.internal.pageSize.getHeight() - 18,
    8
  );
  centerText(
    "Este documento es una cotización y no representa una factura fiscal.",
    doc.internal.pageSize.getHeight() - 12,
    8
  );

  // ========== GUARDAR ==========
  doc.save(`${quotation.number}.pdf`);
}

function getStatusText(status: string): string {
  switch (status) {
    case "AUTHORIZED":
      return "Autorizada";
    case "PENDING_AUTHORIZATION":
      return "Pendiente";
    case "PAID":
      return "Pagada";
    case "EXPIRED":
      return "Expirada";
    case "OPEN":
      return "Abierta";
    default:
      return status;
  }
}
