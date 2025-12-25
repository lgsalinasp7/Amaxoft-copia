/**
 * FormFieldGroup - Componente reutilizable para grupos de campos de formulario
 *
 * Proporciona una estructura consistente para campos de formulario con:
 * - Label
 * - Input/Select
 * - Mensajes de error
 * - Indicador de campo requerido
 */

import React, { ReactNode } from "react";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { cn } from "@/lib/utils";

interface FormFieldGroupProps {
  /** Etiqueta del campo */
  label: string;
  /** Si el campo es requerido */
  required?: boolean;
  /** Mensaje de error */
  error?: string;
  /** Texto de ayuda */
  helpText?: string;
  /** Clases adicionales para el contenedor */
  className?: string;
  /** Si ocupa el ancho completo (col-span-2) */
  fullWidth?: boolean;
  /** Contenido del campo (Input, Select, etc.) */
  children: ReactNode;
}

/**
 * Contenedor para un campo de formulario con label y mensajes
 */
export function FormFieldGroup({
  label,
  required = false,
  error,
  helpText,
  className,
  fullWidth = false,
  children,
}: FormFieldGroupProps) {
  return (
    <div className={cn("space-y-2", fullWidth && "col-span-2", className)}>
      <Label className={cn(error && "text-red-600")}>
        {label}
        {required && <span className="text-red-500 ml-1">*</span>}
      </Label>
      {children}
      {helpText && !error && <p className="text-xs text-gray-500">{helpText}</p>}
      {error && <p className="text-xs text-red-600">{error}</p>}
    </div>
  );
}

/**
 * Props para FormTextField
 */
interface FormTextFieldProps
  extends Omit<React.InputHTMLAttributes<HTMLInputElement>, "onChange"> {
  /** Etiqueta del campo */
  label: string;
  /** Si el campo es requerido */
  required?: boolean;
  /** Mensaje de error */
  error?: string;
  /** Texto de ayuda */
  helpText?: string;
  /** Clases adicionales para el contenedor */
  containerClassName?: string;
  /** Si ocupa el ancho completo (col-span-2) */
  fullWidth?: boolean;
  /** Handler de cambio */
  onValueChange?: (value: string) => void;
}

/**
 * Campo de texto con label y validación
 */
export function FormTextField({
  label,
  required = false,
  error,
  helpText,
  containerClassName,
  fullWidth = false,
  onValueChange,
  className,
  ...inputProps
}: FormTextFieldProps) {
  return (
    <FormFieldGroup
      label={label}
      required={required}
      error={error}
      helpText={helpText}
      className={containerClassName}
      fullWidth={fullWidth}
    >
      <Input
        {...inputProps}
        onChange={(e) => onValueChange?.(e.target.value)}
        className={cn(error && "border-red-500", className)}
      />
    </FormFieldGroup>
  );
}

/**
 * Props para FormInputWithDV
 */
interface FormInputWithDVProps
  extends Omit<React.InputHTMLAttributes<HTMLInputElement>, "onChange"> {
  /** Etiqueta del campo */
  label: string;
  /** Si el campo es requerido */
  required?: boolean;
  /** Mensaje de error */
  error?: string;
  /** Texto de ayuda */
  helpText?: string;
  /** Dígito verificador calculado */
  digitoVerificador?: string;
  /** Etiqueta para el DV */
  dvLabel?: string;
  /** Handler de cambio */
  onValueChange?: (value: string) => void;
}

/**
 * Campo de entrada con dígito verificador (para NIT, RUT, etc.)
 */
export function FormInputWithDV({
  label,
  required = false,
  error,
  helpText,
  digitoVerificador,
  dvLabel = "DV",
  onValueChange,
  className,
  ...inputProps
}: FormInputWithDVProps) {
  return (
    <FormFieldGroup label={label} required={required} error={error} helpText={helpText}>
      <div className="flex items-center gap-2">
        <Input
          {...inputProps}
          onChange={(e) => onValueChange?.(e.target.value)}
          className={cn("flex-1", error && "border-red-500", className)}
        />
        {digitoVerificador && (
          <div className="flex items-center gap-1 min-w-[80px]">
            <span className="text-sm text-gray-500">{dvLabel}:</span>
            <Input
              value={digitoVerificador}
              readOnly
              disabled
              className="w-12 bg-gray-100 cursor-not-allowed text-center font-semibold"
            />
          </div>
        )}
      </div>
    </FormFieldGroup>
  );
}

export default FormFieldGroup;

