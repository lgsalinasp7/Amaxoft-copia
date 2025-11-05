"use client";

import React from "react";
import { FileText, Check } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { formatPrice } from "@/constants/membership";

interface QuotationSelectedProductsProps {
  selectedProducts: Array<{
    id: string;
    name: string;
    basePrice: number;
  }>;
}

export const QuotationSelectedProducts: React.FC<QuotationSelectedProductsProps> = ({
  selectedProducts,
}) => {
  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center space-x-2">
          <FileText className="w-5 h-5" />
          <span>Productos ({selectedProducts.length})</span>
        </CardTitle>
      </CardHeader>
      <CardContent>
        <div className="space-y-2 max-h-48 overflow-y-auto">
          {selectedProducts.map((product) => (
            <div
              key={product.id}
              className="flex items-center justify-between py-2 border-b last:border-b-0"
            >
              <div className="flex-1">
                <p className="text-sm font-medium text-slate-800">{product.name}</p>
                <p className="text-xs text-slate-600">{formatPrice(product.basePrice)} COP/mes</p>
              </div>
              <Check className="w-4 h-4 text-green-600" />
            </div>
          ))}
        </div>
      </CardContent>
    </Card>
  );
};
