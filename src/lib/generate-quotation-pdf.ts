import jsPDF from "jspdf";

interface QuotationPdfData {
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

  // ========== RESUMEN DE PRECIOS ==========
  doc.setTextColor(22, 96, 153);
  doc.setFontSize(12);
  doc.setFont("helvetica", "bold");
  doc.text("RESUMEN DE PRECIOS", 20, yPosition);
  yPosition += 10;

  // Tabla header
  doc.setFillColor(240, 240, 240);
  doc.rect(20, yPosition - 5, pageWidth - 40, 10, "F");
  doc.setTextColor(60, 60, 60);
  doc.setFontSize(10);
  doc.setFont("helvetica", "bold");
  doc.text("Concepto", 25, yPosition + 2);
  doc.text("Valor", pageWidth - 50, yPosition + 2);
  yPosition += 12;

  // Helper para agregar fila de tabla
  const addTableRow = (concept: string, value: string | number, indent: number = 0) => {
    doc.setTextColor(60, 60, 60);
    doc.setFont("helvetica", "normal");
    doc.setFontSize(10);
    doc.text(concept, 25 + indent, yPosition);
    const valueStr = typeof value === "string" ? value : formatCurrency(value);
    doc.text(valueStr, pageWidth - 50, yPosition);
    yPosition += 8;
  };

  // Helper para agregar fila destacada
  const addHighlightedRow = (
    concept: string,
    value: string | number,
    bgColor: number[] = [240, 240, 240]
  ) => {
    doc.setFillColor(bgColor[0], bgColor[1], bgColor[2]);
    doc.rect(20, yPosition - 5, pageWidth - 40, 10, "F");
    doc.setTextColor(60, 60, 60);
    doc.setFont("helvetica", "bold");
    doc.setFontSize(10);
    doc.text(concept, 25, yPosition + 2);
    const valueStr = typeof value === "string" ? value : formatCurrency(value);
    doc.text(valueStr, pageWidth - 50, yPosition + 2);
    yPosition += 12;
  };

  // 1. Membresía
  if (quotation.membershipPrice > 0) {
    const membershipText = `Membresía ${quotation.membership} COP/año (desc. ${quotation.membershipDiscountPercent || 0}%)`;
    addTableRow(membershipText, quotation.membershipPrice);
  }

  // 2. Plan de Contrato (solo si existe y no es "Sin plan")
  if (quotation.plan && quotation.plan !== "Sin plan") {
    const planText = `Plan: ${quotation.plan} (Desc. ${quotation.planDiscount || 0}%)`;
    addTableRow(planText, "-");
  }

  // 3. Productos individuales
  const productsList =
    Array.isArray(quotation.products) && quotation.products.length > 0
      ? typeof quotation.products[0] === "string"
        ? (quotation.products as string[]).map((p: string) => ({ name: p, price: 0 }))
        : (quotation.products as Array<{ name: string; price: number }>)
      : [];

  if (productsList.length > 0) {
    productsList.forEach((product) => {
      addTableRow(`• Producto: ${product.name} COP/mes`, product.price || 0, 5);
    });
    addHighlightedRow("Subtotal Productos", quotation.productsSubtotal);
  }

  // 4. Servicios individuales
  const servicesList =
    quotation.services && Array.isArray(quotation.services) && quotation.services.length > 0
      ? typeof quotation.services[0] === "string"
        ? (quotation.services as string[]).map((s: string) => ({
            name: s,
            price: 0,
            quantity: 1,
            unit: "COP/mes",
          }))
        : (quotation.services as Array<{
            name: string;
            price: number;
            quantity?: number;
            unit?: string;
          }>)
      : [];

  if (servicesList.length > 0) {
    servicesList.forEach((service) => {
      const serviceTotal = (service.price || 0) * (service.quantity || 1);
      const unitPrice = service.price || 0;
      const quantity = service.quantity || 1;
      const unitLabel = service.unit || "COP/mes";

      // Formato igual al modal: sin "•" y con precio formateado en el concepto
      const conceptText =
        quantity > 1
          ? `${service.name} ${formatCurrency(unitPrice)} ${unitLabel} x${quantity}`
          : `${service.name} ${formatCurrency(unitPrice)} ${unitLabel}`;

      addTableRow(conceptText, serviceTotal, 5);
    });
    addHighlightedRow("Subtotal Servicios", quotation.servicesSubtotal || 0);
  }

  // 5. Total Membresía, Productos y Servicios
  const totalMembershipProductsServices =
    quotation.membershipPrice + quotation.productsSubtotal + (quotation.servicesSubtotal || 0);
  if (totalMembershipProductsServices > 0) {
    doc.setFillColor(230, 240, 255);
    doc.rect(20, yPosition - 5, pageWidth - 40, 10, "F");
    doc.setTextColor(60, 60, 60);
    doc.setFont("helvetica", "bold");
    doc.setFontSize(10);
    doc.text("Total Membresía, Productos y Servicios", 25, yPosition + 2);
    doc.text(formatCurrency(totalMembershipProductsServices), pageWidth - 50, yPosition + 2);
    yPosition += 12;
  }

  // 6. Descuentos aplicados
  if (
    (quotation.membershipDiscount && quotation.membershipDiscount > 0) ||
    (quotation.contractDiscount && quotation.contractDiscount > 0)
  ) {
    if (quotation.membershipDiscount && quotation.membershipDiscount > 0) {
      doc.setTextColor(34, 139, 34);
      addTableRow(
        `Descuento Membresía (${quotation.membershipDiscountPercent || 0}%)`,
        -quotation.membershipDiscount,
        5
      );
    }

    if (quotation.contractDiscount && quotation.contractDiscount > 0) {
      doc.setTextColor(34, 139, 34);
      addTableRow(
        `Descuento Plan (${quotation.planDiscount || 0}%)`,
        -quotation.contractDiscount,
        5
      );
    }

    doc.setFillColor(240, 255, 240);
    doc.rect(20, yPosition - 5, pageWidth - 40, 10, "F");
    doc.setTextColor(34, 139, 34);
    doc.setFont("helvetica", "bold");
    doc.setFontSize(10);
    doc.text("Total Descuentos", 25, yPosition + 2);
    doc.text(`-${formatCurrency(quotation.totalDiscount)}`, pageWidth - 50, yPosition + 2);
    yPosition += 12;
  }

  // 7. Total Base de Impuesto
  const subtotalBeforeTax =
    quotation.subtotalBeforeTax !== undefined
      ? quotation.subtotalBeforeTax
      : totalMembershipProductsServices - quotation.totalDiscount;

  // Verificar si necesitamos una nueva página
  if (yPosition > doc.internal.pageSize.getHeight() - 50) {
    doc.addPage();
    yPosition = 20;
  }

  doc.setFillColor(230, 240, 255);
  doc.rect(20, yPosition - 5, pageWidth - 40, 10, "F");
  doc.setTextColor(60, 60, 60);
  doc.setFont("helvetica", "bold");
  doc.setFontSize(10);
  const baseImpuestoText = "Total Base de Impuesto (Membresía, productos, servicios)";
  // Asegurar que el texto no se corte - dividir si es necesario
  const maxWidth = pageWidth - 90; // Espacio para el valor a la derecha
  const splitText = doc.splitTextToSize(baseImpuestoText, maxWidth);
  doc.text(splitText, 25, yPosition + 2);
  doc.text(formatCurrency(subtotalBeforeTax), pageWidth - 50, yPosition + 2);
  yPosition += Math.max(12, splitText.length * 6); // Ajustar altura si hay múltiples líneas

  // 8. IVA 19%
  const iva = quotation.iva !== undefined ? quotation.iva : subtotalBeforeTax * 0.19;

  // Verificar si necesitamos una nueva página
  if (yPosition > doc.internal.pageSize.getHeight() - 50) {
    doc.addPage();
    yPosition = 20;
  }

  addTableRow("IVA 19%", iva);

  // Línea separadora antes del total
  doc.setDrawColor(200, 200, 200);
  doc.line(20, yPosition, pageWidth - 20, yPosition);
  yPosition += 8;

  // Verificar si necesitamos una nueva página para el total
  if (yPosition > doc.internal.pageSize.getHeight() - 50) {
    doc.addPage();
    yPosition = 20;
  }

  // Total a Pagar
  doc.setFillColor(22, 96, 153);
  doc.rect(20, yPosition - 5, pageWidth - 40, 12, "F");
  doc.setTextColor(255, 255, 255);
  doc.setFontSize(12);
  doc.setFont("helvetica", "bold");
  doc.text("Total a Pagar", 25, yPosition + 3);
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
