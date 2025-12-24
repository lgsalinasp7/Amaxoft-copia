import React from "react";
import { UseFormReturn } from "react-hook-form";
import { X } from "lucide-react";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { SearchableSelect } from "@/components/ui/SearchableSelect";
import { CiiuSection, CiiuCode, TaxObligation } from "../types";

interface TaxDataFieldsProps {
  form: UseFormReturn<any>;
  formData: any;
  ciiuSections: CiiuSection[];
  ciiuCodes: CiiuCode[];
  taxObligations: TaxObligation[];
  loadingCiiuSections: boolean;
  loadingCiiuCodes: boolean;
  loadingTaxObligations: boolean;
}

export function TaxDataFields({
  form,
  formData,
  ciiuSections,
  ciiuCodes,
  taxObligations,
  loadingCiiuSections,
  loadingCiiuCodes,
  loadingTaxObligations,
}: TaxDataFieldsProps) {
  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
      <div className="space-y-2">
        <Label>Área de Desarrollo Empresarial</Label>
        <Select
          value={formData.businessDevelopmentAreaId || ""}
          onValueChange={(value) => {
            form.setValue("businessDevelopmentAreaId", value);
          }}
          disabled={loadingCiiuSections}
        >
          <SelectTrigger className="min-h-[44px] h-auto py-2">
            <SelectValue
              placeholder={loadingCiiuSections ? "Cargando..." : "Seleccione un área"}
            >
              {formData.businessDevelopmentAreaId &&
                (() => {
                  const selected = ciiuSections.find(
                    (s) => s.id === formData.businessDevelopmentAreaId
                  );
                  return selected ? (
                    <span className="block truncate text-left w-full pr-6 text-ellipsis overflow-hidden">
                      {selected.nameEs || selected.name}
                    </span>
                  ) : null;
                })()}
            </SelectValue>
          </SelectTrigger>
          <SelectContent className="min-w-[calc(100vw-2rem)] sm:min-w-[400px] max-w-[500px] max-h-[400px]">
            {ciiuSections.map((section) => (
              <SelectItem
                key={section.id}
                value={section.id}
                textValue={section.nameEs || section.name}
                className="py-3"
              >
                <div className="flex flex-col gap-1">
                  <span className="font-semibold text-blue-600">SECCIÓN {section.code}</span>
                  <span className="text-sm text-gray-700 leading-tight">
                    {section.nameEs || section.name}
                  </span>
                </div>
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>
      <div className="space-y-2">
        <Label>Primer Código CIIU Principal</Label>
        <SearchableSelect
          options={ciiuCodes.map((code) => ({
            value: code.id,
            label: `${code.code} - ${code.nameEs || code.name}`,
            searchText: `${code.code} ${code.nameEs || code.name}`,
          }))}
          value={formData.ciiuCode1Id || ""}
          onValueChange={(value) => {
            form.setValue("ciiuCode1Id", value);
          }}
          placeholder={loadingCiiuCodes ? "Cargando..." : "Seleccione un código CIIU"}
          searchPlaceholder="Buscar por código o descripción..."
          disabled={loadingCiiuCodes}
          emptyMessage="No se encontraron códigos CIIU"
          renderOption={(option) => {
            const code = ciiuCodes.find((c) => c.id === option.value);
            if (!code) return option.label;
            return (
              <div className="flex flex-col gap-1">
                <span className="font-semibold text-blue-600">{code.code}</span>
                <span className="text-sm text-gray-700 leading-tight">
                  {code.nameEs || code.name}
                </span>
              </div>
            );
          }}
        />
      </div>
      <div className="space-y-2">
        <Label>Segundo Código CIIU Principal</Label>
        <SearchableSelect
          options={[
            { value: "none", label: "Ninguno", searchText: "ninguno" },
            ...ciiuCodes.map((code) => ({
              value: code.id,
              label: `${code.code} - ${code.nameEs || code.name}`,
              searchText: `${code.code} ${code.nameEs || code.name}`,
            })),
          ]}
          value={formData.ciiuCode2Id || "none"}
          onValueChange={(value) => {
            form.setValue("ciiuCode2Id", value === "none" ? undefined : value);
          }}
          placeholder={
            loadingCiiuCodes ? "Cargando..." : "Seleccione un código CIIU (opcional)"
          }
          searchPlaceholder="Buscar por código o descripción..."
          disabled={loadingCiiuCodes}
          emptyMessage="No se encontraron códigos CIIU"
          renderOption={(option) => {
            if (option.value === "none") {
              return <span className="text-gray-500 italic">Ninguno</span>;
            }
            const code = ciiuCodes.find((c) => c.id === option.value);
            if (!code) return option.label;
            return (
              <div className="flex flex-col gap-1">
                <span className="font-semibold text-blue-600">{code.code}</span>
                <span className="text-sm text-gray-700 leading-tight">
                  {code.nameEs || code.name}
                </span>
              </div>
            );
          }}
        />
      </div>
      <div className="space-y-2 col-span-2">
        <Label>Responsabilidades, Calidades y atributos</Label>
        <Select
          value=""
          onValueChange={(value) => {
            const currentIds = formData.obligationIds || [];
            if (value && !currentIds.includes(value)) {
              form.setValue("obligationIds", [...currentIds, value]);
            }
          }}
          disabled={loadingTaxObligations}
        >
          <SelectTrigger>
            <SelectValue
              placeholder={loadingTaxObligations ? "Cargando..." : "Seleccione obligaciones"}
            />
          </SelectTrigger>
          <SelectContent>
            {taxObligations
              .filter((obligation) => !formData.obligationIds?.includes(obligation.id))
              .map((obligation) => (
                <SelectItem key={obligation.id} value={obligation.id}>
                  {obligation.code} - {obligation.nameEs || obligation.name}
                </SelectItem>
              ))}
          </SelectContent>
        </Select>
        {/* Mostrar obligaciones seleccionadas */}
        {formData.obligationIds && formData.obligationIds.length > 0 && (
          <div className="mt-2 flex flex-wrap gap-2">
            {formData.obligationIds.map((obligationId: string) => {
              const obligation = taxObligations.find((o) => o.id === obligationId);
              if (!obligation) return null;
              return (
                <div
                  key={obligationId}
                  className="flex items-center gap-2 bg-blue-100 text-blue-800 px-3 py-1 rounded-md text-sm"
                >
                  <span>
                    {obligation.code} - {obligation.nameEs || obligation.name}
                  </span>
                  <button
                    type="button"
                    onClick={() => {
                      const currentIds = formData.obligationIds || [];
                      form.setValue(
                        "obligationIds",
                        currentIds.filter((id: string) => id !== obligationId)
                      );
                    }}
                    className="text-blue-600 hover:text-blue-800"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
