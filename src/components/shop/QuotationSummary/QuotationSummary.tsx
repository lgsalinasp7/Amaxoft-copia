import React from 'react';

interface QuotationSummaryProps {
  quotation?: any;
}

export const QuotationSummary: React.FC<QuotationSummaryProps> = (props) => {
  return (
    <div>
      {/* Componente principal de QuotationSummary */}
      <p>QuotationSummary component</p>
    </div>
  );
};
