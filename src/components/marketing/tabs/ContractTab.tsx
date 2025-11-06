"use client";

import React from "react";
import { motion } from "framer-motion";
import { Calendar, Check } from "lucide-react";
import { useQuotationStore } from "@/stores/quotation-store";

interface ContractTabProps {
  onContinue: () => void;
  selectedPlanColor?: string;
}

export const ContractTab: React.FC<ContractTabProps> = ({
  onContinue,
  selectedPlanColor = "#166099",
}) => {
  // Usar el store directamente
  const { selectedContractPlan, setSelectedContractPlan, selectedProducts } = useQuotationStore();
  
  // Si hay productos seleccionados, usar azul uniforme para los bordes
  const borderColor = selectedProducts.length > 0 ? "#166099" : selectedPlanColor;
  const contractPlans = [
    {
      id: "plan-1",
      name: "Plan 1",
      duration: 3,
      discount: 0,
      description: "Ideal para pruebas o proyectos cortos",
      isActive: true,
    },
    {
      id: "plan-2",
      name: "Plan 2",
      duration: 6,
      discount: 3,
      description: "Ahorro moderado con proyección media",
      isActive: true,
    },
    {
      id: "plan-3",
      name: "Plan 3",
      duration: 12,
      discount: 5,
      description: "Mejor relación costo-beneficio",
      isActive: true,
    },
    {
      id: "plan-4",
      name: "Plan 4",
      duration: 24,
      discount: 10,
      description: "Máximo ahorro y estabilidad a largo plazo",
      isActive: true,
    },
  ];

  return (
    <div className="h-full flex flex-col">
      <div className="flex-1 overflow-y-auto p-6">
        <div className="space-y-4">
          <div className="text-center">
            <h3 className="text-2xl font-bold text-slate-800 mb-2">
              Selecciona tu Plan de Contrato
            </h3>
            <p className="text-slate-600 text-base max-w-2xl mx-auto">
              Elige el período que más se adapte a tu proyección y presupuesto.
            </p>
          </div>

          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-4 max-w-6xl mx-auto">
            {contractPlans.map((plan, index) => {
              const isSelected = selectedContractPlan?.name === plan.name;
              return (
                <motion.div
                  key={plan.name}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.3, delay: index * 0.1 }}
                  className={`relative p-4 rounded-xl border-2 cursor-pointer transition-all duration-200 hover:shadow-lg ${
                    isSelected ? "shadow-lg" : "border-slate-200 bg-white"
                  }`}
                  style={
                    isSelected
                      ? {
                          borderColor: borderColor,
                          backgroundColor: `${borderColor}10`,
                        }
                      : ({
                          borderColor: "rgb(226 232 240)",
                          "--hover-border-color": borderColor,
                        } as React.CSSProperties)
                  }
                  onClick={() => setSelectedContractPlan(plan)}
                >
                  <div className="text-center">
                    {/* Indicador de selección */}
                    {isSelected && (
                      <div
                        className="absolute top-4 right-4 w-6 h-6 rounded-full flex items-center justify-center"
                        style={{ backgroundColor: borderColor }}
                      >
                        <Check className="w-4 h-4 text-white" />
                      </div>
                    )}
                    <Calendar
                      className="w-10 h-10 mx-auto mb-3"
                      style={{ color: borderColor }}
                    />
                    <h4 className="text-lg font-bold text-slate-800 mb-2">{plan.name}</h4>
                    <div className="mb-3">
                      <span className="text-2xl font-bold text-slate-800">{plan.duration}</span>
                      <span className="text-slate-600 ml-1 text-sm">meses</span>
                    </div>
                    {plan.discount > 0 ? (
                      <div className="bg-green-100 text-green-600 px-2 py-1 rounded-full text-xs font-semibold mb-2">
                        {plan.discount}% Descuento
                      </div>
                    ) : (
                      <div className="bg-slate-100 text-slate-600 px-2 py-1 rounded-full text-xs font-semibold mb-2">
                        Sin Descuento
                      </div>
                    )}
                    <p className="text-slate-600 text-xs">{plan.description}</p>
                  </div>
                </motion.div>
              );
            })}
          </div>
        </div>
      </div>

      <div className="text-center pt-3 border-t border-slate-200 bg-white p-4">
        {!selectedContractPlan && (
          <div className="mb-3 p-3 bg-amber-50 border border-amber-200 rounded-lg">
            <p className="text-amber-700 font-medium text-sm">
              ⚠️ Por favor selecciona un plan antes de continuar
            </p>
          </div>
        )}
        <button
          onClick={onContinue}
          disabled={!selectedContractPlan}
          className={`px-6 py-2 text-base rounded-lg font-semibold transition-all ${
            selectedContractPlan ? "text-white" : "bg-gray-300 text-gray-500 cursor-not-allowed"
          }`}
          style={
            selectedContractPlan
              ? ({
                  backgroundColor: selectedPlanColor,
                  "--hover-bg": `${selectedPlanColor}dd`,
                } as React.CSSProperties)
              : {}
          }
        >
          Siguiente: Seleccionar Productos
        </button>
      </div>
    </div>
  );
};
