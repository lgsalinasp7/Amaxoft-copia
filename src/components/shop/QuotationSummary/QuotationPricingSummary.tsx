"use client";

import React from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { formatPrice } from "@/constants/membership";

interface QuotationPricingSummaryProps {
  pricing: {
    subtotal: number;
    membershipDiscount: number;
    contractDiscount: number;
    finalTotal: number;
    taxes: number;
    subtotalWithTaxes: number;
    grandTotal: number;
    totalDiscount: number;
  };
  selectedMembership: {
    name: string;
    discount: number;
    price: number;
  };
  selectedContractPlan: {
    name: string;
    discount: number;
  };
}

export const QuotationPricingSummary: React.FC<QuotationPricingSummaryProps> = ({
  pricing,
  selectedMembership,
  selectedContractPlan,
}) => {
  return (
    <Card className="bg-gradient-to-r from-slate-50 to-blue-50">
      <CardHeader>
        <CardTitle className="text-center">Resumen de Precios</CardTitle>
      </CardHeader>
      <CardContent>
        <div className="space-y-4">
          <div className="flex justify-between items-center">
            <span className="text-slate-600">Subtotal productos:</span>
            <span className="font-semibold font-mono text-right min-w-[120px]">
              {formatPrice(pricing.subtotal)}
            </span>
          </div>

          {pricing.membershipDiscount > 0 && (
            <div className="flex justify-between items-center text-green-600">
              <span>Descuento membresía ({selectedMembership.discount}%):</span>
              <span className="font-semibold font-mono text-right min-w-[120px]">
                -{formatPrice(pricing.membershipDiscount)}
              </span>
            </div>
          )}

          {pricing.contractDiscount > 0 && (
            <div className="flex justify-between items-center text-green-600">
              <span>Descuento contrato ({selectedContractPlan.discount}%):</span>
              <span className="font-semibold font-mono text-right min-w-[120px]">
                -{formatPrice(pricing.contractDiscount)}
              </span>
            </div>
          )}

          <div className="border-t pt-4">
            <div className="flex justify-between items-center text-lg font-bold text-slate-800">
              <span>Total productos:</span>
              <span className="font-mono text-right min-w-[120px]">
                {formatPrice(pricing.finalTotal)}
              </span>
            </div>

            {/* Impuestos */}
            <div className="flex justify-between items-center text-slate-600">
              <span>Impuestos (IVA 19%):</span>
              <span className="font-semibold font-mono text-right min-w-[120px]">
                {formatPrice(pricing.taxes)}
              </span>
            </div>

            {/* Subtotal con impuestos */}
            <div className="flex justify-between items-center text-lg font-bold text-slate-800 border-t pt-2">
              <span>Subtotal:</span>
              <span className="font-mono text-right min-w-[120px]">
                {formatPrice(pricing.subtotalWithTaxes)}
              </span>
            </div>

            <div className="flex justify-between items-center text-sm text-slate-600">
              <span>+ Membresía anual:</span>
              <span className="font-mono text-right min-w-[120px]">
                {formatPrice(selectedMembership.price)} COP/Anual
              </span>
            </div>
          </div>

          <div className="border-t pt-4 bg-white rounded-lg p-4">
            <div className="flex justify-between items-center text-xl font-bold text-blue-600">
              <span>Gran Total:</span>
              <span className="font-mono text-right min-w-[120px]">
                {formatPrice(pricing.grandTotal)}
              </span>
            </div>
            <p className="text-sm text-slate-600 text-center mt-2">
              Ahorras <span className="font-mono">{formatPrice(pricing.totalDiscount)}</span> con
              los descuentos aplicados
            </p>
          </div>
        </div>
      </CardContent>
    </Card>
  );
};
