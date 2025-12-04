"use client";

import React, { useState } from "react";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

interface ColorPickerProps {
  label: string;
  value: string;
  onChange: (value: string) => void;
  required?: boolean;
}

export function ColorPicker({ label, value, onChange, required = false }: ColorPickerProps) {
  const [colorValue, setColorValue] = useState(value || "#166099");

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const newValue = e.target.value;
    setColorValue(newValue);
    onChange(newValue);
  };

  return (
    <div className="space-y-2">
      <Label htmlFor={label.toLowerCase().replace(/\s+/g, "-")}>
        {label}
        {required && <span className="text-red-500 ml-1">*</span>}
      </Label>
      <div className="flex items-center gap-3">
        <Input
          id={label.toLowerCase().replace(/\s+/g, "-")}
          type="color"
          value={colorValue}
          onChange={handleChange}
          className="w-20 h-10 cursor-pointer"
        />
        <Input
          type="text"
          value={colorValue}
          onChange={handleChange}
          placeholder="#166099"
          pattern="^#[0-9A-Fa-f]{6}$"
          className="flex-1"
        />
      </div>
      <p className="text-xs text-gray-500">Formato: #RRGGBB (hex)</p>
    </div>
  );
}

