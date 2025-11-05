"use client";

import React from 'react';
import { AlertCircle } from 'lucide-react';

export const QuotationAdditionalInfo: React.FC = () => {
  return (
    <div className="bg-yellow-50 rounded-xl p-4 border border-yellow-200">
      <div className="flex items-start space-x-3">
        <AlertCircle className="w-5 h-5 text-yellow-600 mt-0.5" />
        <div>
          <h5 className="font-semibold text-yellow-900 mb-1">
            Información importante
          </h5>
          <ul className="text-yellow-800 text-sm space-y-1">
            <li>• Esta cotización tiene una validez de 30 días</li>
            <li>• Los precios incluyen implementación y capacitación básica</li>
            <li>• El pago se realiza anualmente por adelantado</li>
            <li>• Nuestro equipo se pondrá en contacto contigo en las próximas 24 horas</li>
          </ul>
        </div>
      </div>
    </div>
  );
};
