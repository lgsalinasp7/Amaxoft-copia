import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

export interface PDFGenerationOptions {
  format?: "A4" | "Letter";
  orientation?: "portrait" | "landscape";
  margins?: {
    top: number;
    right: number;
    bottom: number;
    left: number;
  };
  header?: {
    text: string;
    fontSize: number;
    alignment: "left" | "center" | "right";
  };
  footer?: {
    text: string;
    fontSize: number;
    alignment: "left" | "center" | "right";
  };
}

export class PDFService {
  // Generar PDF de cotización
  async generateQuotationPDF(
    quotationId: string,
    options: PDFGenerationOptions = {}
  ): Promise<{ html: string; pdfUrl?: string }> {
    const quotation = await prisma.quotation.findUnique({
      where: { id: quotationId },
      include: {
        user: {
          select: {
            name: true,
            customId: true,
            email: true,
            profile: true,
          },
        },
        membership: true,
        contractPlan: true,
        discountCode: true,
        quotationItems: {
          include: {
            product: true,
          },
        },
      },
    });

    if (!quotation) {
      throw new Error("Cotización no encontrada");
    }

    const html = this.generateQuotationHTML(quotation, options);

    return { html };
  }

  // Generar HTML de cotización
  private generateQuotationHTML(quotation: any, options: PDFGenerationOptions): string {
    const {
      format = "A4",
      orientation = "portrait",
      margins = { top: 20, right: 20, bottom: 20, left: 20 },
      header,
      footer,
    } = options;

    return `
<!DOCTYPE html>
<html lang="es">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Cotización ${quotation.consecutiveNumber}</title>
    <style>
        @page {
            size: ${format} ${orientation};
            margin: ${margins.top}mm ${margins.right}mm ${margins.bottom}mm ${margins.left}mm;
        }
        
        body {
            font-family: Arial, sans-serif;
            font-size: 12px;
            line-height: 1.4;
            color: #333;
        }
        
        .header {
            text-align: center;
            margin-bottom: 30px;
            border-bottom: 2px solid #007bff;
            padding-bottom: 20px;
        }
        
        .company-info {
            text-align: center;
            margin-bottom: 30px;
        }
        
        .company-logo {
            font-size: 24px;
            font-weight: bold;
            color: #007bff;
            margin-bottom: 10px;
        }
        
        .quotation-info {
            display: flex;
            justify-content: space-between;
            margin-bottom: 30px;
        }
        
        .customer-info, .quotation-details {
            width: 48%;
        }
        
        .section-title {
            font-size: 14px;
            font-weight: bold;
            color: #007bff;
            margin-bottom: 10px;
            border-bottom: 1px solid #ddd;
            padding-bottom: 5px;
        }
        
        .items-table {
            width: 100%;
            border-collapse: collapse;
            margin-bottom: 30px;
        }
        
        .items-table th,
        .items-table td {
            border: 1px solid #ddd;
            padding: 8px;
            text-align: left;
        }
        
        .items-table th {
            background-color: #f8f9fa;
            font-weight: bold;
        }
        
        .items-table .text-right {
            text-align: right;
        }
        
        .totals {
            width: 100%;
            margin-bottom: 30px;
        }
        
        .totals table {
            width: 100%;
            border-collapse: collapse;
        }
        
        .totals td {
            padding: 5px 10px;
            border-bottom: 1px solid #ddd;
        }
        
        .totals .total-row {
            font-weight: bold;
            font-size: 14px;
            background-color: #f8f9fa;
        }
        
        .footer {
            margin-top: 30px;
            text-align: center;
            font-size: 10px;
            color: #666;
            border-top: 1px solid #ddd;
            padding-top: 10px;
        }
        
        .validity {
            background-color: #fff3cd;
            border: 1px solid #ffeaa7;
            padding: 15px;
            margin: 20px 0;
            border-radius: 5px;
        }
        
        .terms {
            margin-top: 30px;
            font-size: 10px;
            color: #666;
        }
    </style>
</head>
<body>
    ${
      header
        ? `
    <div class="header">
        <div style="font-size: ${header.fontSize}px; text-align: ${header.alignment};">
            ${header.text}
        </div>
    </div>
    `
        : ""
    }
    
    <div class="company-info">
        <div class="company-logo">AMAXOFT</div>
        <p><strong>Sistema de Gestión Empresarial</strong></p>
        <p>NIT: 900123456-7</p>
        <p>Carrera 7 #32-16, Bogotá, Colombia</p>
        <p>Teléfono: +57 1 234 5678 | Email: info@amaxoft.com</p>
    </div>

    <div class="quotation-info">
        <div class="customer-info">
            <div class="section-title">DATOS DEL CLIENTE</div>
            <p><strong>${quotation.clientName}</strong></p>
            <p>ID: ${quotation.user.customId}</p>
            <p>Email: ${quotation.clientEmail}</p>
            <p>Teléfono: ${quotation.clientPhone}</p>
            ${quotation.clientCompany ? `<p>Empresa: ${quotation.clientCompany}</p>` : ""}
        </div>
        
        <div class="quotation-details">
            <div class="section-title">DETALLES DE LA COTIZACIÓN</div>
            <p><strong>Número:</strong> ${quotation.consecutiveNumber}</p>
            <p><strong>Fecha:</strong> ${quotation.createdAt.toLocaleDateString("es-CO")}</p>
            <p><strong>Válida hasta:</strong> ${quotation.validity.toLocaleDateString("es-CO")}</p>
            <p><strong>Membresía:</strong> ${quotation.membership.name}</p>
            <p><strong>Plan:</strong> ${quotation.contractPlan.name}</p>
            <p><strong>Estado:</strong> ${quotation.status}</p>
        </div>
    </div>

    <div class="section-title">PRODUCTOS Y SERVICIOS</div>
    <table class="items-table">
        <thead>
            <tr>
                <th>Producto/Servicio</th>
                <th>Cantidad</th>
                <th class="text-right">Precio Unitario</th>
                <th class="text-right">Total</th>
            </tr>
        </thead>
        <tbody>
            ${quotation.quotationItems
              .map(
                (item: any) => `
            <tr>
                <td>
                    <strong>${item.product.name}</strong><br>
                    <small>${item.product.description}</small>
                </td>
                <td>${item.quantity}</td>
                <td class="text-right">$${Number(item.unitPrice).toLocaleString("es-CO")}</td>
                <td class="text-right">$${Number(item.totalPrice).toLocaleString("es-CO")}</td>
            </tr>
            `
              )
              .join("")}
        </tbody>
    </table>

    <div class="totals">
        <table>
            <tr>
                <td>Subtotal:</td>
                <td class="text-right">$${Number(quotation.subtotal).toLocaleString("es-CO")}</td>
            </tr>
            ${
              quotation.membershipDiscount > 0
                ? `
            <tr>
                <td>Descuento por membresía (${quotation.membership.discount}%):</td>
                <td class="text-right">-$${Number(quotation.membershipDiscount).toLocaleString("es-CO")}</td>
            </tr>
            `
                : ""
            }
            ${
              quotation.contractDiscount > 0
                ? `
            <tr>
                <td>Descuento por plan (${quotation.contractPlan.discount}%):</td>
                <td class="text-right">-$${Number(quotation.contractDiscount).toLocaleString("es-CO")}</td>
            </tr>
            `
                : ""
            }
            ${
              quotation.discountCode
                ? `
            <tr>
                <td>Descuento por código (${quotation.discountCode.code}):</td>
                <td class="text-right">-$${Number(quotation.totalDiscount - quotation.membershipDiscount - quotation.contractDiscount).toLocaleString("es-CO")}</td>
            </tr>
            `
                : ""
            }
            <tr>
                <td>IVA (19%):</td>
                <td class="text-right">$${Number(quotation.finalTotal * 0.19).toLocaleString("es-CO")}</td>
            </tr>
            <tr class="total-row">
                <td><strong>TOTAL:</strong></td>
                <td class="text-right"><strong>$${Number(quotation.finalTotal * 1.19).toLocaleString("es-CO")}</strong></td>
            </tr>
        </table>
    </div>

    <div class="validity">
        <strong>IMPORTANTE:</strong> Esta cotización es válida hasta el ${quotation.validity.toLocaleDateString("es-CO")}. 
        Los precios están sujetos a cambios sin previo aviso.
    </div>

    <div class="terms">
        <div class="section-title">TÉRMINOS Y CONDICIONES</div>
        <ul>
            <li>Los precios incluyen IVA del 19%</li>
            <li>El pago debe realizarse según las condiciones acordadas</li>
            <li>La implementación comenzará una vez confirmado el pago</li>
            <li>Se incluye soporte técnico según el plan de membresía seleccionado</li>
            <li>Cualquier modificación debe ser aprobada por ambas partes</li>
        </ul>
    </div>

    ${
      footer
        ? `
    <div class="footer">
        <div style="font-size: ${footer.fontSize}px; text-align: ${footer.alignment};">
            ${footer.text}
        </div>
    </div>
    `
        : ""
    }
    
    <div class="footer">
        <p>Este documento fue generado automáticamente el ${new Date().toLocaleDateString("es-CO")}</p>
        <p>Para consultas, contacte a info@amaxoft.com</p>
    </div>
</body>
</html>`;
  }

  // Generar PDF de factura
  async generateInvoicePDF(
    invoiceId: string,
    options: PDFGenerationOptions = {}
  ): Promise<{ html: string; pdfUrl?: string }> {
    const invoice = await prisma.electronicInvoice.findUnique({
      where: { id: invoiceId },
      include: {
        user: {
          select: {
            name: true,
            customId: true,
            email: true,
            profile: true,
          },
        },
        invoiceLines: {
          include: {
            product: true,
          },
        },
      },
    });

    if (!invoice) {
      throw new Error("Factura no encontrada");
    }

    const html = this.generateInvoiceHTML(invoice, options);

    return { html };
  }

  // Generar HTML de factura
  private generateInvoiceHTML(invoice: any, options: PDFGenerationOptions): string {
    const {
      format = "A4",
      orientation = "portrait",
      margins = { top: 20, right: 20, bottom: 20, left: 20 },
    } = options;

    return `
<!DOCTYPE html>
<html lang="es">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Factura ${invoice.invoiceNumber}</title>
    <style>
        @page {
            size: ${format} ${orientation};
            margin: ${margins.top}mm ${margins.right}mm ${margins.bottom}mm ${margins.left}mm;
        }
        
        body {
            font-family: Arial, sans-serif;
            font-size: 12px;
            line-height: 1.4;
            color: #333;
        }
        
        .header {
            text-align: center;
            margin-bottom: 30px;
            border-bottom: 2px solid #28a745;
            padding-bottom: 20px;
        }
        
        .company-info {
            text-align: center;
            margin-bottom: 30px;
        }
        
        .company-logo {
            font-size: 24px;
            font-weight: bold;
            color: #28a745;
            margin-bottom: 10px;
        }
        
        .invoice-info {
            display: flex;
            justify-content: space-between;
            margin-bottom: 30px;
        }
        
        .customer-info, .invoice-details {
            width: 48%;
        }
        
        .section-title {
            font-size: 14px;
            font-weight: bold;
            color: #28a745;
            margin-bottom: 10px;
            border-bottom: 1px solid #ddd;
            padding-bottom: 5px;
        }
        
        .items-table {
            width: 100%;
            border-collapse: collapse;
            margin-bottom: 30px;
        }
        
        .items-table th,
        .items-table td {
            border: 1px solid #ddd;
            padding: 8px;
            text-align: left;
        }
        
        .items-table th {
            background-color: #f8f9fa;
            font-weight: bold;
        }
        
        .items-table .text-right {
            text-align: right;
        }
        
        .totals {
            width: 100%;
            margin-bottom: 30px;
        }
        
        .totals table {
            width: 100%;
            border-collapse: collapse;
        }
        
        .totals td {
            padding: 5px 10px;
            border-bottom: 1px solid #ddd;
        }
        
        .totals .total-row {
            font-weight: bold;
            font-size: 14px;
            background-color: #f8f9fa;
        }
        
        .footer {
            margin-top: 30px;
            text-align: center;
            font-size: 10px;
            color: #666;
            border-top: 1px solid #ddd;
            padding-top: 10px;
        }
        
        .cufe-info {
            background-color: #d4edda;
            border: 1px solid #c3e6cb;
            padding: 15px;
            margin: 20px 0;
            border-radius: 5px;
        }
        
        .qr-code {
            text-align: center;
            margin: 20px 0;
        }
    </style>
</head>
<body>
    <div class="header">
        <h1>FACTURA ELECTRÓNICA</h1>
        <h2>${invoice.invoiceNumber}</h2>
    </div>
    
    <div class="company-info">
        <div class="company-logo">AMAXOFT</div>
        <p><strong>Sistema de Gestión Empresarial</strong></p>
        <p>NIT: 900123456-7</p>
        <p>Carrera 7 #32-16, Bogotá, Colombia</p>
        <p>Teléfono: +57 1 234 5678 | Email: facturacion@amaxoft.com</p>
    </div>

    <div class="invoice-info">
        <div class="customer-info">
            <div class="section-title">DATOS DEL CLIENTE</div>
            <p><strong>${invoice.user.name}</strong></p>
            <p>ID: ${invoice.user.customId}</p>
            <p>Email: ${invoice.user.email}</p>
        </div>
        
        <div class="invoice-details">
            <div class="section-title">DETALLES DE LA FACTURA</div>
            <p><strong>Número:</strong> ${invoice.invoiceNumber}</p>
            <p><strong>Fecha de emisión:</strong> ${invoice.issueDate.toLocaleDateString("es-CO")}</p>
            <p><strong>Fecha de vencimiento:</strong> ${invoice.dueDate.toLocaleDateString("es-CO")}</p>
            <p><strong>Estado:</strong> ${invoice.status}</p>
        </div>
    </div>

    <div class="section-title">PRODUCTOS Y SERVICIOS</div>
    <table class="items-table">
        <thead>
            <tr>
                <th>Producto/Servicio</th>
                <th>Cantidad</th>
                <th class="text-right">Precio Unitario</th>
                <th class="text-right">Total</th>
            </tr>
        </thead>
        <tbody>
            ${invoice.invoiceLines
              .map(
                (line: any) => `
            <tr>
                <td>
                    <strong>${line.description}</strong>
                    ${line.product ? `<br><small>${line.product.name}</small>` : ""}
                </td>
                <td>${line.quantity}</td>
                <td class="text-right">$${Number(line.unitPrice).toLocaleString("es-CO")}</td>
                <td class="text-right">$${Number(line.lineExtensionAmount).toLocaleString("es-CO")}</td>
            </tr>
            `
              )
              .join("")}
        </tbody>
    </table>

    <div class="totals">
        <table>
            <tr>
                <td>Subtotal:</td>
                <td class="text-right">$${Number(invoice.lineExtensionAmount).toLocaleString("es-CO")}</td>
            </tr>
            <tr>
                <td>IVA (19%):</td>
                <td class="text-right">$${Number(invoice.taxInclusiveAmount - invoice.taxExclusiveAmount).toLocaleString("es-CO")}</td>
            </tr>
            <tr class="total-row">
                <td><strong>TOTAL:</strong></td>
                <td class="text-right"><strong>$${Number(invoice.payableAmount).toLocaleString("es-CO")}</strong></td>
            </tr>
        </table>
    </div>

    <div class="cufe-info">
        <div class="section-title">INFORMACIÓN DIAN</div>
        <p><strong>CUFE:</strong> ${invoice.cufe}</p>
        <p><strong>Estado DIAN:</strong> ${invoice.dianStatus}</p>
        <p><strong>Fecha de procesamiento:</strong> ${invoice.dianProcessedAt?.toLocaleDateString("es-CO")}</p>
    </div>

    <div class="qr-code">
        <div class="section-title">CÓDIGO QR</div>
        <p>Escanea este código para verificar la factura en DIAN</p>
        <div style="background: #f8f9fa; padding: 20px; border: 1px solid #ddd; display: inline-block;">
            [QR Code: ${invoice.qrCode}]
        </div>
    </div>

    <div class="footer">
        <p>Este documento fue generado automáticamente el ${new Date().toLocaleDateString("es-CO")}</p>
        <p>Para consultas, contacte a facturacion@amaxoft.com</p>
    </div>
</body>
</html>`;
  }

  // Generar PDF de CxC
  async generateCxCPDF(
    cxCId: string,
    options: PDFGenerationOptions = {}
  ): Promise<{ html: string; pdfUrl?: string }> {
    const cxC = await prisma.accountReceivable.findUnique({
      where: { id: cxCId },
      include: {
        user: {
          select: {
            name: true,
            customId: true,
            email: true,
            profile: true,
          },
        },
        membership: true,
        order: {
          include: {
            user: {
              select: {
                name: true,
                customId: true,
              },
            },
          },
        },
      },
    });

    if (!cxC) {
      throw new Error("CxC no encontrada");
    }

    const html = this.generateCxCHTML(cxC, options);

    return { html };
  }

  // Generar HTML de CxC
  private generateCxCHTML(cxC: any, options: PDFGenerationOptions): string {
    const {
      format = "A4",
      orientation = "portrait",
      margins = { top: 20, right: 20, bottom: 20, left: 20 },
    } = options;

    return `
<!DOCTYPE html>
<html lang="es">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>CxC ${cxC.consecutiveNumber}</title>
    <style>
        @page {
            size: ${format} ${orientation};
            margin: ${margins.top}mm ${margins.right}mm ${margins.bottom}mm ${margins.left}mm;
        }
        
        body {
            font-family: Arial, sans-serif;
            font-size: 12px;
            line-height: 1.4;
            color: #333;
        }
        
        .header {
            text-align: center;
            margin-bottom: 30px;
            border-bottom: 2px solid #dc3545;
            padding-bottom: 20px;
        }
        
        .company-info {
            text-align: center;
            margin-bottom: 30px;
        }
        
        .company-logo {
            font-size: 24px;
            font-weight: bold;
            color: #dc3545;
            margin-bottom: 10px;
        }
        
        .cxC-info {
            display: flex;
            justify-content: space-between;
            margin-bottom: 30px;
        }
        
        .customer-info, .cxC-details {
            width: 48%;
        }
        
        .section-title {
            font-size: 14px;
            font-weight: bold;
            color: #dc3545;
            margin-bottom: 10px;
            border-bottom: 1px solid #ddd;
            padding-bottom: 5px;
        }
        
        .amount-info {
            background-color: #f8d7da;
            border: 1px solid #f5c6cb;
            padding: 20px;
            margin: 20px 0;
            border-radius: 5px;
            text-align: center;
        }
        
        .amount {
            font-size: 24px;
            font-weight: bold;
            color: #dc3545;
        }
        
        .bank-accounts {
            margin-top: 30px;
        }
        
        .bank-account {
            border: 1px solid #ddd;
            padding: 15px;
            margin: 10px 0;
            border-radius: 5px;
        }
        
        .footer {
            margin-top: 30px;
            text-align: center;
            font-size: 10px;
            color: #666;
            border-top: 1px solid #ddd;
            padding-top: 10px;
        }
    </style>
</head>
<body>
    <div class="header">
        <h1>CUENTA POR COBRAR</h1>
        <h2>${cxC.consecutiveNumber}</h2>
    </div>
    
    <div class="company-info">
        <div class="company-logo">AMAXOFT</div>
        <p><strong>Sistema de Gestión Empresarial</strong></p>
        <p>NIT: 900123456-7</p>
        <p>Carrera 7 #32-16, Bogotá, Colombia</p>
        <p>Teléfono: +57 1 234 5678 | Email: facturacion@amaxoft.com</p>
    </div>

    <div class="cxC-info">
        <div class="customer-info">
            <div class="section-title">DATOS DEL CLIENTE</div>
            <p><strong>${cxC.user.name}</strong></p>
            <p>ID: ${cxC.user.customId}</p>
            <p>Email: ${cxC.user.email}</p>
            <p>Membresía: ${cxC.membership.name}</p>
        </div>
        
        <div class="cxC-details">
            <div class="section-title">DETALLES DE LA DEUDA</div>
            <p><strong>Número:</strong> ${cxC.consecutiveNumber}</p>
            <p><strong>Fecha de generación:</strong> ${cxC.generatedDate.toLocaleDateString("es-CO")}</p>
            <p><strong>Fecha de vencimiento:</strong> ${cxC.dueDate.toLocaleDateString("es-CO")}</p>
            <p><strong>Estado:</strong> ${cxC.status}</p>
            ${cxC.paidDate ? `<p><strong>Fecha de pago:</strong> ${cxC.paidDate.toLocaleDateString("es-CO")}</p>` : ""}
        </div>
    </div>

    <div class="amount-info">
        <div class="section-title">VALOR A PAGAR</div>
        <div class="amount">$${Number(cxC.amount).toLocaleString("es-CO")} COP</div>
        <p>Vence el ${cxC.dueDate.toLocaleDateString("es-CO")}</p>
    </div>

    <div class="bank-accounts">
        <div class="section-title">DATOS BANCARIOS PARA PAGO</div>
        <div class="bank-account">
            <p><strong>Banco de Bogotá</strong></p>
            <p>Tipo de cuenta: Ahorros</p>
            <p>Número de cuenta: 1234567890</p>
            <p>Titular: AMAXOFT S.A.S.</p>
            <p>NIT: 900123456-7</p>
        </div>
        <div class="bank-account">
            <p><strong>Bancolombia</strong></p>
            <p>Tipo de cuenta: Corriente</p>
            <p>Número de cuenta: 0987654321</p>
            <p>Titular: AMAXOFT S.A.S.</p>
            <p>NIT: 900123456-7</p>
        </div>
    </div>

    <div class="footer">
        <p>Este documento fue generado automáticamente el ${new Date().toLocaleDateString("es-CO")}</p>
        <p>Para consultas, contacte a facturacion@amaxoft.com</p>
    </div>
</body>
</html>`;
  }
}

export const pdfService = new PDFService();
