import React from 'react';
import { Page, Text, View } from '@react-pdf/renderer';
import { pdfStyles } from './pdfStyles';
import { PDFHeader } from './PDFHeader';

export const PDFTechnicalArchitecture: React.FC = () => {
  return (
    <Page size="A4" style={pdfStyles.page}>
      <PDFHeader />

      <View style={pdfStyles.section}>
        <Text style={pdfStyles.sectionTitle}>Arquitectura Técnica</Text>
        
        <View style={pdfStyles.benefitBox}>
          <Text style={pdfStyles.benefitTitle}>Hosting & BD</Text>
          <Text style={pdfStyles.benefitText}>
            Infraestructura en AWS (RDS para la BD relacional, respaldos automáticos y snapshots).
          </Text>
        </View>

        <View style={pdfStyles.benefitBox}>
          <Text style={pdfStyles.benefitTitle}>Servidores de aplicación</Text>
          <Text style={pdfStyles.benefitText}>
            EC2 / contenedores ECS o EKS para microservicios.
          </Text>
        </View>

        <View style={pdfStyles.benefitBox}>
          <Text style={pdfStyles.benefitTitle}>Almacenamiento de archivos</Text>
          <Text style={pdfStyles.benefitText}>
            S3 (documentos, facturas, adjuntos).
          </Text>
        </View>

        <View style={pdfStyles.benefitBox}>
          <Text style={pdfStyles.benefitTitle}>Red y seguridad</Text>
          <Text style={pdfStyles.benefitText}>
            VPC privada, subnets públicas/privadas, NAT gateways, WAF.
          </Text>
        </View>
      </View>

      <View style={pdfStyles.section}>
        <Text style={pdfStyles.sectionTitle}>Seguridad y Cumplimiento</Text>
        
        <View style={pdfStyles.benefitBox}>
          <Text style={pdfStyles.benefitTitle}>Cifrado en tránsito</Text>
          <Text style={pdfStyles.benefitText}>
            TLS 1.2/1.3 para todas las conexiones.
          </Text>
        </View>

        <View style={pdfStyles.benefitBox}>
          <Text style={pdfStyles.benefitTitle}>Cifrado en reposo</Text>
          <Text style={pdfStyles.benefitText}>
            AES-256 para BD y S3.
          </Text>
        </View>

        <View style={pdfStyles.benefitBox}>
          <Text style={pdfStyles.benefitTitle}>Autenticación</Text>
          <Text style={pdfStyles.benefitText}>
            Soporte para MFA, SSO (SAML / OIDC) opcional.
          </Text>
        </View>
      </View>
    </Page>
  );
};
