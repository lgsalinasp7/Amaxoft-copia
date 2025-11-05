"use client";

import React from 'react';
import { Building } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import { formatPrice } from '@/constants/membership';

interface QuotationMembershipPlanProps {
  selectedMembership: {
    id: string;
    name: string;
    price: number;
    discount: number;
  };
  selectedContractPlan: {
    id: string;
    name: string;
    discount: number;
  };
}

export const QuotationMembershipPlan: React.FC<QuotationMembershipPlanProps> = ({ 
  selectedMembership, 
  selectedContractPlan 
}) => {
  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center space-x-2">
          <Building className="w-5 h-5" />
          <span>Membresía y Plan</span>
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        <div>
          <Label className="text-sm font-medium text-slate-600">Membresía</Label>
          <div className="flex items-center justify-between mt-1">
            <span className="font-semibold text-slate-800">{selectedMembership.name}</span>
            <Badge className="bg-blue-100 text-blue-800">
              {selectedMembership.discount}% descuento
            </Badge>
          </div>
        </div>
        <div>
          <Label className="text-sm font-medium text-slate-600">Plan de Contrato</Label>
          <div className="flex items-center justify-between mt-1">
            <span className="font-semibold text-slate-800">{selectedContractPlan.name}</span>
            <Badge className="bg-green-100 text-green-800">
              {selectedContractPlan.discount}% descuento
            </Badge>
          </div>
        </div>
        <div className="pt-2 border-t">
          <div className="flex items-center justify-between">
            <span className="text-sm text-slate-600">Valor membresía:</span>
            <span className="font-semibold">{formatPrice(selectedMembership.price)} COP/Anual</span>
          </div>
        </div>
      </CardContent>
    </Card>
  );
};
