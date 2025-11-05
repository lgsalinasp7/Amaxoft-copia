import React from 'react';
import { Document } from '@react-pdf/renderer';
import { PDFCover } from './PDFCover';
import { PDFProductInfo } from './PDFProductInfo';
import { PDFValueProposition } from './PDFValueProposition';
import { PDFTargetAudience } from './PDFTargetAudience';
import { PDFTechnicalArchitecture } from './PDFTechnicalArchitecture';
import { PDFContactAndMemberships } from './PDFContactAndMemberships';

export const AmaxoftContableWebPDF: React.FC = () => {
  return (
    <Document>
      <PDFCover />
      <PDFProductInfo />
      <PDFValueProposition />
      <PDFTargetAudience />
      <PDFTechnicalArchitecture />
      <PDFContactAndMemberships />
    </Document>
  );
};
