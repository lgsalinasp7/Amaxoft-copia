"use client";

import React, { useState } from "react";
import { Mail, Phone, X, User } from "lucide-react";
import { motion } from "framer-motion";
import { useI18n } from "@/hooks/useI18n";

interface EmailPhoneFormProps {
  onContinue: (firstName: string, lastName: string, email: string, phone: string) => void;
  onCancel: () => void;
}

export const EmailPhoneForm: React.FC<EmailPhoneFormProps> = ({ onContinue, onCancel }) => {
  const { t } = useI18n();
  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    // Validaciones básicas
    if (!firstName || !lastName || !email || !phone) {
      return;
    }

    // Validar formato de email
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
      return;
    }

    onContinue(firstName, lastName, email, phone);
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -20 }}
      className="bg-white rounded-xl border border-gray-200 p-6 shadow-lg"
    >
      <div className="flex items-center justify-between mb-4">
        <div>
          <h3 className="text-lg font-semibold text-gray-900">{t("forms.contactData.title")}</h3>
          <p className="text-sm text-gray-600 mt-1">
            {t("forms.contactData.subtitle")}
          </p>
        </div>
        <button onClick={onCancel} className="p-2 hover:bg-gray-100 rounded-lg transition-colors">
          <X className="w-5 h-5 text-gray-400" />
        </button>
      </div>

      <form onSubmit={handleSubmit} className="space-y-4">
        {/* Fila 1: Nombres y Apellidos */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {/* Nombres */}
          <div>
            <label htmlFor="firstName" className="block text-sm font-medium text-gray-700 mb-2">
              {t("forms.contactData.firstName")} <span className="text-red-500">*</span>
            </label>
            <div className="relative">
              <User className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400" />
              <input
                type="text"
                id="firstName"
                value={firstName}
                onChange={(e) => setFirstName(e.target.value)}
                required
                className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-amaxoft-blue focus:border-transparent"
                placeholder={t("forms.contactData.firstNamePlaceholder")}
              />
            </div>
          </div>

          {/* Apellidos */}
          <div>
            <label htmlFor="lastName" className="block text-sm font-medium text-gray-700 mb-2">
              {t("forms.contactData.lastName")} <span className="text-red-500">*</span>
            </label>
            <div className="relative">
              <User className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400" />
              <input
                type="text"
                id="lastName"
                value={lastName}
                onChange={(e) => setLastName(e.target.value)}
                required
                className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-amaxoft-blue focus:border-transparent"
                placeholder={t("forms.contactData.lastNamePlaceholder")}
              />
            </div>
          </div>
        </div>

        {/* Fila 2: Email y Teléfono */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {/* Email */}
          <div>
            <label htmlFor="email" className="block text-sm font-medium text-gray-700 mb-2">
              {t("forms.contactData.email")} <span className="text-red-500">*</span>
            </label>
            <div className="relative">
              <Mail className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400" />
              <input
                type="email"
                id="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-amaxoft-blue focus:border-transparent"
                placeholder={t("forms.contactData.emailPlaceholder")}
              />
            </div>
          </div>

          {/* Teléfono */}
          <div>
            <label htmlFor="phone" className="block text-sm font-medium text-gray-700 mb-2">
              {t("forms.contactData.phone")} <span className="text-red-500">*</span>
            </label>
            <div className="relative">
              <Phone className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400" />
              <input
                type="tel"
                id="phone"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                required
                className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-amaxoft-blue focus:border-transparent"
                placeholder={t("forms.contactData.phonePlaceholder")}
              />
            </div>
          </div>
        </div>

        {/* Botones */}
        <div className="flex gap-3 pt-2">
          <button
            type="button"
            onClick={onCancel}
            className="flex-1 px-4 py-2 border border-gray-300 text-gray-700 rounded-lg font-semibold hover:bg-gray-50 transition-colors"
          >
            {t("common.buttons.cancel")}
          </button>
          <button
            type="submit"
            disabled={!firstName || !lastName || !email || !phone}
            className="flex-1 px-4 py-2 bg-amaxoft-blue text-white rounded-lg font-semibold hover:bg-amaxoft-blue-dark transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {t("common.buttons.continue")}
          </button>
        </div>
      </form>
    </motion.div>
  );
};
