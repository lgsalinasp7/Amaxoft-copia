import React from "react";
import { Page, Text, View } from "@react-pdf/renderer";
import { pdfStyles } from "./pdfStyles";
import { PDFHeader } from "./PDFHeader";

export const PDFTargetAudience: React.FC = () => {
  return (
    <Page size="A4" style={pdfStyles.page}>
      <PDFHeader />

      <View style={pdfStyles.section}>
        <Text style={pdfStyles.sectionTitle}>Público Objetivo</Text>

        <View style={pdfStyles.benefitBox}>
          <Text style={pdfStyles.benefitText}>
            • Despachos contables y empresas PYMEs que desean Tener y Usar Estas Modernas
            Herramientas y para todos los Usuarios de versión de escritorio (Contasys y ContaEvo).
          </Text>
        </View>

        <View style={pdfStyles.benefitBox}>
          <Text style={pdfStyles.benefitText}>
            • Restaurantes y comercios que requieren integración con comandero (Toma de Pedidos),
            POS Hostal y el Más Usado POS de Venta en Almacenes.
          </Text>
        </View>

        <View style={pdfStyles.benefitBox}>
          <Text style={pdfStyles.benefitText}>
            • Empresas que usan ADM Sistema de Gestión Empresarial y deseen sincronización Contable
            Automática de estas Operaciones, Generando un Sistema Integral de Digitalización de las
            Operaciones logísticas.
          </Text>
        </View>
      </View>

      <View style={pdfStyles.section}>
        <Text style={pdfStyles.sectionTitle}>Módulos Principales</Text>

        <View style={pdfStyles.benefitBox}>
          <Text style={pdfStyles.benefitTitle}>1. Contabilidad general</Text>
          <Text style={pdfStyles.benefitText}>
            Plan de cuentas configurable, Registros de Interesados (Clientes, proveedores, Terceros
            y Empleados), asientos contables por solicitud y guía del usuario, manuales
            digitalizados y automáticos basados en conceptos.
          </Text>
        </View>

        <View style={pdfStyles.benefitBox}>
          <Text style={pdfStyles.benefitTitle}>2. Facturación y ventas</Text>
          <Text style={pdfStyles.benefitText}>
            Emisión electrónica (facturación Electrónica) emitida por el sistema Contable, Notas
            Débitos y Créditos, Actualización de Inventarios de forma automática con compras,
            ventas, ajustes y consumos.
          </Text>
        </View>

        <View style={pdfStyles.benefitBox}>
          <Text style={pdfStyles.benefitTitle}>3. Inventarios</Text>
          <Text style={pdfStyles.benefitText}>
            Control por lotes PEPS, Manejo de Costos Promedios (PROM), Kardex actualizado Y
            Discriminado por Bodegas, Manejo de Bodegas (sedes), traslados entre bodegas.
          </Text>
        </View>
      </View>
    </Page>
  );
};
