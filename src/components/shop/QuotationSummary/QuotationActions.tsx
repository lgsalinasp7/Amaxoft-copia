import React from "react";

interface QuotationActionsProps {
  quotation?: any;
}

export const QuotationActions: React.FC<QuotationActionsProps> = (props) => {
  return (
    <div>
      {/* Componente de acciones de cotización */}
      <p>QuotationActions component</p>
    </div>
  );
};
