import React from "react";
import { Page, Text, View } from "@react-pdf/renderer";
import { pdfStyles } from "./pdfStyles";
import { PDFHeader } from "./PDFHeader";

export const PDFValueProposition: React.FC = () => {
  return (
    <Page size="A4" style={pdfStyles.page}>
      <PDFHeader />

      <View style={pdfStyles.section}>
        <Text style={pdfStyles.sectionTitle}>Propuesta de Valor</Text>

        <View style={pdfStyles.benefitBox}>
          <Text style={pdfStyles.benefitTitle}>
            Migración sin pérdida de Datos y Conocimiento Informático
          </Text>
          <Text style={pdfStyles.benefitText}>
            Conserva las funcionalidades probadas en 25 años, pero en interfaz web y con mejores
            flujos y con una gran conectividad a través de los canales de comunicación Internet, con
            Equipos PC, Portable, Tablet, Teléfonos Móvil.
          </Text>
        </View>

        <View style={pdfStyles.benefitBox}>
          <Text style={pdfStyles.benefitTitle}>Sencillez operativa</Text>
          <Text style={pdfStyles.benefitText}>
            Configuración y puesta en marcha pensadas para que el usuario contable o área de
            Contabilidad, no necesite soporte técnico intensivo. Se pensó para Contadores y
            Auxiliares contables.
          </Text>
        </View>

        <View style={pdfStyles.benefitBox}>
          <Text style={pdfStyles.benefitTitle}>Seguridad empresarial</Text>
          <Text style={pdfStyles.benefitText}>
            Custodia de datos en AWS AMAZON, cifrado, respaldos y control de accesos con los más
            altos estándares de Calidad en seguridad y proceso de Información.
          </Text>
        </View>

        <View style={pdfStyles.benefitBox}>
          <Text style={pdfStyles.benefitTitle}>Integración total</Text>
          <Text style={pdfStyles.benefitText}>
            Módulos y APIs para Integración e Intercambio de datos con cada Módulo Externo en su
            operación, generando una Integración Limpia, Rápida y eficiente en la Contabilización
            Automática de los Movimientos.
          </Text>
        </View>

        <View style={pdfStyles.benefitBox}>
          <Text style={pdfStyles.benefitTitle}>Escalabilidad</Text>
          <Text style={pdfStyles.benefitText}>
            Desde PYMEs hasta clientes con múltiples sucursales y alto volumen de transacciones.
          </Text>
        </View>
      </View>
    </Page>
  );
};
