import React from 'react';
import { View, Text, Image } from '@react-pdf/renderer';
import { pdfStyles } from './pdfStyles';

interface PDFHeaderProps {
  showLogo?: boolean;
}

export const PDFHeader: React.FC<PDFHeaderProps> = ({ showLogo = true }) => {
  return (
    <View style={pdfStyles.header}>
      {showLogo && (
        <>
          {/* eslint-disable-next-line jsx-a11y/alt-text */}
          <Image 
            src="/amasoftLogoRec.svg" 
            style={pdfStyles.logo}
          />
          <Text style={pdfStyles.companyName}>AMAXOFT IT SOLUTIONS</Text>
        </>
      )}
    </View>
  );
};
