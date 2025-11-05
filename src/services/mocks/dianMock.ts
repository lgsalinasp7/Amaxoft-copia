// Mock de Facturación Electrónica DIAN compatible con XML UBL 2.1
// Este mock simula el comportamiento del sistema DIAN para desarrollo y testing

import crypto from "crypto";

export interface DIANInvoiceData {
  invoiceNumber: string;
  consecutiveNumber: number;
  issueDate: Date;
  dueDate: Date;
  customer: {
    identificationType: string;
    identificationNumber: string;
    name: string;
    email: string;
    address: string;
    city: string;
    department: string;
    phone?: string;
  };
  items: Array<{
    id: string;
    description: string;
    quantity: number;
    unitPrice: number;
    taxPercentage: number;
  }>;
  subtotal: number;
  taxAmount: number;
  total: number;
  notes?: string;
}

export interface DIANResponse {
  success: boolean;
  cufe: string;
  issueDate: string;
  statusCode: "00" | "01" | "02"; // 00: Aprobada, 01: Rechazada, 02: Pendiente
  statusMessage: string;
  xml: string;
  qrCode: string; // Base64
  validationErrors?: string[];
  dianResponse?: any;
}

export interface CUFE {
  prefix: string; // Prefijo del CUFE
  documentNumber: string; // Número del documento
  issueDate: string; // Fecha de emisión (YYYYMMDD)
  issueTime: string; // Hora de emisión (HHMMSS)
  documentType: string; // Tipo de documento (01: Factura)
  environment: string; // Ambiente (1: Producción, 2: Pruebas)
  softwareId: string; // ID del software
  nit: string; // NIT del emisor
  consecutiveNumber: string; // Número consecutivo
  checkDigit: string; // Dígito de verificación
}

export class DIANMock {
  private invoices = new Map<string, DIANResponse>();
  private softwareId = "123456789";
  private companyNit = "900123456-7";
  private environment = "2"; // Pruebas

  // Generar CUFE (Código Único de Factura Electrónica)
  generateCUFE(invoiceData: DIANInvoiceData): CUFE {
    const issueDate = invoiceData.issueDate.toISOString().split("T")[0].replace(/-/g, "");
    const issueTime = invoiceData.issueDate.toTimeString().split(" ")[0].replace(/:/g, "");

    const cufeData = {
      prefix: "CO",
      documentNumber: invoiceData.invoiceNumber,
      issueDate,
      issueTime,
      documentType: "01", // Factura de venta
      environment: this.environment,
      softwareId: this.softwareId,
      nit: this.companyNit.replace("-", ""),
      consecutiveNumber: invoiceData.consecutiveNumber.toString().padStart(8, "0"),
      checkDigit: this.calculateCheckDigit(invoiceData),
    };

    return cufeData;
  }

  // Calcular dígito de verificación del CUFE
  private calculateCheckDigit(invoiceData: DIANInvoiceData): string {
    const data = `${invoiceData.invoiceNumber}${invoiceData.issueDate.toISOString().split("T")[0].replace(/-/g, "")}${invoiceData.total}${this.companyNit.replace("-", "")}`;
    const hash = crypto.createHash("sha256").update(data).digest("hex");
    return hash.substring(0, 8).toUpperCase();
  }

  // Generar CUFE completo
  generateFullCUFE(cufe: CUFE): string {
    return `${cufe.prefix}${cufe.documentNumber}${cufe.issueDate}${cufe.issueTime}${cufe.documentType}${cufe.environment}${cufe.softwareId}${cufe.nit}${cufe.consecutiveNumber}${cufe.checkDigit}`;
  }

  // Generar XML UBL 2.1
  generateXML(invoiceData: DIANInvoiceData, cufe: string): string {
    const fullCufe = this.generateFullCUFE(this.generateCUFE(invoiceData));

    const xml = `<?xml version="1.0" encoding="UTF-8"?>
<Invoice xmlns="urn:oasis:names:specification:ubl:schema:xsd:Invoice-2"
         xmlns:cac="urn:oasis:names:specification:ubl:schema:xsd:CommonAggregateComponents-2"
         xmlns:cbc="urn:oasis:names:specification:ubl:schema:xsd:CommonBasicComponents-2"
         xmlns:ext="urn:oasis:names:specification:ubl:schema:xsd:CommonExtensionComponents-2">
  
  <ext:UBLExtensions>
    <ext:UBLExtension>
      <ext:ExtensionContent>
        <cbc:CustomizationID>43</cbc:CustomizationID>
        <cbc:ProfileID>DIAN 2.1: FacturaElectronica</cbc:ProfileID>
      </ext:ExtensionContent>
    </ext:UBLExtension>
  </ext:UBLExtensions>

  <cbc:UBLVersionID>2.1</cbc:UBLVersionID>
  <cbc:CustomizationID>43</cbc:CustomizationID>
  <cbc:ProfileID>DIAN 2.1: FacturaElectronica</cbc:ProfileID>
  <cbc:ID>${invoiceData.invoiceNumber}</cbc:ID>
  <cbc:UUID schemeID="CUFE-SHA384">${fullCufe}</cbc:UUID>
  <cbc:IssueDate>${invoiceData.issueDate.toISOString().split("T")[0]}</cbc:IssueDate>
  <cbc:IssueTime>${invoiceData.issueDate.toTimeString().split(" ")[0]}</cbc:IssueTime>
  <cbc:InvoiceTypeCode listID="1" listAgencyID="6" listName="Tipo de Operación" listSchemeURI="urn:oasis:names:specification:ubl:codelist:gc:InvoiceTypeCode-1.0">01</cbc:InvoiceTypeCode>
  <cbc:DocumentCurrencyCode listID="ISO 4217 Alpha" listAgencyID="6" listName="Currency">COP</cbc:DocumentCurrencyCode>
  <cbc:LineCountNumeric>${invoiceData.items.length}</cbc:LineCountNumeric>

  <cac:Signature>
    <cbc:ID>${fullCufe}</cbc:ID>
    <cac:SignatoryParty>
      <cac:PartyIdentification>
        <cbc:ID schemeID="4" schemeName="31" schemeAgencyID="195" schemeAgencyName="CO, DIAN (Dirección de Impuestos y Aduanas Nacionales)">${this.companyNit}</cbc:ID>
      </cac:PartyIdentification>
      <cac:PartyName>
        <cbc:Name>AMAXOFT S.A.S.</cbc:Name>
      </cac:PartyName>
    </cac:SignatoryParty>
    <cac:DigitalSignatureAttachment>
      <cac:ExternalReference>
        <cbc:URI>#signatureAMAXOFT</cbc:URI>
      </cac:ExternalReference>
    </cac:DigitalSignatureAttachment>
  </cac:Signature>

  <cac:AccountingSupplierParty>
    <cac:Party>
      <cac:PartyIdentification>
        <cbc:ID schemeID="4" schemeName="31" schemeAgencyID="195" schemeAgencyName="CO, DIAN (Dirección de Impuestos y Aduanas Nacionales)">${this.companyNit}</cbc:ID>
      </cac:PartyIdentification>
      <cac:PartyName>
        <cbc:Name>AMAXOFT S.A.S.</cbc:Name>
      </cac:PartyName>
      <cac:PartyLegalEntity>
        <cac:RegistrationAddress>
          <cbc:ID schemeID="6" schemeName="Ubicación geográfica, País" schemeAgencyID="6" schemeAgencyName="United Nations Economic Commission for Europe" schemeVersionID="2006" schemeDataURI="urn:un:unece:uncefact:codelist:specification:54217:2001">CO</cbc:ID>
          <cbc:AddressLine>
            <cbc:Line>Carrera 7 #32-16</cbc:Line>
          </cbc:AddressLine>
          <cbc:CityName>Bogotá</cbc:CityName>
          <cac:Country>
            <cbc:IdentificationCode listID="ISO 3166-1" listAgencyID="6" listName="Country" listSchemeURI="urn:oasis:names:specification:ubl:codelist:gc:CountryIdentificationCode-2.1">CO</cbc:IdentificationCode>
            <cbc:Name>Colombia</cbc:Name>
          </cac:Country>
        </cac:RegistrationAddress>
      </cac:PartyLegalEntity>
    </cac:Party>
  </cac:AccountingSupplierParty>

  <cac:AccountingCustomerParty>
    <cac:Party>
      <cac:PartyIdentification>
        <cbc:ID schemeID="${invoiceData.customer.identificationType === "CC" ? "1" : "6"}" schemeName="31" schemeAgencyID="195" schemeAgencyName="CO, DIAN (Dirección de Impuestos y Aduanas Nacionales)">${invoiceData.customer.identificationNumber}</cbc:ID>
      </cac:PartyIdentification>
      <cac:PartyName>
        <cbc:Name>${invoiceData.customer.name}</cbc:Name>
      </cac:PartyName>
      <cac:PartyLegalEntity>
        <cac:RegistrationAddress>
          <cbc:ID schemeID="6" schemeName="Ubicación geográfica, País" schemeAgencyID="6" schemeAgencyName="United Nations Economic Commission for Europe" schemeVersionID="2006" schemeDataURI="urn:un:unece:uncefact:codelist:specification:54217:2001">CO</cbc:ID>
          <cbc:AddressLine>
            <cbc:Line>${invoiceData.customer.address}</cbc:Line>
          </cbc:AddressLine>
          <cbc:CityName>${invoiceData.customer.city}</cbc:CityName>
          <cac:Country>
            <cbc:IdentificationCode listID="ISO 3166-1" listAgencyID="6" listName="Country" listSchemeURI="urn:oasis:names:specification:ubl:codelist:gc:CountryIdentificationCode-2.1">CO</cbc:IdentificationCode>
            <cbc:Name>Colombia</cbc:Name>
          </cac:Country>
        </cac:RegistrationAddress>
      </cac:PartyLegalEntity>
    </cac:Party>
  </cac:AccountingCustomerParty>

  <cac:TaxTotal>
    <cbc:TaxAmount currencyID="COP">${invoiceData.taxAmount}</cbc:TaxAmount>
    <cac:TaxSubtotal>
      <cbc:TaxableAmount currencyID="COP">${invoiceData.subtotal}</cbc:TaxableAmount>
      <cbc:TaxAmount currencyID="COP">${invoiceData.taxAmount}</cbc:TaxAmount>
      <cac:TaxCategory>
        <cbc:ID schemeID="UN/ECE 5305" schemeName="Tax Category Identifier" schemeAgencyID="6">S</cbc:ID>
        <cbc:Percent>19.00</cbc:Percent>
        <cac:TaxScheme>
          <cbc:ID schemeID="UN/ECE 5153" schemeName="Tax Scheme Identifier" schemeAgencyID="6">01</cbc:ID>
          <cbc:Name>IVA</cbc:Name>
        </cac:TaxScheme>
      </cac:TaxCategory>
    </cac:TaxSubtotal>
  </cac:TaxTotal>

  <cac:LegalMonetaryTotal>
    <cbc:LineExtensionAmount currencyID="COP">${invoiceData.subtotal}</cbc:LineExtensionAmount>
    <cbc:TaxExclusiveAmount currencyID="COP">${invoiceData.subtotal}</cbc:TaxExclusiveAmount>
    <cbc:TaxInclusiveAmount currencyID="COP">${invoiceData.total}</cbc:TaxInclusiveAmount>
    <cbc:PayableAmount currencyID="COP">${invoiceData.total}</cbc:PayableAmount>
  </cac:LegalMonetaryTotal>

  ${invoiceData.items
    .map(
      (item, index) => `
  <cac:InvoiceLine>
    <cbc:ID>${index + 1}</cbc:ID>
    <cbc:InvoicedQuantity unitCode="94" unitCodeListID="UN/ECE rec 20" unitCodeListAgencyName="United Nations Economic Commission for Europe" unitCodeListVersionID="Revision 4">${item.quantity}</cbc:InvoicedQuantity>
    <cbc:LineExtensionAmount currencyID="COP">${item.quantity * item.unitPrice}</cbc:LineExtensionAmount>
    <cac:TaxTotal>
      <cbc:TaxAmount currencyID="COP">${(item.quantity * item.unitPrice * item.taxPercentage) / 100}</cbc:TaxAmount>
      <cac:TaxSubtotal>
        <cbc:TaxableAmount currencyID="COP">${item.quantity * item.unitPrice}</cbc:TaxableAmount>
        <cbc:TaxAmount currencyID="COP">${(item.quantity * item.unitPrice * item.taxPercentage) / 100}</cbc:TaxAmount>
        <cac:TaxCategory>
          <cbc:ID schemeID="UN/ECE 5305" schemeName="Tax Category Identifier" schemeAgencyID="6">S</cbc:ID>
          <cbc:Percent>${item.taxPercentage}</cbc:Percent>
          <cac:TaxScheme>
            <cbc:ID schemeID="UN/ECE 5153" schemeName="Tax Scheme Identifier" schemeAgencyID="6">01</cbc:ID>
            <cbc:Name>IVA</cbc:Name>
          </cac:TaxScheme>
        </cac:TaxCategory>
      </cac:TaxSubtotal>
    </cac:TaxTotal>
    <cac:Item>
      <cbc:Description>${item.description}</cbc:Description>
      <cac:SellersItemIdentification>
        <cbc:ID>${item.id}</cbc:ID>
      </cac:SellersItemIdentification>
    </cac:Item>
    <cac:Price>
      <cbc:PriceAmount currencyID="COP">${item.unitPrice}</cbc:PriceAmount>
      <cbc:BaseQuantity unitCode="94" unitCodeListID="UN/ECE rec 20" unitCodeListAgencyName="United Nations Economic Commission for Europe" unitCodeListVersionID="Revision 4">1</cbc:BaseQuantity>
    </cac:Price>
  </cac:InvoiceLine>`
    )
    .join("")}

</Invoice>`;

    return xml;
  }

  // Generar QR Code
  generateQRCode(invoiceData: DIANInvoiceData, cufe: string): string {
    const qrData = {
      nit: this.companyNit,
      invoiceNumber: invoiceData.invoiceNumber,
      issueDate: invoiceData.issueDate.toISOString().split("T")[0],
      total: invoiceData.total,
      taxAmount: invoiceData.taxAmount,
      cufe,
    };

    const qrString = JSON.stringify(qrData);
    return Buffer.from(qrString).toString("base64");
  }

  // Validar factura con DIAN (mock)
  async validateInvoice(invoiceData: DIANInvoiceData): Promise<DIANResponse> {
    const cufe = this.generateCUFE(invoiceData);
    const fullCufe = this.generateFullCUFE(cufe);
    const xml = this.generateXML(invoiceData, fullCufe);
    const qrCode = this.generateQRCode(invoiceData, fullCufe);

    // Simular validaciones de DIAN
    const validationErrors: string[] = [];

    // Validar NIT del cliente
    if (
      !invoiceData.customer.identificationNumber ||
      invoiceData.customer.identificationNumber.length < 6
    ) {
      validationErrors.push("Número de identificación del cliente inválido");
    }

    // Validar email del cliente
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(invoiceData.customer.email)) {
      validationErrors.push("Email del cliente inválido");
    }

    // Validar total
    if (invoiceData.total <= 0) {
      validationErrors.push("El total de la factura debe ser mayor a cero");
    }

    // Validar items
    if (!invoiceData.items || invoiceData.items.length === 0) {
      validationErrors.push("La factura debe tener al menos un ítem");
    }

    // Simular rechazo para ciertos casos
    let statusCode: "00" | "01" | "02" = "00";
    let statusMessage = "Documento procesado correctamente";

    if (validationErrors.length > 0) {
      statusCode = "01";
      statusMessage = "Documento rechazado por errores de validación";
    } else if (invoiceData.customer.identificationNumber.endsWith("0000")) {
      // Simular rechazo para ciertos números de identificación
      statusCode = "01";
      statusMessage = "Documento rechazado por validación de identificación";
      validationErrors.push("Número de identificación no válido en DIAN");
    } else if (invoiceData.total > 10000000) {
      // Simular pendiente para montos altos
      statusCode = "02";
      statusMessage = "Documento pendiente de validación por monto alto";
    }

    const response: DIANResponse = {
      success: statusCode === "00",
      cufe: fullCufe,
      issueDate: invoiceData.issueDate.toISOString(),
      statusCode,
      statusMessage,
      xml,
      qrCode,
      validationErrors: validationErrors.length > 0 ? validationErrors : undefined,
      dianResponse: {
        status: statusCode,
        message: statusMessage,
        timestamp: new Date().toISOString(),
        environment: this.environment,
        softwareId: this.softwareId,
      },
    };

    // Guardar respuesta
    this.invoices.set(invoiceData.invoiceNumber, response);

    return response;
  }

  // Obtener estado de factura
  async getInvoiceStatus(invoiceNumber: string): Promise<DIANResponse | null> {
    return this.invoices.get(invoiceNumber) || null;
  }

  // Simular cambio de estado (para testing)
  async changeInvoiceStatus(
    invoiceNumber: string,
    newStatus: "00" | "01" | "02"
  ): Promise<DIANResponse | null> {
    const invoice = this.invoices.get(invoiceNumber);
    if (!invoice) return null;

    invoice.statusCode = newStatus;
    invoice.success = newStatus === "00";

    switch (newStatus) {
      case "00":
        invoice.statusMessage = "Documento procesado correctamente";
        break;
      case "01":
        invoice.statusMessage = "Documento rechazado";
        break;
      case "02":
        invoice.statusMessage = "Documento pendiente de validación";
        break;
    }

    this.invoices.set(invoiceNumber, invoice);
    return invoice;
  }

  // Obtener estadísticas de facturación
  getInvoiceStats(): {
    totalInvoices: number;
    approvedInvoices: number;
    rejectedInvoices: number;
    pendingInvoices: number;
    totalAmount: number;
    approvedAmount: number;
  } {
    const invoices = Array.from(this.invoices.values());

    return {
      totalInvoices: invoices.length,
      approvedInvoices: invoices.filter((i) => i.statusCode === "00").length,
      rejectedInvoices: invoices.filter((i) => i.statusCode === "01").length,
      pendingInvoices: invoices.filter((i) => i.statusCode === "02").length,
      totalAmount: 0, // Se calcularía con los datos reales
      approvedAmount: 0, // Se calcularía con los datos reales
    };
  }

  // Validar CUFE
  validateCUFE(cufe: string): boolean {
    // Validar formato básico del CUFE
    const cufeRegex = /^CO[A-Z0-9]{8}\d{8}\d{6}01[12]\d{9}\d{8}[A-F0-9]{8}$/;
    return cufeRegex.test(cufe);
  }

  // Generar número consecutivo
  generateConsecutiveNumber(): number {
    return Math.floor(Math.random() * 1000000) + 1;
  }

  // Obtener información de la empresa
  getCompanyInfo(): {
    nit: string;
    name: string;
    address: string;
    city: string;
    phone: string;
    email: string;
  } {
    return {
      nit: this.companyNit,
      name: "AMAXOFT S.A.S.",
      address: "Carrera 7 #32-16",
      city: "Bogotá",
      phone: "+57 1 234 5678",
      email: "facturacion@amaxoft.com",
    };
  }
}

export const dianMock = new DIANMock();
