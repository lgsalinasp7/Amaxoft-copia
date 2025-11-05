"use client";

import React from 'react';
import { AlertCircle } from 'lucide-react';

export const QuotationIncomplete: React.FC = () => {
  return (
    <div className="text-center py-12">
      <AlertCircle className="w-16 h-16 text-slate-400 mx-auto mb-4" />
      <h3 className="text-xl font-semibold text-slate-800 mb-2">
        Cotización Incompleta
      </h3>
      <p className="text-slate-600">
        Por favor completa todos los pasos anteriores para generar tu cotización.
      </p>
    </div>
  );
};
