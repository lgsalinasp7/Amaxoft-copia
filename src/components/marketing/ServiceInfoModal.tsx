"use client";

import React from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Check, Headphones, Briefcase, GraduationCap, ArrowRight } from "lucide-react";
import Image from "next/image";
import { ServiceCategory } from "@/types/membership";
import { formatServicePrice } from "@/constants/services";

interface ServiceInfoModalProps {
  selectedCategory: ServiceCategory | null;
  onClose: () => void;
  onGoToMembership: () => void;
}

const iconMap: { [key: string]: any } = {
  Headphones,
  Briefcase,
  GraduationCap,
};

export const ServiceInfoModal: React.FC<ServiceInfoModalProps> = ({
  selectedCategory,
  onClose,
  onGoToMembership,
}) => {
  if (!selectedCategory) return null;

  const IconComponent = iconMap[selectedCategory.icon] || Headphones;

  const handleGoToMembership = () => {
    onClose();
    onGoToMembership();
  };

  return (
    <AnimatePresence>
      <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-50 p-4">
        <motion.div
          initial={{ opacity: 0, scale: 0.9, y: 20 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.9, y: 20 }}
          className="bg-white rounded-3xl w-full max-w-6xl max-h-[95vh] overflow-hidden shadow-2xl border border-slate-200 flex flex-col"
        >
          <div className="sticky top-0 bg-white/95 backdrop-blur-sm border-b border-slate-200 p-3 flex justify-between items-center rounded-t-3xl flex-shrink-0">
            <div className="flex items-center space-x-3">
              <div
                className="w-8 h-8 rounded-lg flex items-center justify-center"
                style={{ backgroundColor: selectedCategory.color }}
              >
                <IconComponent className="w-4 h-4 text-white" />
              </div>
              <div>
                <h2 className="text-lg font-bold text-slate-800">{selectedCategory.name}</h2>
                <p className="text-slate-600 text-xs">
                  Conoce todos nuestros servicios disponibles
                </p>
              </div>
            </div>
            <button
              onClick={onClose}
              className="px-3 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 font-semibold rounded-lg transition-colors duration-200 text-xs"
            >
              <span>Regresar</span>
            </button>
          </div>
          <div className="flex-1 overflow-y-auto">
            <div className="p-4">
              <div className="grid lg:grid-cols-2 gap-4">
                <motion.div
                  initial={{ opacity: 0, x: -30 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ duration: 0.6 }}
                  className="space-y-3"
                >
                  <div className="relative p-2 rounded-xl shadow-lg bg-gradient-to-br from-white to-gray-50 h-48">
                    <div className="relative w-full h-full rounded-xl overflow-hidden">
                      <Image
                        src={selectedCategory.image}
                        alt={selectedCategory.name}
                        fill
                        className="object-cover"
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-black/30 to-transparent" />
                    </div>
                  </div>
                  <div className="bg-gradient-to-br from-slate-50 to-slate-100 rounded-xl p-3 border border-slate-200">
                    <h3 className="text-sm font-bold text-slate-800 mb-1">Descripción</h3>
                    <p className="text-slate-600 leading-relaxed text-xs">
                      {selectedCategory.description}
                    </p>
                  </div>
                </motion.div>
                <motion.div
                  initial={{ opacity: 0, x: 30 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ duration: 0.6, delay: 0.2 }}
                  className="space-y-3"
                >
                  <div>
                    <h3 className="text-sm font-bold text-slate-800 mb-2 flex items-center">
                      <IconComponent
                        className="w-4 h-4 mr-2"
                        style={{ color: selectedCategory.color }}
                      />
                      Servicios Disponibles ({selectedCategory.items.length})
                    </h3>
                    <div className="space-y-2 max-h-[520px] overflow-y-auto pr-2">
                      {selectedCategory.items.map((service, index) => (
                        <motion.div
                          key={service.id}
                          initial={{ opacity: 0, y: 20 }}
                          animate={{ opacity: 1, y: 0 }}
                          transition={{ duration: 0.4, delay: 0.3 + index * 0.1 }}
                          className="bg-white border border-slate-200 rounded-lg p-2 hover:border-amaxoft-blue/50 transition-all duration-200"
                        >
                          <div className="flex items-start justify-between gap-2">
                            <div className="flex-1 min-w-0">
                              <h4 className="font-semibold text-slate-800 mb-0.5 flex items-center gap-1.5 text-xs">
                                <Check className="w-3 h-3 text-green-600 flex-shrink-0" />
                                <span className="truncate">{service.name}</span>
                              </h4>
                              <p className="text-slate-600 text-xs leading-snug mb-1 line-clamp-2">
                                {service.description}
                              </p>
                              <div className="flex items-center justify-between">
                                <span className="text-xs text-slate-500 font-semibold">
                                  {formatServicePrice(service)}
                                </span>
                              </div>
                            </div>
                          </div>
                        </motion.div>
                      ))}
                    </div>
                  </div>
                </motion.div>
              </div>
            </div>
          </div>
          <div className="border-t border-slate-200 p-3 bg-slate-50 flex-shrink-0">
            <div className="flex justify-between items-center max-w-3xl mx-auto">
              <p className="text-slate-600 text-xs">¿Interesado en alguno de estos servicios?</p>
              <button
                onClick={handleGoToMembership}
                className="px-4 py-2 bg-amaxoft-blue text-white font-semibold rounded-lg hover:bg-amaxoft-blue-dark transition-colors duration-200 flex items-center space-x-2 shadow-lg hover:shadow-xl text-sm"
              >
                <span>Ver Membresías</span>
                <ArrowRight className="w-3 h-3" />
              </button>
            </div>
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  );
};
