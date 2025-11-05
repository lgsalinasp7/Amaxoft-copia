import React from "react";
import { Page, Text, View } from "@react-pdf/renderer";
import { pdfStyles } from "./pdfStyles";
import { PDFHeader } from "./PDFHeader";

export const PDFProductInfo: React.FC = () => {
  return (
    <Page size="A4" style={pdfStyles.page}>
      <PDFHeader />

      <View style={pdfStyles.section}>
        <Text style={pdfStyles.sectionTitle}>¿Qué es Amaxoft Contable Web?</Text>

        <Text style={pdfStyles.paragraph}>
          Es la evolución web de un software contable de Escritorio, con más de 25 años de
          experiencia comprobada en empresas. Manteniendo la robustez funcional de la versión de
          escritorio, proponemos una plataforma web moderna, simple de configurar y usar, diseñada
          para agilizar procesos contables, administrativos y comerciales.
        </Text>

        <Text style={pdfStyles.paragraph}>
          La plataforma hospeda su base de datos y servicios en infraestructura certificada por AWS
          AMAZON, garantizando alta disponibilidad, seguridad y escalabilidad. El sistema está
          pensado para integrarse nativamente con POS Almacén, POS Bar-Restaurante, POS Hostal,
          Comandero y el sistema ADM para la Gestión Empresarial.
        </Text>
      </View>

      <View style={pdfStyles.section}>
        <Text style={pdfStyles.sectionTitle}>Principios de Diseño y Experiencia (UX)</Text>

        <View style={pdfStyles.benefitBox}>
          <Text style={pdfStyles.benefitTitle}>Interfaz limpia</Text>
          <Text style={pdfStyles.benefitText}>
            Centrada en tareas contables frecuentes con documentación y flujos de procesos para la
            configuración y transferencia de datos.
          </Text>
        </View>

        <View style={pdfStyles.benefitBox}>
          <Text style={pdfStyles.benefitTitle}>Transferencia automática</Text>
          <Text style={pdfStyles.benefitText}>
            De datos estructurales como Plan de cuentas, automatización de cálculos de impuestos,
            centros de costo e items, proyectos y generación de transacciones automáticas.
          </Text>
        </View>

        <View style={pdfStyles.benefitBox}>
          <Text style={pdfStyles.benefitTitle}>Dashboard con KPIs</Text>
          <Text style={pdfStyles.benefitText}>
            Contables, comerciales accionables y alineados con los objetivos de la firma.
          </Text>
        </View>
      </View>
    </Page>
  );
};
