"use client";

import React from 'react';
import { motion } from 'framer-motion';
import { Check, Star } from 'lucide-react';
import { MembershipPlan } from '@/types/membership';
import { formatPrice } from '@/constants/membership';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';

interface MembershipSummaryProps {
  membership: MembershipPlan;
}

export const MembershipSummary: React.FC<MembershipSummaryProps> = ({
  membership
}) => {
  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="text-center">
        <h3 className="text-2xl font-bold text-slate-800 mb-2">
          Membresía Seleccionada
        </h3>
        <p className="text-slate-600">
          Has seleccionado el plan {membership.name} para tu empresa
        </p>
      </div>

      {/* Card de membresía */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
      >
        <Card className={`border-2 ${
          membership.popular ? 'border-red-200 bg-red-50/50' : 'border-slate-200'
        }`}>
          <CardContent className="p-6">
            <div className="flex items-start justify-between mb-4">
              <div className="flex items-center space-x-3">
                <div 
                  className="w-12 h-12 rounded-xl flex items-center justify-center"
                  style={{ backgroundColor: `${membership.color}20` }}
                >
                  <span className="text-2xl">
                    {membership.id === 'basica' && '✓'}
                    {membership.id === 'pro' && '⭐'}
                    {membership.id === 'plus' && '💎'}
                  </span>
                </div>
                <div>
                  <h4 className="text-xl font-bold text-slate-800">
                    {membership.name}
                  </h4>
                  {membership.popular && (
                    <Badge className="bg-red-600 text-white mt-1">
                      <Star className="w-3 h-3 mr-1" />
                      Más Popular
                    </Badge>
                  )}
                </div>
              </div>
              
              <div className="text-right">
                <div className="text-3xl font-bold" style={{ color: membership.color }}>
                  {formatPrice(membership.price)}
                </div>
                <div className="text-slate-600 text-sm">
                  {membership.period} / año
                </div>
                {membership.discount > 0 && (
                  <div className="text-green-600 text-sm font-medium mt-1">
                    {membership.discount}% descuento en productos
                  </div>
                )}
              </div>
            </div>

            {/* Características */}
            <div className="space-y-3">
              <h5 className="font-semibold text-slate-800 mb-3">
                Características incluidas:
              </h5>
              {membership.features.map((feature, index) => (
                <motion.div
                  key={index}
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ duration: 0.3, delay: index * 0.1 }}
                  className="flex items-start space-x-3"
                >
                  <div 
                    className="w-5 h-5 rounded-full flex items-center justify-center flex-shrink-0 mt-0.5"
                    style={{ backgroundColor: `${membership.color}20` }}
                  >
                    <Check className="w-3 h-3" style={{ color: membership.color }} />
                  </div>
                  <span className="text-slate-700 text-sm">{feature}</span>
                </motion.div>
              ))}
            </div>
          </CardContent>
        </Card>
      </motion.div>

      {/* Información adicional */}
      <div className="bg-blue-50 rounded-xl p-4">
        <div className="flex items-start space-x-3">
          <div className="w-8 h-8 rounded-full bg-blue-100 flex items-center justify-center flex-shrink-0">
            <span className="text-blue-600 text-sm">ℹ️</span>
          </div>
          <div>
            <h5 className="font-semibold text-blue-900 mb-1">
              ¿Qué sigue?
            </h5>
            <p className="text-blue-800 text-sm">
              Ahora selecciona la duración de tu contrato para obtener descuentos adicionales 
              en tus productos y servicios.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};
