import React from "react";
import { UseFormReturn } from "react-hook-form";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Country, State, City } from "../types";

interface LocationFieldsProps {
  form: UseFormReturn<any>;
  formData: any;
  handleInputChange: (field: string, value: string) => void;
  countries: Country[];
  states: State[];
  cities: City[];
  loadingCountries: boolean;
  loadingStates: boolean;
  loadingCities: boolean;
}

export function LocationFields({
  form,
  formData,
  handleInputChange,
  countries,
  states,
  cities,
  loadingCountries,
  loadingStates,
  loadingCities,
}: LocationFieldsProps) {
  return (
    <div className="grid grid-cols-2 gap-4">
      <div className="space-y-2">
        <Label>Teléfono *</Label>
        <Input
          type="tel"
          value={formData.phone}
          onChange={(e) => handleInputChange("phone", e.target.value)}
          required
        />
      </div>
      <div className="space-y-2">
        <Label>País *</Label>
        <Select
          value={formData.countryId || ""}
          onValueChange={(value) => {
            form.setValue("countryId", value);
            form.setValue("stateId", undefined);
            form.setValue("cityId", undefined);
          }}
          disabled={loadingCountries}
        >
          <SelectTrigger>
            <SelectValue
              placeholder={loadingCountries ? "Cargando..." : "Seleccione un país"}
            />
          </SelectTrigger>
          <SelectContent>
            {countries.map((country) => (
              <SelectItem key={country.id} value={country.id}>
                {country.nameEs || country.name}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>
      <div className="space-y-2">
        <Label>Departamento/Estado *</Label>
        <Select
          value={formData.stateId || ""}
          onValueChange={(value) => {
            form.setValue("stateId", value);
            form.setValue("cityId", undefined);
          }}
          disabled={!formData.countryId || loadingStates}
        >
          <SelectTrigger>
            <SelectValue
              placeholder={
                !formData.countryId
                  ? "Seleccione primero un país"
                  : loadingStates
                    ? "Cargando..."
                    : "Seleccione un departamento/estado"
              }
            />
          </SelectTrigger>
          <SelectContent>
            {states.map((state) => (
              <SelectItem key={state.id} value={state.id}>
                {state.nameEs || state.name}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>
      <div className="space-y-2">
        <Label>Ciudad *</Label>
        <Select
          value={formData.cityId || ""}
          onValueChange={(value) => form.setValue("cityId", value)}
          disabled={!formData.stateId || loadingCities}
        >
          <SelectTrigger>
            <SelectValue
              placeholder={
                !formData.stateId
                  ? "Seleccione primero un departamento/estado"
                  : loadingCities
                    ? "Cargando..."
                    : "Seleccione una ciudad"
              }
            />
          </SelectTrigger>
          <SelectContent>
            {cities.map((city) => (
              <SelectItem key={city.id} value={city.id}>
                {city.nameEs || city.name}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>
      <div className="space-y-2 col-span-2">
        <Label>Dirección *</Label>
        <Input
          value={formData.address}
          onChange={(e) => handleInputChange("address", e.target.value)}
          required
        />
      </div>
    </div>
  );
}
