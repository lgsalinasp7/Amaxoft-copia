import React from "react";
import { Document, Page, Text, View, StyleSheet } from "@react-pdf/renderer";
import { formatDateTimeForPDF } from "@/lib/date-formatters";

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
  clientCustomId?: string;
  advisor?: {
    name: string;
    email: string;
  };
}

// Estilos para el PDF
const styles = StyleSheet.create({
  page: {
    flexDirection: "column",
    backgroundColor: "#ffffff",
    padding: 20,
    fontFamily: "Helvetica",
  },
  header: {
    backgroundColor: "#166099",
    padding: 20,
    marginBottom: 20,
    alignItems: "center",
  },
  headerTitle: {
    fontSize: 24,
    fontWeight: "bold",
    color: "#ffffff",
    marginBottom: 5,
  },
  headerSubtitle: {
    fontSize: 12,
    color: "#ffffff",
    opacity: 0.9,
  },
  quotationTitle: {
    fontSize: 18,
    fontWeight: "bold",
    color: "#166099",
    textAlign: "center",
    marginBottom: 10,
  },
  quotationNumber: {
    fontSize: 14,
    color: "#666666",
    textAlign: "center",
    marginBottom: 20,
  },
  divider: {
    borderBottomWidth: 1,
    borderBottomColor: "#cccccc",
    marginBottom: 15,
  },
  infoRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginBottom: 10,
    fontSize: 10,
  },
  infoLabel: {
    fontWeight: "bold",
    color: "#333333",
  },
  infoValue: {
    color: "#666666",
  },
  clientSection: {
    backgroundColor: "#f5f5f5",
    padding: 15,
    marginBottom: 20,
    borderRadius: 5,
  },
  sectionTitle: {
    fontSize: 11,
    fontWeight: "bold",
    color: "#166099",
    marginBottom: 10,
  },
  clientInfo: {
    fontSize: 10,
    color: "#333333",
    marginBottom: 5,
  },
  pricesSection: {
    marginBottom: 20,
  },
  pricesTitle: {
    fontSize: 12,
    fontWeight: "bold",
    color: "#166099",
    marginBottom: 10,
  },
  tableHeader: {
    flexDirection: "row",
    backgroundColor: "#f0f0f0",
    padding: 8,
    marginBottom: 5,
  },
  tableHeaderText: {
    fontSize: 10,
    fontWeight: "bold",
    color: "#333333",
  },
  tableRow: {
    flexDirection: "row",
    padding: 8,
    marginBottom: 3,
  },
  tableRowHighlighted: {
    flexDirection: "row",
    padding: 8,
    marginBottom: 3,
    backgroundColor: "#e6f2ff",
  },
  tableRowTotal: {
    flexDirection: "row",
    padding: 8,
    marginBottom: 3,
    backgroundColor: "#166099",
  },
  tableCellConcept: {
    flex: 1,
    fontSize: 10,
    color: "#333333",
  },
  tableCellValue: {
    width: 80,
    fontSize: 10,
    textAlign: "right",
    color: "#333333",
  },
  tableCellValueHighlighted: {
    width: 80,
    fontSize: 10,
    textAlign: "right",
    fontWeight: "bold",
    color: "#333333",
  },
  tableCellValueTotal: {
    width: 80,
    fontSize: 10,
    textAlign: "right",
    fontWeight: "bold",
    color: "#ffffff",
  },
  tableCellConceptTotal: {
    flex: 1,
    fontSize: 10,
    fontWeight: "bold",
    color: "#ffffff",
  },
  discountRow: {
    flexDirection: "row",
    padding: 8,
    marginBottom: 3,
  },
  discountText: {
    flex: 1,
    fontSize: 10,
    color: "#228b22",
  },
  discountValue: {
    width: 80,
    fontSize: 10,
    textAlign: "right",
    color: "#228b22",
  },
  advisorSection: {
    marginTop: 20,
    paddingTop: 15,
    borderTopWidth: 1,
    borderTopColor: "#cccccc",
  },
  advisorText: {
    fontSize: 10,
    color: "#333333",
    marginBottom: 3,
  },
  footer: {
    position: "absolute",
    bottom: 20,
    left: 20,
    right: 20,
    textAlign: "center",
    fontSize: 8,
    color: "#666666",
    borderTopWidth: 1,
    borderTopColor: "#cccccc",
    paddingTop: 10,
  },
});

// Helper para formatear moneda
const formatCurrency = (value: number): string => {
  return `$${Math.round(value).toLocaleString("es-CO")}`;
};

// Helper para obtener texto de estado
const getStatusText = (status: string): string => {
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
};

export const QuotationPDF: React.FC<{ quotation: QuotationPdfData }> = ({ quotation }) => {
  // Formatear fecha
  const dateWithTime = quotation.date.includes(":")
    ? quotation.date
    : formatDateTimeForPDF(new Date(quotation.date));

  // Preparar productos
  const productsList =
    Array.isArray(quotation.products) && quotation.products.length > 0
      ? typeof quotation.products[0] === "string"
        ? (quotation.products as string[]).map((p: string) => ({ name: p, price: 0 }))
        : (quotation.products as Array<{ name: string; price: number }>)
      : [];

  // Preparar servicios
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

  // Calcular totales
  const totalMembershipProductsServices =
    quotation.membershipPrice + quotation.productsSubtotal + (quotation.servicesSubtotal || 0);
  const subtotalBeforeTax =
    quotation.subtotalBeforeTax !== undefined
      ? quotation.subtotalBeforeTax
      : totalMembershipProductsServices - quotation.totalDiscount;
  const iva = quotation.iva !== undefined ? quotation.iva : subtotalBeforeTax * 0.19;

  return (
    <Document>
      <Page size="A4" style={styles.page}>
        {/* Header */}
        <View style={styles.header}>
          <Text style={styles.headerTitle}>AMAXOFT</Text>
          <Text style={styles.headerSubtitle}>Soluciones Empresariales Integrales</Text>
        </View>

        {/* Título Cotización */}
        <Text style={styles.quotationTitle}>COTIZACIÓN</Text>
        <Text style={styles.quotationNumber}>{quotation.number}</Text>

        {/* Información General */}
        <View style={styles.divider} />
        <View style={styles.infoRow}>
          <Text style={styles.infoLabel}>Fecha de emisión:</Text>
          <Text style={styles.infoValue}>{dateWithTime}</Text>
        </View>
        <View style={styles.infoRow}>
          <Text style={styles.infoLabel}>Estado:</Text>
          <Text style={styles.infoValue}>{getStatusText(quotation.status)}</Text>
        </View>

        {/* Datos del Cliente */}
        {(quotation.clientName || quotation.clientEmail) && (
          <View style={styles.clientSection}>
            <Text style={styles.sectionTitle}>DATOS DEL CLIENTE</Text>
            {quotation.clientName && (
              <Text style={styles.clientInfo}>Nombre: {quotation.clientName}</Text>
            )}
            {quotation.clientEmail && (
              <Text style={styles.clientInfo}>Email: {quotation.clientEmail}</Text>
            )}
            {quotation.clientPhone && (
              <Text style={styles.clientInfo}>Teléfono: {quotation.clientPhone}</Text>
            )}
            {quotation.clientCustomId && (
              <Text style={styles.clientInfo}>Código: {quotation.clientCustomId}</Text>
            )}
          </View>
        )}

        {/* Resumen de Precios */}
        <View style={styles.pricesSection}>
          <Text style={styles.pricesTitle}>RESUMEN DE PRECIOS</Text>

          {/* Tabla Header */}
          <View style={styles.tableHeader}>
            <Text style={[styles.tableHeaderText, { flex: 1 }]}>Concepto</Text>
            <Text style={[styles.tableHeaderText, { width: 80, textAlign: "right" }]}>Valor</Text>
          </View>

          {/* Membresía */}
          {quotation.membershipPrice > 0 && (
            <View style={styles.tableRow}>
              <Text style={styles.tableCellConcept}>
                Membresía {quotation.membership} COP/año (desc.{" "}
                {quotation.membershipDiscountPercent || 0}%)
              </Text>
              <Text style={styles.tableCellValue}>{formatCurrency(quotation.membershipPrice)}</Text>
            </View>
          )}

          {/* Plan de Contrato */}
          {quotation.plan && quotation.plan !== "Sin plan" && (
            <View style={styles.tableRow}>
              <Text style={styles.tableCellConcept}>
                Plan: {quotation.plan} (Desc. {quotation.planDiscount || 0}%)
              </Text>
              <Text style={styles.tableCellValue}>-</Text>
            </View>
          )}

          {/* Productos */}
          {productsList.length > 0 && (
            <>
              {productsList.map((product, index) => (
                <View key={index} style={styles.tableRow}>
                  <Text style={[styles.tableCellConcept, { paddingLeft: 10 }]}>
                    • Producto: {product.name} COP/mes
                  </Text>
                  <Text style={styles.tableCellValue}>{formatCurrency(product.price || 0)}</Text>
                </View>
              ))}
              <View style={styles.tableRowHighlighted}>
                <Text style={styles.tableCellConcept}>Subtotal Productos</Text>
                <Text style={styles.tableCellValueHighlighted}>
                  {formatCurrency(quotation.productsSubtotal)}
                </Text>
              </View>
            </>
          )}

          {/* Servicios */}
          {servicesList.length > 0 && (
            <>
              {servicesList.map((service, index) => {
                const serviceTotal = (service.price || 0) * (service.quantity || 1);
                const unitPrice = service.price || 0;
                const quantity = service.quantity || 1;
                const unitLabel = service.unit || "COP/mes";

                const conceptText =
                  quantity > 1
                    ? `${service.name} ${formatCurrency(unitPrice)} ${unitLabel} x${quantity}`
                    : `${service.name} ${formatCurrency(unitPrice)} ${unitLabel}`;

                return (
                  <View key={index} style={styles.tableRow}>
                    <Text style={[styles.tableCellConcept, { paddingLeft: 10 }]}>
                      {conceptText}
                    </Text>
                    <Text style={styles.tableCellValue}>{formatCurrency(serviceTotal)}</Text>
                  </View>
                );
              })}
              <View style={styles.tableRowHighlighted}>
                <Text style={styles.tableCellConcept}>Subtotal Servicios</Text>
                <Text style={styles.tableCellValueHighlighted}>
                  {formatCurrency(quotation.servicesSubtotal || 0)}
                </Text>
              </View>
            </>
          )}

          {/* Total Membresía, Productos y Servicios */}
          {totalMembershipProductsServices > 0 && (
            <View style={styles.tableRowHighlighted}>
              <Text style={styles.tableCellConcept}>Total Membresía, Productos y Servicios</Text>
              <Text style={styles.tableCellValueHighlighted}>
                {formatCurrency(totalMembershipProductsServices)}
              </Text>
            </View>
          )}

          {/* Descuentos */}
          {((quotation.membershipDiscount ?? 0) > 0 || (quotation.contractDiscount ?? 0) > 0) && (
            <>
              {(quotation.membershipDiscount ?? 0) > 0 && (
                <View style={styles.discountRow}>
                  <Text style={[styles.discountText, { paddingLeft: 10 }]}>
                    Descuento Membresía ({quotation.membershipDiscountPercent || 0}%)
                  </Text>
                  <Text style={styles.discountValue}>
                    -{formatCurrency(quotation.membershipDiscount ?? 0)}
                  </Text>
                </View>
              )}

              {(quotation.contractDiscount ?? 0) > 0 && (
                <View style={styles.discountRow}>
                  <Text style={[styles.discountText, { paddingLeft: 10 }]}>
                    Descuento Plan ({quotation.planDiscount || 0}%)
                  </Text>
                  <Text style={styles.discountValue}>
                    -{formatCurrency(quotation.contractDiscount ?? 0)}
                  </Text>
                </View>
              )}

              <View style={styles.discountRow}>
                <Text style={[styles.discountText, { fontWeight: "bold" }]}>Total Descuentos</Text>
                <Text style={[styles.discountValue, { fontWeight: "bold" }]}>
                  -{formatCurrency(quotation.totalDiscount)}
                </Text>
              </View>
            </>
          )}

          {/* Total Base de Impuesto */}
          <View style={styles.tableRowHighlighted}>
            <Text style={styles.tableCellConcept}>
              Total Base de Impuesto (Membresía, productos, servicios)
            </Text>
            <Text style={styles.tableCellValueHighlighted}>
              {formatCurrency(subtotalBeforeTax)}
            </Text>
          </View>

          {/* IVA */}
          <View style={styles.tableRow}>
            <Text style={styles.tableCellConcept}>IVA 19%</Text>
            <Text style={styles.tableCellValue}>{formatCurrency(iva)}</Text>
          </View>

          {/* Total a Pagar */}
          <View style={styles.tableRowTotal}>
            <Text style={styles.tableCellConceptTotal}>Total a Pagar</Text>
            <Text style={styles.tableCellValueTotal}>{formatCurrency(quotation.total)}</Text>
          </View>
        </View>

        {/* Asesor */}
        {quotation.advisor && (
          <View style={styles.advisorSection}>
            <Text style={styles.advisorText}>Asesor: {quotation.advisor.name}</Text>
            <Text style={styles.advisorText}>Contacto: {quotation.advisor.email}</Text>
          </View>
        )}

        {/* Footer */}
        <View style={styles.footer}>
          <Text>www.amaxoft.com | info@amaxoft.com | +57 300 000 0000</Text>
          <Text style={{ marginTop: 5 }}>
            Este documento es una cotización y no representa una factura fiscal.
          </Text>
        </View>
      </Page>
    </Document>
  );
};
