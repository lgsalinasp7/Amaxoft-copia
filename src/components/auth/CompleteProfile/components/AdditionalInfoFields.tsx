import React from "react";
import { Loader2 } from "lucide-react";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";

interface AdditionalInfoFieldsProps {
  formData: any;
  handleInputChange: (field: string, value: string) => void;
  handleLogoUpload: (file: File | null) => void;
  photoLogoUploading: boolean;
}

export function AdditionalInfoFields({
  formData,
  handleInputChange,
  handleLogoUpload,
  photoLogoUploading,
}: AdditionalInfoFieldsProps) {
  return (
    <div className="space-y-4 pt-4 border-t">
      <h3 className="text-lg font-semibold">Información Adicional</h3>
      <div className="grid grid-cols-1 gap-4">
        {/* Nombre Comercial */}
        <div className="space-y-2">
          <Label>Nombre Comercial</Label>
          <Input
            value={formData.tradeName}
            onChange={(e) => handleInputChange("tradeName", e.target.value)}
            placeholder="Nombre con el que opera comercialmente"
          />
          <p className="text-xs text-gray-500">
            Nombre comercial o marca con la que se identifica (opcional)
          </p>
        </div>

        {/* Logo */}
        <div className="space-y-2">
          <Label>Logo</Label>
          <Input
            type="file"
            accept="image/jpeg,image/jpg,image/png,image/webp"
            onChange={(e) => handleLogoUpload(e.target.files?.[0] || null)}
            disabled={photoLogoUploading}
          />
          {photoLogoUploading && (
            <div className="flex items-center gap-2 text-sm text-blue-600">
              <Loader2 className="w-4 h-4 animate-spin" />
              <span>Subiendo...</span>
            </div>
          )}
          {formData.photoLogo && !photoLogoUploading && (
            <div className="mt-2">
              <img
                src={formData.photoLogo}
                alt="Logo"
                className="w-32 h-32 object-cover rounded-lg border"
              />
            </div>
          )}
          <p className="text-xs text-gray-500">
            Logo para facturas y documentos - Formatos: JPG, PNG, WEBP (máx. 10MB)
          </p>
        </div>
      </div>
    </div>
  );
}
