import React from 'react';
import { Page, Text, View, Image } from '@react-pdf/renderer';
import { pdfStyles } from './pdfStyles';

// Estilos específicos para la portada
const coverStyles = {
  cover: {
    flexDirection: 'column' as const,
    alignItems: 'center' as const,
    justifyContent: 'center' as const,
    height: '100%',
    backgroundColor: '#f8fafc',
  },
  productImage: {
    width: '90%',
    height: '90%',
    objectFit: 'cover' as const,
  },
  overlay: {
    position: 'absolute' as const,
    bottom: 0,
    left: 0,
    right: 0,
    backgroundColor: 'rgba(22, 96, 153, 0.9)',
    padding: 20,
    color: '#ffffff',
  },
  overlayTitle: {
    fontSize: 24,
    fontWeight: 'bold' as const,
    color: '#ffffff',
    textAlign: 'center' as const,
    marginBottom: 10,
  },
  overlaySubtitle: {
    fontSize: 18,
    color: '#ffffff',
    textAlign: 'center' as const,
    marginBottom: 15,
  },
  overlayFooter: {
    fontSize: 12,
    color: '#ffffff',
    textAlign: 'center' as const,
  },
};

export const PDFCover: React.FC = () => {
  return (
    <Page size="A4" style={pdfStyles.page}>
      {/* eslint-disable-next-line jsx-a11y/alt-text */}
      <Image 
        src="/posterPDF.png" 
        style={coverStyles.productImage}
      />
      
      {/* Overlay con información sobre la imagen */}
      <View style={coverStyles.overlay}>
        <Text style={coverStyles.overlayTitle}>
          Software Contable Web
        </Text>
        <Text style={coverStyles.overlaySubtitle}>
          Amaxoft Contable Web
        </Text>
        <Text style={coverStyles.overlayFooter}>
          AMAXOFT IT SOLUTIONS - Más de 30 años de experiencia
        </Text>
      </View>
    </Page>
  );
};
