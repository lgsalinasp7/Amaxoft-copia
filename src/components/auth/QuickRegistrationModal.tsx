"use client";

import React, { useState } from "react";
import { X, Mail, Phone, Lock, Eye, EyeOff, User } from "lucide-react";
import { toast } from "sonner";
import { useAuthStore } from "@/stores/auth-store";
import { useRouter } from "next/navigation";
import { ExistingUserOptionsModal } from "./ExistingUserOptionsModal";
import { useI18n } from "@/hooks/useI18n";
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
  const [formData, setFormData] = useState({
    firstName: initialFirstName,
    lastName: initialLastName,
    email: initialEmail,
    phone: initialPhone,
    password: "",
    confirmPassword: "",
    acceptDataPolicy: false,
    acceptTerms: false,
    acceptMarketing: false,
  });
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  if (!isOpen) return null;

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value, type, checked } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: type === "checkbox" ? checked : value,
    }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    // Validar aceptación de políticas (Ley 1581/2012)
    if (!formData.acceptDataPolicy) {
      toast.error(t("forms.quickRegistration.errors.dataPolicyRequired"), {
        description: t("forms.quickRegistration.errors.dataPolicyRequired"),
      });
      return;
    }

    if (!formData.acceptTerms) {
      toast.error(t("forms.quickRegistration.errors.termsRequired"), {
        description: t("forms.quickRegistration.errors.termsRequired"),
      });
      return;
    }

    // Validaciones básicas
    if (!formData.firstName || !formData.lastName) {
      toast.error(t("forms.quickRegistration.errors.fieldsIncomplete"), {
        description: t("forms.quickRegistration.errors.completeName"),
      });
      return;
    }

    if (!formData.email || !formData.phone) {
      toast.error(t("forms.quickRegistration.errors.fieldsIncomplete"), {
        description: t("forms.quickRegistration.errors.completeContact"),
      });
      return;
    }

    // Validar formato de email
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(formData.email)) {
      toast.error(t("forms.quickRegistration.errors.invalidEmail"), {
        description: t("forms.quickRegistration.errors.invalidEmailDesc"),
      });
      return;
    }

    // Validar contraseña (requerida sin Google OAuth)
    if (!formData.password) {
      toast.error(t("forms.quickRegistration.errors.passwordRequired"), {
        description: t("forms.quickRegistration.errors.passwordRequiredDesc"),
      });
      return;
    }

    if (formData.password.length < 8) {
      toast.error(t("forms.quickRegistration.errors.invalidPassword"), {
        description: t("forms.quickRegistration.errors.invalidPasswordDesc"),
      });
      return;
    }

    if (formData.password !== formData.confirmPassword) {
      toast.error(t("forms.quickRegistration.errors.passwordMismatch"), {
        description: t("forms.quickRegistration.errors.passwordMismatchDesc"),
      });
      return;
    }

    try {
      // Registro rápido con nombres, email, teléfono y contraseña
      const registrationData = {
        name: `${formData.firstName.trim()} ${formData.lastName.trim()}`,
        email: formData.email,
        phone: formData.phone,
        password: formData.password,
        confirmPassword: formData.confirmPassword,
        acceptDataPolicy: formData.acceptDataPolicy,
        acceptTerms: formData.acceptTerms,
        acceptMarketing: formData.acceptMarketing,
      };

      const result = await register(registrationData);

      if (!result.success) {
        // Manejar diferentes tipos de errores
        const errorMessage = result.error || "Error en el registro";

        // Si el error contiene "ya está registrado" o el errorCode es EMAIL_EXISTS
        if (errorMessage.includes("ya está registrado") || errorMessage.includes("EMAIL_EXISTS")) {
          // Intentar obtener información adicional del error (si viene del backend)
          // El backend ahora retorna hasPassword y options en el error
          const errorData = (result as any).errorData || {};
          const hasPassword = errorData.hasPassword !== false; // Por defecto true si no se especifica

          // Mostrar modal con opciones en lugar de redirigir directamente
          setExistingUserEmail(formData.email);
          setExistingUserHasPassword(hasPassword);
          setShowExistingUserModal(true);
          return;
        }

        // Otros errores
        toast.error(t("forms.quickRegistration.errors.registrationError"), {
          description: errorMessage,
          duration: 5000,
        });
        return;
      }

      // Si llegamos aquí, el registro fue exitoso
      // Esto incluye:
      // 1. Nuevo usuario registrado
      // 2. Usuario existente con cotizaciones vinculadas exitosamente
      toast.success(t("forms.quickRegistration.errors.welcome"), {
        description: t("forms.quickRegistration.errors.welcomeDesc"),
        duration: 5000,
      });

      onSuccess?.();
      onClose();
    } catch (error: any) {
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
        <form onSubmit={handleSubmit} className="p-6 space-y-4">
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

          {/* Nombres */}
          <div>
            <label htmlFor="firstName" className="block text-sm font-medium text-gray-700 mb-2">
              {t("forms.quickRegistration.firstName")} <span className="text-red-500">*</span>
            </label>
            <div className="relative">
              <User className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400" />
              <input
                type="text"
                id="firstName"
                name="firstName"
                value={formData.firstName}
                onChange={handleInputChange}
                required
                className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-amaxoft-blue focus:border-transparent"
                placeholder={t("forms.quickRegistration.firstNamePlaceholder")}
              />
            </div>
          </div>

          {/* Apellidos */}
          <div>
            <label htmlFor="lastName" className="block text-sm font-medium text-gray-700 mb-2">
              {t("forms.quickRegistration.lastName")} <span className="text-red-500">*</span>
            </label>
            <div className="relative">
              <User className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400" />
              <input
                type="text"
                id="lastName"
                name="lastName"
                value={formData.lastName}
                onChange={handleInputChange}
                required
                className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-amaxoft-blue focus:border-transparent"
                placeholder={t("forms.quickRegistration.lastNamePlaceholder")}
              />
            </div>
          </div>

          {/* Email */}
          <div>
            <label htmlFor="email" className="block text-sm font-medium text-gray-700 mb-2">
              {t("forms.quickRegistration.email")} <span className="text-red-500">*</span>
            </label>
            <div className="relative">
              <Mail className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400" />
              <input
                type="email"
                id="email"
                name="email"
                value={formData.email}
                onChange={handleInputChange}
                required
                className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-amaxoft-blue focus:border-transparent"
                placeholder={t("forms.quickRegistration.emailPlaceholder")}
              />
            </div>
          </div>

          {/* Teléfono */}
          <div>
            <label htmlFor="phone" className="block text-sm font-medium text-gray-700 mb-2">
              {t("forms.quickRegistration.phone")} <span className="text-red-500">*</span>
            </label>
            <div className="relative">
              <Phone className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400" />
              <input
                type="tel"
                id="phone"
                name="phone"
                value={formData.phone}
                onChange={handleInputChange}
                required
                className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-amaxoft-blue focus:border-transparent"
                placeholder={t("forms.quickRegistration.phonePlaceholder")}
              />
            </div>
          </div>

          {/* Contraseña (requerida) */}
          <div>
            <label htmlFor="password" className="block text-sm font-medium text-gray-700 mb-2">
              {t("forms.quickRegistration.password")} <span className="text-red-500">*</span>
            </label>
            <div className="relative">
              <Lock className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400" />
              <input
                type={showPassword ? "text" : "password"}
                id="password"
                name="password"
                value={formData.password}
                onChange={handleInputChange}
                required
                className="w-full pl-10 pr-10 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-amaxoft-blue focus:border-transparent"
                placeholder={t("forms.quickRegistration.passwordPlaceholder")}
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400 hover:text-gray-600"
              >
                {showPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
              </button>
            </div>
          </div>

          {/* Confirmar Contraseña */}
          <div>
            <label
              htmlFor="confirmPassword"
              className="block text-sm font-medium text-gray-700 mb-2"
            >
              {t("forms.quickRegistration.confirmPassword")} <span className="text-red-500">*</span>
            </label>
            <div className="relative">
              <Lock className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400" />
              <input
                type={showConfirmPassword ? "text" : "password"}
                id="confirmPassword"
                name="confirmPassword"
                value={formData.confirmPassword}
                onChange={handleInputChange}
                required
                className="w-full pl-10 pr-10 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-amaxoft-blue focus:border-transparent"
                placeholder={t("forms.quickRegistration.confirmPasswordPlaceholder")}
              />
              <button
                type="button"
                onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400 hover:text-gray-600"
              >
                {showConfirmPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
              </button>
            </div>
          </div>

          {/* Consentimientos legales */}
          <div className="space-y-3 pt-4 border-t border-gray-200">
            <div className="flex items-start">
              <input
                type="checkbox"
                id="acceptDataPolicy"
                name="acceptDataPolicy"
                checked={formData.acceptDataPolicy}
                onChange={handleInputChange}
                required
                className="mt-1 mr-3 w-4 h-4 text-amaxoft-blue border-gray-300 rounded focus:ring-amaxoft-blue"
              />
              <label htmlFor="acceptDataPolicy" className="text-sm text-gray-700">
                {t("forms.quickRegistration.dataPolicy")}{" "}
                <a
                  href="/politica-datos-personales"
                  target="_blank"
                  className="text-amaxoft-blue hover:underline"
                >
                  {t("forms.quickRegistration.dataPolicyLink")}
                </a>{" "}
                <span className="text-red-500">*</span>
              </label>
            </div>

            <div className="flex items-start">
              <input
                type="checkbox"
                id="acceptTerms"
                name="acceptTerms"
                checked={formData.acceptTerms}
                onChange={handleInputChange}
                required
                className="mt-1 mr-3 w-4 h-4 text-amaxoft-blue border-gray-300 rounded focus:ring-amaxoft-blue"
              />
              <label htmlFor="acceptTerms" className="text-sm text-gray-700">
                {t("forms.quickRegistration.terms")}{" "}
                <a
                  href="/terminos-condiciones"
                  target="_blank"
                  className="text-amaxoft-blue hover:underline"
                >
                  {t("forms.quickRegistration.termsLink")}
                </a>{" "}
                <span className="text-red-500">*</span>
              </label>
            </div>

            <div className="flex items-start">
              <input
                type="checkbox"
                id="acceptMarketing"
                name="acceptMarketing"
                checked={formData.acceptMarketing}
                onChange={handleInputChange}
                className="mt-1 mr-3 w-4 h-4 text-amaxoft-blue border-gray-300 rounded focus:ring-amaxoft-blue"
              />
              <label htmlFor="acceptMarketing" className="text-sm text-gray-700">
                {t("forms.quickRegistration.marketing")}
              </label>
            </div>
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
              disabled={isLoading}
              className="flex-1 px-4 py-2 bg-amaxoft-blue text-white rounded-lg font-semibold hover:bg-amaxoft-blue-dark transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {isLoading
                ? t("forms.quickRegistration.registering")
                : t("forms.quickRegistration.register")}
            </button>
          </div>
        </form>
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
