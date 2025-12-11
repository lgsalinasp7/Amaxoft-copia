"use client";

import React from "react";
import { Control, FieldPath, FieldValues } from "react-hook-form";
import { FormField, FormItem, FormLabel, FormControl, FormMessage } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { cn } from "@/lib/utils";
import { AlertCircle } from "lucide-react";
import { LucideIcon } from "lucide-react";

interface FormFieldWrapperProps<TFieldValues extends FieldValues = FieldValues> {
  control: Control<TFieldValues>;
  name: FieldPath<TFieldValues>;
  label: string;
  placeholder?: string;
  type?: "text" | "email" | "password" | "tel" | "number" | "url";
  icon?: LucideIcon;
  required?: boolean;
  disabled?: boolean;
  className?: string;
  as?: "input" | "textarea";
  rows?: number;
}

/**
 * Componente wrapper reutilizable para campos de formulario con validación
 * Integra Input/Label con FormField de React Hook Form
 * Maneja automáticamente estados de error e indicadores visuales
 */
export function FormFieldWrapper<TFieldValues extends FieldValues = FieldValues>({
  control,
  name,
  label,
  placeholder,
  type = "text",
  icon: Icon,
  required = false,
  disabled = false,
  className,
  as = "input",
  rows = 4,
}: FormFieldWrapperProps<TFieldValues>) {
  return (
    <FormField
      control={control}
      name={name}
      render={({ field, fieldState }) => {
        const hasError = !!fieldState.error;
        const InputComponent = as === "textarea" ? Textarea : Input;

        return (
          <FormItem className={className}>
            <FormLabel>
              {label} {required && <span className="text-red-500">*</span>}
            </FormLabel>
            <FormControl>
              <div className="relative">
                {Icon && (
                  <Icon
                    className={cn(
                      "absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400",
                      hasError && "text-red-500"
                    )}
                  />
                )}
                <InputComponent
                  {...field}
                  type={as === "textarea" ? undefined : type}
                  placeholder={placeholder}
                  disabled={disabled}
                  rows={as === "textarea" ? rows : undefined}
                  className={cn(
                    Icon && "pl-10",
                    hasError &&
                      "border-red-500 focus-visible:border-red-500 focus-visible:ring-red-500/20",
                    as === "textarea" && "min-h-[80px]"
                  )}
                />
                {hasError && (
                  <AlertCircle className="absolute right-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-red-500" />
                )}
              </div>
            </FormControl>
            <FormMessage />
          </FormItem>
        );
      }}
    />
  );
}
