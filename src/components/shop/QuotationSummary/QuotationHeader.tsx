"use client";

import React from 'react';

export const QuotationHeader: React.FC = () => {
  return (
    <div className="text-center">
      <h3 className="text-2xl font-bold text-slate-800 mb-2">
        Resumen de tu Cotización
      </h3>
      <p className="text-slate-600">
        Revisa todos los detalles antes de generar tu cotización
      </p>
    </div>
  );
};
