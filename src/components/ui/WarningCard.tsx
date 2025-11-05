'use client';

import React from 'react';
import { motion } from 'framer-motion';
import { AlertTriangle, CheckCircle } from 'lucide-react';

interface WarningCardProps {
  onContinue: () => void;
  onCancel: () => void;
  title?: string;
  message?: string;
}

export default function WarningCard({ 
  onContinue, 
  onCancel,
  title = "Información Requerida",
  message = "Para generar tu cotización personalizada, necesitamos algunos datos personales requeridos por la ley colombiana. Este proceso es rápido, seguro y te permitirá acceder a tu cotización inmediatamente."
}: WarningCardProps) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -20 }}
      className="bg-gradient-to-r from-yellow-50 to-amber-50 border border-yellow-200 rounded-xl p-6 shadow-lg"
    >
      <div className="flex items-start mb-4">
        <div className="flex-shrink-0">
          <AlertTriangle className="w-6 h-6 text-yellow-600" />
        </div>
        <div className="ml-3">
          <h3 className="text-lg font-semibold text-yellow-800 mb-2">
            {title}
          </h3>
          <p className="text-yellow-700 text-sm leading-relaxed">
            {message}
          </p>
        </div>
      </div>

      {/* Información adicional */}
      <div className="bg-white/50 rounded-lg p-4 mb-4">
        <div className="flex items-center mb-2">
          <CheckCircle className="w-4 h-4 text-green-600 mr-2" />
          <span className="text-sm font-medium text-gray-800">
            Proceso rápido y seguro
          </span>
        </div>
        <div className="flex items-center mb-2">
          <CheckCircle className="w-4 h-4 text-green-600 mr-2" />
          <span className="text-sm font-medium text-gray-800">
            Datos protegidos por ley
          </span>
        </div>
        <div className="flex items-center">
          <CheckCircle className="w-4 h-4 text-green-600 mr-2" />
          <span className="text-sm font-medium text-gray-800">
            Cotización inmediata
          </span>
        </div>
      </div>

      {/* Botones de acción */}
      <div className="flex flex-col sm:flex-row gap-3">
        <motion.button
          whileHover={{ scale: 1.02 }}
          whileTap={{ scale: 0.98 }}
          onClick={onContinue}
          className="flex-1 bg-gradient-to-r from-blue-600 to-indigo-600 text-white px-6 py-3 rounded-lg font-semibold hover:from-blue-700 hover:to-indigo-700 transition-all duration-300 shadow-md hover:shadow-lg"
        >
          Continuar con el Registro
        </motion.button>
        
        <motion.button
          whileHover={{ scale: 1.02 }}
          whileTap={{ scale: 0.98 }}
          onClick={onCancel}
          className="flex-1 bg-gray-100 text-gray-700 px-6 py-3 rounded-lg font-semibold hover:bg-gray-200 transition-all duration-300 border border-gray-300"
        >
          Cancelar
        </motion.button>
      </div>

      {/* Información legal */}
      <div className="mt-4 pt-4 border-t border-yellow-200">
        <p className="text-xs text-yellow-600 text-center">
          Al continuar, aceptas nuestros términos de servicio y política de privacidad.
          <br />
          Tus datos están protegidos según la Ley 1581 de 2012 de Colombia.
        </p>
      </div>
    </motion.div>
  );
}
