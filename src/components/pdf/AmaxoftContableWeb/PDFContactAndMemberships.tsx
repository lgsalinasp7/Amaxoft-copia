import React from 'react';
import { Page, Text, View } from '@react-pdf/renderer';
import { pdfStyles } from './pdfStyles';
import { PDFHeader } from './PDFHeader';

export const PDFContactAndMemberships: React.FC = () => {
  return (
    <Page size="A4" style={pdfStyles.page}>
      <PDFHeader />

      <View style={pdfStyles.contactSection}>
        <Text style={pdfStyles.contactTitle}>¡Obtén tu Membresía y Ahorra hasta 10%!</Text>
        <Text style={pdfStyles.contactInfo}>📧 Email: contacto@amaxoft.com</Text>
        <Text style={pdfStyles.contactInfo}>📞 Teléfono: +57 (1) 234-5678</Text>
        <Text style={pdfStyles.contactInfo}>🌐 Web: www.amaxoft.com</Text>
        <Text style={pdfStyles.contactInfo}>📍 Dirección: Bogotá, Colombia</Text>
        
        <Text style={pdfStyles.ctaButton}>
          VER PLANES DE MEMBRESÍA
        </Text>
      </View>

      <View style={pdfStyles.section}>
        <Text style={pdfStyles.sectionTitle}>Planes de Membresía Disponibles</Text>
        
        <View style={pdfStyles.benefitBox}>
          <Text style={pdfStyles.benefitTitle}>BÁSICA - $600.000/año</Text>
          <Text style={pdfStyles.benefitText}>
            • Reunión virtual para creación del plan de montaje
            • Asesoría virtual grupal (2 sesiones)
            • Soporte técnico vía telefónica y WhatsApp
          </Text>
        </View>
        
        <View style={pdfStyles.benefitBox}>
          <Text style={pdfStyles.benefitTitle}>PRO - $960.000/año (5% descuento)</Text>
          <Text style={pdfStyles.benefitText}>
            • Todo lo de la Membresía Básica
            • Asesoría virtual grupal (4 sesiones)
            • Asesoría virtual personalizada (1 al mes)
            • Descuento del 5% en software y servicios
          </Text>
        </View>
        
        <View style={pdfStyles.benefitBox}>
          <Text style={pdfStyles.benefitTitle}>PLUS - $1.200.000/año (10% descuento)</Text>
          <Text style={pdfStyles.benefitText}>
            • Todo lo de la Membresía Pro
            • Asesoría virtual personalizada (2 al mes)
            • Soporte técnico prioritario
            • Descuento del 10% en software y servicios
            • Acceso a nuevas funcionalidades beta
          </Text>
        </View>
      </View>
    </Page>
  );
};
