"use client";

import React from 'react';
import { motion } from 'framer-motion';
import { Check, Clock, Percent } from 'lucide-react';
import { useQuotationStore } from '@/stores/quotation-store';
import { CONTRACT_PLANS } from '@/constants/membership';
import { formatPrice } from '@/constants/membership';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';

export const ContractPlanSelector: React.FC = () => {
  const { selectedContractPlan, setSelectedContractPlan } = useQuotationStore();

  const handleSelectPlan = (plan: typeof CONTRACT_PLANS[0]) => {
    setSelectedContractPlan(plan);
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="text-center">
        <h3 className="text-2xl font-bold text-slate-800 mb-2">
          Selecciona tu Plan de Contrato
        </h3>
        <p className="text-slate-600">
          Elige la duración que mejor se adapte a tu proyección y presupuesto
        </p>
      </div>

      {/* Grid de planes */}
      <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-4">
        {CONTRACT_PLANS.map((plan, index) => (
          <motion.div
            key={plan.id}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: index * 0.1 }}
          >
            <Card 
              className={`cursor-pointer transition-all duration-300 hover:shadow-lg ${
                selectedContractPlan?.id === plan.id 
                  ? 'ring-2 ring-blue-500 bg-blue-50/50' 
                  : 'hover:border-blue-300'
              }`}
              onClick={() => handleSelectPlan(plan)}
            >
              <CardContent className="p-6">
                <div className="text-center space-y-4">
                  {/* Icono y duración */}
                  <div className="flex flex-col items-center space-y-2">
                    <div className="w-12 h-12 rounded-xl bg-blue-100 flex items-center justify-center">
                      <Clock className="w-6 h-6 text-blue-600" />
                    </div>
                    <h4 className="text-lg font-bold text-slate-800">
                      {plan.name}
                    </h4>
                  </div>

                  {/* Descuento */}
                  <div className="space-y-2">
                    {plan.discount > 0 ? (
                      <Badge className="bg-green-100 text-green-800 border-green-200">
                        <Percent className="w-3 h-3 mr-1" />
                        {plan.discount}% Descuento
                      </Badge>
                    ) : (
                      <Badge variant="outline" className="text-slate-600">
                        Sin Descuento
                      </Badge>
                    )}
                  </div>

                  {/* Descripción */}
                  <p className="text-sm text-slate-600 leading-relaxed">
                    {plan.description}
                  </p>

                  {/* Duración destacada */}
                  <div className="bg-slate-100 rounded-lg p-3">
                    <div className="text-2xl font-bold text-slate-800">
                      {plan.duration}
                    </div>
                    <div className="text-xs text-slate-600 uppercase tracking-wide">
                      Meses
                    </div>
                  </div>

                  {/* Indicador de selección */}
                  {selectedContractPlan?.id === plan.id && (
                    <motion.div
                      initial={{ scale: 0 }}
                      animate={{ scale: 1 }}
                      className="flex items-center justify-center space-x-2 text-blue-600"
                    >
                      <Check className="w-4 h-4" />
                      <span className="text-sm font-medium">Seleccionado</span>
                    </motion.div>
                  )}
                </div>
              </CardContent>
            </Card>
          </motion.div>
        ))}
      </div>

      {/* Información adicional */}
      {selectedContractPlan && (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-green-50 rounded-xl p-4 border border-green-200"
        >
          <div className="flex items-start space-x-3">
            <div className="w-8 h-8 rounded-full bg-green-100 flex items-center justify-center flex-shrink-0">
              <Check className="w-4 h-4 text-green-600" />
            </div>
            <div>
              <h5 className="font-semibold text-green-900 mb-1">
                ¡Excelente elección!
              </h5>
              <p className="text-green-800 text-sm">
                Has seleccionado el {selectedContractPlan.name} con un descuento del{' '}
                <span className="font-semibold">{selectedContractPlan.discount}%</span> en 
                todos tus productos y servicios.
              </p>
            </div>
          </div>
        </motion.div>
      )}

      {/* Información general */}
      <div className="bg-slate-50 rounded-xl p-4">
        <div className="flex items-start space-x-3">
          <div className="w-8 h-8 rounded-full bg-slate-100 flex items-center justify-center flex-shrink-0">
            <span className="text-slate-600 text-sm">ℹ️</span>
          </div>
          <div>
            <h5 className="font-semibold text-slate-900 mb-1">
              Información importante
            </h5>
            <ul className="text-slate-700 text-sm space-y-1">
              <li>• Los descuentos se aplican al precio base de los productos</li>
              <li>• Los descuentos de membresía y contrato son acumulables</li>
              <li>• El contrato se renueva automáticamente al finalizar</li>
              <li>• Puedes cambiar de plan en cualquier momento</li>
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
};
