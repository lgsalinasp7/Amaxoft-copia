import React from "react";
import { DocumentType, TaxRegime } from "@prisma/client";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

interface NaturalPersonFieldsProps {
  formData: any;
  handleInputChange: (field: string, value: string) => void;
  rutDv: string;
}

export function NaturalPersonFields({
  formData,
  handleInputChange,
  rutDv,
}: NaturalPersonFieldsProps) {
  return (
    <div className="grid grid-cols-2 gap-4">
      <div className="space-y-2">
        <Label>Nombres *</Label>
        <Input
          value={formData.firstName}
          onChange={(e) => handleInputChange("firstName", e.target.value)}
          required
        />
      </div>
      <div className="space-y-2">
        <Label>Apellidos *</Label>
        <Input
          value={formData.lastName}
          onChange={(e) => handleInputChange("lastName", e.target.value)}
          required
        />
      </div>
      <div className="space-y-2">
        <Label>Tipo de Identificación *</Label>
        <Select
          value={formData.documentType}
          onValueChange={(value) => handleInputChange("documentType", value)}
        >
          <SelectTrigger>
            <SelectValue placeholder="Seleccione..." />
          </SelectTrigger>
          <SelectContent>
            <SelectItem key="doc-cc" value={DocumentType.CEDULA_CIUDADANIA}>
              Cédula de Ciudadanía
            </SelectItem>
            <SelectItem key="doc-ce" value={DocumentType.CEDULA_EXTRANJERIA}>
              Cédula de Extranjería
            </SelectItem>
            <SelectItem key="doc-passport" value={DocumentType.PASAPORTE}>
              Pasaporte
            </SelectItem>
            <SelectItem key="doc-nit" value={DocumentType.NIT}>
              NIT
            </SelectItem>
          </SelectContent>
        </Select>
      </div>
      <div className="space-y-2">
        <Label>Número de Identificación *</Label>
        <Input
          value={formData.documentNumber}
          onChange={(e) => handleInputChange("documentNumber", e.target.value)}
          required
        />
      </div>
      <div className="space-y-2">
        <Label>Régimen Tributario *</Label>
        <Select
          value={formData.taxRegime}
          onValueChange={(value) => handleInputChange("taxRegime", value)}
        >
          <SelectTrigger>
            <SelectValue placeholder="Seleccione..." />
          </SelectTrigger>
          <SelectContent>
            <SelectItem key="tax-simplificado" value={TaxRegime.SIMPLIFICADO}>
              Régimen Simplificado
            </SelectItem>
            <SelectItem key="tax-comun" value={TaxRegime.COMUN}>
              Régimen Común
            </SelectItem>
            <SelectItem key="tax-simple-tributario" value={TaxRegime.SIMPLE_TRIBUTARIO}>
              Régimen Simple Tributario
            </SelectItem>
          </SelectContent>
        </Select>
      </div>
      <div className="space-y-2">
        <Label>Número RUT</Label>
        <div className="flex items-center gap-2">
          <Input
            value={formData.rutNumber}
            onChange={(e) => {
              const value = e.target.value.replace(/[^\d]/g, ""); // Solo números
              handleInputChange("rutNumber", value);
            }}
            placeholder="Se copia automáticamente de la cédula"
            className="flex-1"
          />
          {rutDv && (
            <div className="flex items-center gap-1 min-w-[80px]">
              <span className="text-sm text-gray-500">DV:</span>
              <Input
                value={rutDv}
                readOnly
                disabled
                className="w-12 bg-gray-100 cursor-not-allowed text-center font-semibold"
              />
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
