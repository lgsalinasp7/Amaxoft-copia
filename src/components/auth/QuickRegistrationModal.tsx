"use client";

import React, { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { X, Mail, Phone, Lock, Eye, EyeOff, User, AlertCircle } from "lucide-react";
import { toast } from "sonner";
import { useAuthStore } from "@/stores/auth-store";
import { useRouter } from "next/navigation";
import { ExistingUserOptionsModal } from "./ExistingUserOptionsModal";
import { useI18n } from "@/hooks/useI18n";
import {
  Form,
  FormField,
  FormItem,
  FormLabel,
  FormControl,
  FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { quickRegistrationSchema } from "@/lib/validations/auth-schemas";
import { z } from "zod";
// import { GoogleAuthButton } from "./GoogleAuthButton"; // DESACTIVADO TEMPORALMENTE

interface QuickRegistrationModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess?: () => void;
  firstName?: string;
  lastName?: string;
  email?: string;
  phone?: string;
}

export const QuickRegistrationModal: React.FC<QuickRegistrationModalProps> = ({
  isOpen,
  onClose,
  onSuccess,
  firstName: initialFirstName = "",
  lastName: initialLastName = "",
  email: initialEmail = "",
  phone: initialPhone = "",
}) => {
  const router = useRouter();
  const { register, isLoading } = useAuthStore();
  const { t } = useI18n();
  const [showExistingUserModal, setShowExistingUserModal] = useState(false);
  const [existingUserEmail, setExistingUserEmail] = useState("");
  const [existingUserHasPassword, setExistingUserHasPassword] = useState(true);
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  // Inicializar React Hook Form con Zod resolver
  const form = useForm({
    resolver: zodResolver(quickRegistrationSchema),
    defaultValues: {
      firstName: initialFirstName,
      lastName: initialLastName,
      email: initialEmail,
      phone: initialPhone,
      password: "",
      confirmPassword: "",
      acceptDataPolicy: false,
      acceptTerms: false,
      acceptMarketing: false,
    },
    mode: "onBlur", // Validar al perder foco
  });

  if (!isOpen) return null;

  const onSubmit = async (data: z.infer<typeof quickRegistrationSchema>) => {
    try {
      // Registro rápido con nombres, email, teléfono y contraseña
      const registrationData = {
        name: `${data.firstName.trim()} ${data.lastName.trim()}`,
        email: data.email,
        phone: data.phone,
        password: data.password,
        confirmPassword: data.confirmPassword,
        acceptDataPolicy: data.acceptDataPolicy,
        acceptTerms: data.acceptTerms,
        acceptMarketing: data.acceptMarketing,
      };

      const result = await register(registrationData);

      if (!result.success) {
        // Manejar diferentes tipos de errores
        const errorMessage = result.error || "Error en el registro";

        // Si el error contiene "ya está registrado" o el errorCode es EMAIL_EXISTS
        if (errorMessage.includes("ya está registrado") || errorMessage.includes("EMAIL_EXISTS")) {
          // Intentar obtener información adicional del error (si viene del backend)
          const errorData = (result as any).errorData || {};
          const hasPassword = errorData.hasPassword !== false;

          // Mostrar modal con opciones en lugar de redirigir directamente
          setExistingUserEmail(data.email);
          setExistingUserHasPassword(hasPassword);
          setShowExistingUserModal(true);
          return;
        }

        // Si el backend retorna errores por campo, establecerlos en el formulario
        if ((result as any).details?.fieldErrors) {
          Object.entries((result as any).details.fieldErrors).forEach(([field, message]) => {
            form.setError(field as any, {
              type: "server",
              message: message as string,
            });
          });
        } else {
          // Error general
          form.setError("root", {
            message: errorMessage,
          });
          toast.error(t("forms.quickRegistration.errors.registrationError"), {
            description: errorMessage,
            duration: 5000,
          });
        }
        return;
      }

      // Si llegamos aquí, el registro fue exitoso
      toast.success(t("forms.quickRegistration.errors.welcome"), {
        description: t("forms.quickRegistration.errors.welcomeDesc"),
        duration: 5000,
      });

      onSuccess?.();
      onClose();
    } catch (error: any) {
      form.setError("root", {
        message: error.message || t("forms.quickRegistration.errors.registrationError"),
      });
      toast.error(t("forms.quickRegistration.errors.registrationError"), {
        description: error.message || t("forms.quickRegistration.errors.registrationError"),
      });
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-50 p-4">
      <div className="bg-white rounded-xl shadow-xl w-full max-w-md max-h-[90vh] overflow-y-auto">
        {/* Header - sticky con z-index para no superponerse con el contenido */}
        <div className="sticky top-0 z-10 bg-white border-b border-gray-200 p-6 flex items-center justify-between rounded-t-xl">
          <div>
            <h2 className="text-2xl font-bold text-gray-900">
              {t("forms.quickRegistration.title")}
            </h2>
            <p className="text-sm text-gray-600 mt-1">{t("forms.quickRegistration.subtitle")}</p>
          </div>
          <button onClick={onClose} className="p-2 hover:bg-gray-100 rounded-lg transition-colors">
            <X className="w-5 h-5 text-gray-400" />
          </button>
        </div>

        {/* Form */}
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="p-6 space-y-4">
            {/* Google OAuth Button - DESACTIVADO TEMPORALMENTE */}
            {/* 
            <div className="mb-4">
              <GoogleAuthButton
                onSuccess={() => {
                  toast.success("Registro exitoso", {
                    description: "Tu cuenta ha sido creada con Google",
                  });
                  onSuccess?.();
                  onClose();
                }}
                onError={(error) => {
                  toast.error("Error", {
                    description: error,
                  });
                }}
              />
            </div>

            <div className="relative">
              <div className="absolute inset-0 flex items-center">
                <div className="w-full border-t border-gray-300"></div>
              </div>
              <div className="relative flex justify-center text-sm">
                <span className="px-2 bg-white text-gray-500">O continúa con email</span>
              </div>
            </div>
            */}

            {/* Error general del formulario */}
            {form.formState.errors.root && (
              <div className="bg-red-50 border border-red-200 rounded-lg p-3">
                <p className="text-red-600 text-sm">{form.formState.errors.root.message}</p>
              </div>
            )}

            {/* Nombres */}
            <FormField
              control={form.control}
              name="firstName"
              render={({ field, fieldState }) => (
                <FormItem>
                  <FormLabel>
                    {t("forms.quickRegistration.firstName")} <span className="text-red-500">*</span>
                  </FormLabel>
                  <FormControl>
                    <div className="relative">
                      <User
                        className={`absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 ${
                          fieldState.error ? "text-red-500" : "text-gray-400"
                        }`}
                      />
                      <Input
                        {...field}
                        type="text"
                        placeholder={t("forms.quickRegistration.firstNamePlaceholder")}
                        className={`pl-10 ${
                          fieldState.error
                            ? "border-red-500 focus-visible:border-red-500 focus-visible:ring-red-500/20"
                            : ""
                        }`}
                      />
                      {fieldState.error && (
                        <AlertCircle className="absolute right-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-red-500" />
                      )}
                    </div>
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            {/* Apellidos */}
            <FormField
              control={form.control}
              name="lastName"
              render={({ field, fieldState }) => (
                <FormItem>
                  <FormLabel>
                    {t("forms.quickRegistration.lastName")} <span className="text-red-500">*</span>
                  </FormLabel>
                  <FormControl>
                    <div className="relative">
                      <User
                        className={`absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 ${
                          fieldState.error ? "text-red-500" : "text-gray-400"
                        }`}
                      />
                      <Input
                        {...field}
                        type="text"
                        placeholder={t("forms.quickRegistration.lastNamePlaceholder")}
                        className={`pl-10 ${
                          fieldState.error
                            ? "border-red-500 focus-visible:border-red-500 focus-visible:ring-red-500/20"
                            : ""
                        }`}
                      />
                      {fieldState.error && (
                        <AlertCircle className="absolute right-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-red-500" />
                      )}
                    </div>
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            {/* Email */}
            <FormField
              control={form.control}
              name="email"
              render={({ field, fieldState }) => (
                <FormItem>
                  <FormLabel>
                    {t("forms.quickRegistration.email")} <span className="text-red-500">*</span>
                  </FormLabel>
                  <FormControl>
                    <div className="relative">
                      <Mail
                        className={`absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 ${
                          fieldState.error ? "text-red-500" : "text-gray-400"
                        }`}
                      />
                      <Input
                        {...field}
                        type="email"
                        placeholder={t("forms.quickRegistration.emailPlaceholder")}
                        className={`pl-10 ${
                          fieldState.error
                            ? "border-red-500 focus-visible:border-red-500 focus-visible:ring-red-500/20"
                            : ""
                        }`}
                      />
                      {fieldState.error && (
                        <AlertCircle className="absolute right-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-red-500" />
                      )}
                    </div>
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            {/* Teléfono */}
            <FormField
              control={form.control}
              name="phone"
              render={({ field, fieldState }) => (
                <FormItem>
                  <FormLabel>
                    {t("forms.quickRegistration.phone")} <span className="text-red-500">*</span>
                  </FormLabel>
                  <FormControl>
                    <div className="relative">
                      <Phone
                        className={`absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 ${
                          fieldState.error ? "text-red-500" : "text-gray-400"
                        }`}
                      />
                      <Input
                        {...field}
                        type="tel"
                        placeholder={t("forms.quickRegistration.phonePlaceholder")}
                        className={`pl-10 ${
                          fieldState.error
                            ? "border-red-500 focus-visible:border-red-500 focus-visible:ring-red-500/20"
                            : ""
                        }`}
                      />
                      {fieldState.error && (
                        <AlertCircle className="absolute right-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-red-500" />
                      )}
                    </div>
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            {/* Contraseña */}
            <FormField
              control={form.control}
              name="password"
              render={({ field, fieldState }) => (
                <FormItem>
                  <FormLabel>
                    {t("forms.quickRegistration.password")} <span className="text-red-500">*</span>
                  </FormLabel>
                  <FormControl>
                    <div className="relative">
                      <Lock
                        className={`absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 ${
                          fieldState.error ? "text-red-500" : "text-gray-400"
                        }`}
                      />
                      <Input
                        {...field}
                        type={showPassword ? "text" : "password"}
                        placeholder={t("forms.quickRegistration.passwordPlaceholder")}
                        data-testid="registration-password"
                        aria-label="Contraseña"
                        className={`pl-10 pr-10 ${
                          fieldState.error
                            ? "border-red-500 focus-visible:border-red-500 focus-visible:ring-red-500/20"
                            : ""
                        }`}
                      />
                      <button
                        type="button"
                        onClick={() => setShowPassword(!showPassword)}
                        className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400 hover:text-gray-600"
                      >
                        {showPassword ? (
                          <EyeOff className="w-5 h-5" />
                        ) : (
                          <Eye className="w-5 h-5" />
                        )}
                      </button>
                      {fieldState.error && (
                        <AlertCircle className="absolute right-10 top-1/2 transform -translate-y-1/2 w-5 h-5 text-red-500" />
                      )}
                    </div>
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            {/* Confirmar Contraseña */}
            <FormField
              control={form.control}
              name="confirmPassword"
              render={({ field, fieldState }) => (
                <FormItem>
                  <FormLabel>
                    {t("forms.quickRegistration.confirmPassword")}{" "}
                    <span className="text-red-500">*</span>
                  </FormLabel>
                  <FormControl>
                    <div className="relative">
                      <Lock
                        className={`absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 ${
                          fieldState.error ? "text-red-500" : "text-gray-400"
                        }`}
                      />
                      <Input
                        {...field}
                        type={showConfirmPassword ? "text" : "password"}
                        placeholder={t("forms.quickRegistration.confirmPasswordPlaceholder")}
                        data-testid="registration-confirm-password"
                        aria-label="Confirmar contraseña"
                        className={`pl-10 pr-10 ${
                          fieldState.error
                            ? "border-red-500 focus-visible:border-red-500 focus-visible:ring-red-500/20"
                            : ""
                        }`}
                      />
                      <button
                        type="button"
                        onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                        className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400 hover:text-gray-600"
                      >
                        {showConfirmPassword ? (
                          <EyeOff className="w-5 h-5" />
                        ) : (
                          <Eye className="w-5 h-5" />
                        )}
                      </button>
                      {fieldState.error && (
                        <AlertCircle className="absolute right-10 top-1/2 transform -translate-y-1/2 w-5 h-5 text-red-500" />
                      )}
                    </div>
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            {/* Consentimientos legales */}
            <div className="space-y-3 pt-4 border-t border-gray-200">
              <FormField
                control={form.control}
                name="acceptDataPolicy"
                render={({ field, fieldState }) => (
                  <FormItem>
                    <div className="flex items-start">
                      <FormControl>
                        <input
                          type="checkbox"
                          checked={field.value}
                          onChange={field.onChange}
                          data-testid="checkbox-data-policy"
                          aria-label="Aceptar política de datos personales"
                          className={`mt-1 mr-3 w-4 h-4 text-amaxoft-blue border-gray-300 rounded focus:ring-amaxoft-blue ${
                            fieldState.error ? "border-red-500" : ""
                          }`}
                        />
                      </FormControl>
                      <FormLabel className="text-sm text-gray-700 font-normal cursor-pointer">
                        {t("forms.quickRegistration.dataPolicy")}{" "}
                        <a
                          href="/politica-datos-personales"
                          target="_blank"
                          className="text-amaxoft-blue hover:underline"
                        >
                          {t("forms.quickRegistration.dataPolicyLink")}
                        </a>{" "}
                        <span className="text-red-500">*</span>
                      </FormLabel>
                    </div>
                    {fieldState.error && (
                      <p className="text-sm text-red-600 mt-1 ml-7">{fieldState.error.message}</p>
                    )}
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="acceptTerms"
                render={({ field, fieldState }) => (
                  <FormItem>
                    <div className="flex items-start">
                      <FormControl>
                        <input
                          type="checkbox"
                          checked={field.value}
                          onChange={field.onChange}
                          data-testid="checkbox-terms"
                          aria-label="Aceptar términos y condiciones"
                          className={`mt-1 mr-3 w-4 h-4 text-amaxoft-blue border-gray-300 rounded focus:ring-amaxoft-blue ${
                            fieldState.error ? "border-red-500" : ""
                          }`}
                        />
                      </FormControl>
                      <FormLabel className="text-sm text-gray-700 font-normal cursor-pointer">
                        {t("forms.quickRegistration.terms")}{" "}
                        <a
                          href="/terminos-condiciones"
                          target="_blank"
                          className="text-amaxoft-blue hover:underline"
                        >
                          {t("forms.quickRegistration.termsLink")}
                        </a>{" "}
                        <span className="text-red-500">*</span>
                      </FormLabel>
                    </div>
                    {fieldState.error && (
                      <p className="text-sm text-red-600 mt-1 ml-7">{fieldState.error.message}</p>
                    )}
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="acceptMarketing"
                render={({ field }) => (
                  <FormItem>
                    <div className="flex items-start">
                      <FormControl>
                        <input
                          type="checkbox"
                          checked={field.value}
                          onChange={field.onChange}
                          data-testid="checkbox-marketing"
                          aria-label="Aceptar publicidad"
                          className="mt-1 mr-3 w-4 h-4 text-amaxoft-blue border-gray-300 rounded focus:ring-amaxoft-blue"
                        />
                      </FormControl>
                      <FormLabel className="text-sm text-gray-700 font-normal cursor-pointer">
                        {t("forms.quickRegistration.marketing")}
                      </FormLabel>
                    </div>
                  </FormItem>
                )}
              />
            </div>

            {/* Botones */}
            <div className="flex gap-3 pt-4">
              <button
                type="button"
                onClick={onClose}
                className="flex-1 px-4 py-2 border border-gray-300 text-gray-700 rounded-lg font-semibold hover:bg-gray-50 transition-colors"
              >
                {t("forms.quickRegistration.cancel")}
              </button>
              <button
                type="submit"
                disabled={isLoading || form.formState.isSubmitting}
                data-testid="submit-registration"
                aria-label="Registrarse"
                className="flex-1 px-4 py-2 bg-amaxoft-blue text-white rounded-lg font-semibold hover:bg-amaxoft-blue-dark transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {isLoading || form.formState.isSubmitting
                  ? t("forms.quickRegistration.registering")
                  : t("forms.quickRegistration.register")}
              </button>
            </div>
          </form>
        </Form>
      </div>

      {/* Modal de opciones para usuario existente */}
      <ExistingUserOptionsModal
        isOpen={showExistingUserModal}
        onClose={() => {
          setShowExistingUserModal(false);
          onClose();
        }}
        email={existingUserEmail}
        hasPassword={existingUserHasPassword}
      />
    </div>
  );
};
