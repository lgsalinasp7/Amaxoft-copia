"use client";

import React from "react";
import { User } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Label } from "@/components/ui/label";

interface QuotationClientInfoProps {
  clientData: {
    name?: string;
    email?: string;
    phone?: string;
    company?: string;
  } | null;
}

export const QuotationClientInfo: React.FC<QuotationClientInfoProps> = ({ clientData }) => {
  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center space-x-2">
          <User className="w-5 h-5" />
          <span>Datos del Cliente</span>
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-3">
        <div>
          <Label className="text-sm font-medium text-slate-600">Nombre</Label>
          <p className="text-slate-800">{clientData?.name || "No especificado"}</p>
        </div>
        <div>
          <Label className="text-sm font-medium text-slate-600">Email</Label>
          <p className="text-slate-800">{clientData?.email || "No especificado"}</p>
        </div>
        <div>
          <Label className="text-sm font-medium text-slate-600">Teléfono</Label>
          <p className="text-slate-800">{clientData?.phone || "No especificado"}</p>
        </div>
        <div>
          <Label className="text-sm font-medium text-slate-600">Empresa</Label>
          <p className="text-slate-800">{clientData?.company || "No especificado"}</p>
        </div>
      </CardContent>
    </Card>
  );
};
