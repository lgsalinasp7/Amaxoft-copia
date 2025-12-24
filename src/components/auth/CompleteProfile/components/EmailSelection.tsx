import React from "react";
import { UseFormReturn } from "react-hook-form";
import { UserType } from "@prisma/client";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";

interface EmailSelectionProps {
  userType: UserType;
  quotationEmail?: string;
  useQuotationEmail?: boolean;
  setUseQuotationEmail: (value: boolean | undefined) => void;
  form: UseFormReturn<any>;
  formData: any;
  handleInputChange: (field: string, value: string) => void;
  checkEmailExists: (email: string) => Promise<void>;
  checkingEmail: boolean;
  isNewUser: boolean;
  setIsNewUser: (value: boolean) => void;
}

export function EmailSelection({
  userType,
  quotationEmail,
  useQuotationEmail,
  setUseQuotationEmail,
  form,
  formData,
  handleInputChange,
  checkEmailExists,
  checkingEmail,
  isNewUser,
  setIsNewUser,
}: EmailSelectionProps) {
  if (userType === UserType.NATURAL) {
    return (
      <div className="space-y-2">
        <Label>Email para autenticación *</Label>
        <Input
          type="email"
          value={quotationEmail || formData.email}
          readOnly
          className="bg-gray-100 cursor-not-allowed"
        />
        <p className="text-xs text-gray-500">Este email será usado para iniciar sesión</p>
      </div>
    );
  }

  return (
    <div className="space-y-4 p-4 bg-blue-50 rounded-lg border border-blue-200">
      <Label className="text-base font-semibold text-gray-800">
        ¿Qué email deseas usar para autenticación? *
      </Label>
      <RadioGroup
        value={
          useQuotationEmail === true ? "same" : useQuotationEmail === false ? "new" : ""
        }
        onValueChange={(value) => {
          const useSame = value === "same";
          setUseQuotationEmail(useSame);
          form.setValue("useQuotationEmail", useSame);
          if (useSame) {
            form.setValue("authEmail", undefined);
            setIsNewUser(false);
          } else {
            form.setValue("authEmail", "");
          }
        }}
        className="space-y-3"
      >
        <div className="flex items-center space-x-2 p-3 rounded-md border border-gray-200 bg-white hover:bg-gray-50 cursor-pointer">
          <RadioGroupItem value="same" id="same-email" />
          <Label htmlFor="same-email" className="cursor-pointer flex-1">
            <div>
              <div className="font-medium">Usar el mismo email de la cotización</div>
              <div className="text-sm text-gray-500">
                {quotationEmail || "Email de la cotización"}
              </div>
            </div>
          </Label>
        </div>
        <div className="flex items-center space-x-2 p-3 rounded-md border border-gray-200 bg-white hover:bg-gray-50 cursor-pointer">
          <RadioGroupItem value="new" id="new-email" />
          <Label htmlFor="new-email" className="cursor-pointer flex-1">
            <div>
              <div className="font-medium">Crear un email nuevo</div>
              <div className="text-sm text-gray-500">
                Establecerás un email diferente para iniciar sesión
              </div>
            </div>
          </Label>
        </div>
      </RadioGroup>

      {/* Campo de email nuevo si selecciona crear nuevo */}
      {useQuotationEmail === false && (
        <div className="space-y-2 mt-4">
          <Label>Email para autenticación *</Label>
          <Input
            type="email"
            value={formData.authEmail || ""}
            onChange={async (e) => {
              const email = e.target.value;
              handleInputChange("authEmail", email);
              if (email && email !== quotationEmail) {
                await checkEmailExists(email);
              } else {
                setIsNewUser(false);
              }
            }}
            placeholder="nuevo@email.com"
            required
            className={form.formState.errors.authEmail ? "border-red-500" : ""}
          />
          {checkingEmail && (
            <p className="text-xs text-blue-600">Verificando disponibilidad...</p>
          )}
          {form.formState.errors.authEmail && (
            <p className="text-xs text-red-500">
              {String(form.formState.errors.authEmail.message || "")}
            </p>
          )}
          {formData.authEmail && formData.authEmail === quotationEmail && (
            <p className="text-xs text-red-500">
              El email debe ser diferente al email de la cotización
            </p>
          )}

          {/* Campos de password si es nuevo usuario */}
          {isNewUser && formData.authEmail && formData.authEmail !== quotationEmail && (
            <div className="space-y-3 mt-4 p-3 bg-yellow-50 rounded-lg border border-yellow-200">
              <p className="text-sm font-medium text-yellow-800">
                Este email no está registrado. Debes establecer una contraseña.
              </p>
              <div className="space-y-2">
                <Label>Contraseña *</Label>
                <Input
                  type="password"
                  value={formData.password || ""}
                  onChange={(e) => handleInputChange("password", e.target.value)}
                  placeholder="Mínimo 8 caracteres"
                  required
                  className={form.formState.errors.password ? "border-red-500" : ""}
                />
                {form.formState.errors.password && (
                  <p className="text-xs text-red-500">
                    {String(form.formState.errors.password.message || "")}
                  </p>
                )}
              </div>
              <div className="space-y-2">
                <Label>Confirmar contraseña *</Label>
                <Input
                  type="password"
                  value={formData.confirmPassword || ""}
                  onChange={(e) => handleInputChange("confirmPassword", e.target.value)}
                  placeholder="Repite la contraseña"
                  required
                  className={form.formState.errors.confirmPassword ? "border-red-500" : ""}
                />
                {form.formState.errors.confirmPassword && (
                  <p className="text-xs text-red-500">
                    {String(form.formState.errors.confirmPassword.message || "")}
                  </p>
                )}
              </div>
            </div>
          )}
        </div>
      )}

      {/* Email readonly si selecciona usar el mismo */}
      {useQuotationEmail === true && (
        <div className="space-y-2 mt-4">
          <Label>Email para autenticación *</Label>
          <Input
            type="email"
            value={quotationEmail || ""}
            readOnly
            className="bg-gray-100 cursor-not-allowed"
          />
          <p className="text-xs text-gray-500">
            Se usará el email de la cotización para iniciar sesión
          </p>
        </div>
      )}
    </div>
  );
}
