import React from "react";
import { CompanyTaxRegime } from "@prisma/client";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

interface LegalPersonFieldsProps {
  formData: any;
  handleInputChange: (field: string, value: string) => void;
  nitDv: string;
}

export function LegalPersonFields({ formData, handleInputChange, nitDv }: LegalPersonFieldsProps) {
  return (
    <div className="grid grid-cols-2 gap-4">
      <div className="space-y-2 col-span-2">
        <Label>Razón Social *</Label>
        <Input
          value={formData.companyName || ""}
          onChange={(e) => handleInputChange("companyName", e.target.value)}
          required
        />
      </div>
      <div className="space-y-2">
        <Label>NIT *</Label>
        <Input
          value={formData.nit || ""}
          onChange={(e) => handleInputChange("nit", e.target.value)}
          required
        />
      </div>
      <div className="space-y-2">
        <Label>DV (Dígito Verificador)</Label>
        <Input value={nitDv || ""} disabled className="bg-gray-100" />
        <p className="text-xs text-gray-500">Calculado automáticamente</p>
      </div>
      <div className="space-y-2">
        <Label>Régimen Tributario *</Label>
        <Select
          value={formData.companyTaxRegime || ""}
          onValueChange={(value) => handleInputChange("companyTaxRegime", value)}
        >
          <SelectTrigger>
            <SelectValue placeholder="Seleccione..." />
          </SelectTrigger>
          <SelectContent>
            <SelectItem key="company-tax-responsable" value={CompanyTaxRegime.RESPONSABLE_IVA}>
              Responsable de IVA
            </SelectItem>
            <SelectItem
              key="company-tax-no-responsable"
              value={CompanyTaxRegime.NO_RESPONSABLE_IVA}
            >
              No Responsable de IVA
            </SelectItem>
            <SelectItem key="company-tax-gran" value={CompanyTaxRegime.GRAN_CONTRIBUYENTE}>
              Gran Contribuyente
            </SelectItem>
          </SelectContent>
        </Select>
      </div>
      <div className="space-y-2">
        <Label>Representante Legal Principal - Nombre *</Label>
        <Input
          value={formData.legalRepresentativeName || ""}
          onChange={(e) => handleInputChange("legalRepresentativeName", e.target.value)}
          required
        />
      </div>
      <div className="space-y-2">
        <Label>Representante Legal Principal - Documento *</Label>
        <Input
          value={formData.legalRepresentativeDocument || ""}
          onChange={(e) => handleInputChange("legalRepresentativeDocument", e.target.value)}
          required
        />
      </div>
      <div className="space-y-2">
        <Label>Representante Legal - Celular *</Label>
        <Input
          type="tel"
          value={formData.legalRepresentativePhone || ""}
          onChange={(e) => handleInputChange("legalRepresentativePhone", e.target.value)}
          placeholder="3001234567"
          required
        />
      </div>
      <div className="space-y-2">
        <Label>Representante Legal - Correo *</Label>
        <Input
          type="email"
          value={formData.legalRepresentativeEmail || ""}
          onChange={(e) => handleInputChange("legalRepresentativeEmail", e.target.value)}
          placeholder="representante@empresa.com"
          required
        />
      </div>
      <div className="space-y-2">
        <Label>Representante Legal Suplente - Nombre</Label>
        <Input
          value={formData.legalRepresentativeSuplenteName || ""}
          onChange={(e) => handleInputChange("legalRepresentativeSuplenteName", e.target.value)}
        />
      </div>
      <div className="space-y-2">
        <Label>Representante Legal Suplente - Documento</Label>
        <Input
          value={formData.legalRepresentativeSuplenteDocument || ""}
          onChange={(e) => handleInputChange("legalRepresentativeSuplenteDocument", e.target.value)}
        />
      </div>
    </div>
  );
}
