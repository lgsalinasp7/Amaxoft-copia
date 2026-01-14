"use client";

import React, { useState, useEffect } from "react";
import { X, UserPlus, Loader2, Users, Briefcase } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { UserRole } from "@/types/auth-extended";
import { toast } from "sonner";

interface CreateUserModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess: () => void;
}

interface Membership {
  id: string;
  name: string;
  price: number;
  period: string;
}

// Roles de clientes
const CLIENT_ROLES: { value: UserRole; label: string }[] = [
  { value: "USST", label: "Cliente Estándar" },
  { value: "USPR", label: "Cliente Pro" },
  { value: "USPL", label: "Cliente Plus" },
  { value: "USSS", label: "Cliente Servicios" },
];

// Roles de equipo interno
const TEAM_ROLES: { value: UserRole; label: string }[] = [
  { value: "ASIN", label: "Asesor Interno" },
  { value: "ASEX", label: "Asesor Externo" },
  { value: "ADM1", label: "Administrador" },
  { value: "ADM2", label: "Administrador Senior" },
  { value: "CEO1", label: "CEO" },
  { value: "CEO2", label: "CEO" },
  { value: "CEO3", label: "CEO" },
  { value: "CEOM", label: "CEO Master" },
];

export default function CreateUserModal({ isOpen, onClose, onSuccess }: CreateUserModalProps) {
  // Estado para categoría de usuario
  const [userCategory, setUserCategory] = useState<"client" | "team">("team");

  // Estado del formulario
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    phone: "",
    role: "ASIN" as UserRole,
    password: "",
    generatePassword: true,
    isActive: true,
    // Campos nuevos para clientes
    userType: "NATURAL" as "NATURAL" | "JURIDICA",
    membershipId: "",
    grantDashboardAccess: true,
    // Campos de dirección
    address: "Por definir",
    city: "Por definir",
    department: "Por definir",
  });

  const [memberships, setMemberships] = useState<Membership[]>([]);
  const [isLoadingMemberships, setIsLoadingMemberships] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [createdUser, setCreatedUser] = useState<{
    email: string;
    name: string;
    password: string;
    customId: string;
  } | null>(null);
  const [copied, setCopied] = useState(false);

  // Cargar membresías cuando se abre el modal
  useEffect(() => {
    if (isOpen && userCategory === "client") {
      loadMemberships();
    }
  }, [isOpen, userCategory]);

  const loadMemberships = async () => {
    setIsLoadingMemberships(true);
    try {
      const response = await fetch("/api/memberships");
      if (response.ok) {
        const data = await response.json();
        setMemberships(data.data || []);
      }
    } catch (err) {
      console.error("Error loading memberships:", err);
    } finally {
      setIsLoadingMemberships(false);
    }
  };

  // Obtener roles según categoría
  const availableRoles = userCategory === "client" ? CLIENT_ROLES : TEAM_ROLES;

  // Cuando cambia la categoría, actualizar el rol por defecto
  useEffect(() => {
    if (userCategory === "client") {
      setFormData((prev) => ({
        ...prev,
        role: "USST",
        grantDashboardAccess: false, // Por defecto false para clientes
      }));
    } else {
      setFormData((prev) => ({
        ...prev,
        role: "ASIN",
        membershipId: "", // Limpiar membresía para equipo
        grantDashboardAccess: true, // Por defecto true para equipo
      }));
    }
  }, [userCategory]);

  const copyToClipboard = async (text: string) => {
    try {
      if (navigator.clipboard && navigator.clipboard.writeText) {
        await navigator.clipboard.writeText(text);
        setCopied(true);
        setTimeout(() => setCopied(false), 2000);
      } else {
        const textArea = document.createElement("textarea");
        textArea.value = text;
        textArea.style.position = "fixed";
        textArea.style.left = "-999999px";
        document.body.appendChild(textArea);
        textArea.select();
        document.execCommand("copy");
        document.body.removeChild(textArea);
        setCopied(true);
        setTimeout(() => setCopied(false), 2000);
      }
    } catch (err) {
      console.error("Error al copiar:", err);
      toast.error("Error al copiar", {
        description: "No se pudo copiar la contraseña. Por favor, cópiala manualmente.",
      });
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setIsSubmitting(true);

    try {
      const userData = {
        email: formData.email,
        name: formData.name,
        role: formData.role,
        userType: formData.userType,
        phone: formData.phone,
        address: formData.address,
        city: formData.city,
        department: formData.department,
        fullName: formData.name,
        documentType: "CEDULA_CIUDADANIA" as const,
        taxRegime: "COMUN" as const,
        // Campos nuevos
        ...(userCategory === "client" && formData.membershipId
          ? { membershipId: formData.membershipId }
          : {}),
        grantDashboardAccess: formData.grantDashboardAccess,
        sendCredentialsEmail: true, // Siempre enviar email
        ...(formData.generatePassword ? {} : { password: formData.password }),
      };

      const response = await fetch("/api/users", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(userData),
      });

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.error || result.message || "Error al crear usuario");
      }

      // Guardar información del usuario creado con su contraseña
      if (result.data?.generatedPassword) {
        setCreatedUser({
          email: result.data.email,
          name: result.data.name || formData.name,
          password: result.data.generatedPassword,
          customId: result.data.customId,
        });
      } else {
        // Si no hay contraseña generada, cerrar normalmente
        onSuccess();
        handleClose();
      }
    } catch (err: any) {
      setError(err.message || "Error al crear usuario");
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleClose = () => {
    setFormData({
      name: "",
      email: "",
      phone: "",
      role: "ASIN",
      password: "",
      generatePassword: true,
      isActive: true,
      userType: "NATURAL",
      membershipId: "",
      grantDashboardAccess: true,
      address: "Por definir",
      city: "Por definir",
      department: "Por definir",
    });
    setUserCategory("team");
    setError(null);
    setCreatedUser(null);
    setCopied(false);
    onClose();
  };

  const handleContinue = () => {
    setCreatedUser(null);
    onSuccess();
    handleClose();
  };

  if (!isOpen) return null;

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
        {/* Overlay */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={handleClose}
          className="absolute inset-0 bg-black/50 backdrop-blur-sm"
        />

        {/* Modal */}
        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          exit={{ opacity: 0, scale: 0.95 }}
          className="relative bg-white rounded-xl shadow-xl w-full max-w-2xl max-h-[90vh] overflow-hidden flex flex-col"
        >
          {/* Header */}
          <div className="sticky top-0 bg-gradient-to-r from-[#166099] to-[#3698d0] p-6 z-10">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 bg-white/20 rounded-lg flex items-center justify-center">
                  <UserPlus className="w-5 h-5 text-white" />
                </div>
                <div>
                  <h2 className="text-xl font-bold text-white">Crear Usuario</h2>
                  <p className="text-sm text-white/80">
                    {userCategory === "client"
                      ? "Agregar nuevo cliente al sistema"
                      : "Agregar nuevo miembro al equipo"}
                  </p>
                </div>
              </div>
              <button
                onClick={handleClose}
                className="w-8 h-8 flex items-center justify-center rounded-lg hover:bg-white/20 transition-colors text-white"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
          </div>

          {/* Content */}
          <div className="flex-1 overflow-y-auto p-6">
            {error && (
              <div className="mb-4 p-4 bg-red-50 border border-red-200 rounded-lg">
                <p className="text-sm text-red-700">{error}</p>
              </div>
            )}

            {/* Mostrar información del usuario creado con contraseña */}
            {createdUser && (
              <div className="mb-6 p-6 bg-green-50 border-2 border-green-200 rounded-xl">
                <div className="flex items-start gap-3 mb-4">
                  <div className="w-10 h-10 bg-green-500 rounded-full flex items-center justify-center flex-shrink-0">
                    <span className="text-white text-xl">✓</span>
                  </div>
                  <div className="flex-1">
                    <h3 className="text-lg font-bold text-green-900 mb-2">
                      Usuario creado exitosamente
                    </h3>
                    <p className="text-sm text-green-700 mb-4">
                      Se ha generado una contraseña temporal y se ha enviado un email al usuario con
                      sus credenciales de acceso.
                    </p>
                  </div>
                </div>

                <div className="bg-white rounded-lg p-4 space-y-3 border border-green-200">
                  <div className="flex justify-between items-center">
                    <span className="text-sm font-medium text-gray-600">Email:</span>
                    <span className="text-sm font-semibold text-gray-900">{createdUser.email}</span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-sm font-medium text-gray-600">Nombre:</span>
                    <span className="text-sm font-semibold text-gray-900">{createdUser.name}</span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-sm font-medium text-gray-600">ID:</span>
                    <span className="text-sm font-semibold text-gray-900">
                      {createdUser.customId}
                    </span>
                  </div>
                  <div className="pt-3 border-t border-gray-200">
                    <div className="flex justify-between items-center mb-2">
                      <span className="text-sm font-medium text-gray-600">Contraseña:</span>
                      <button
                        type="button"
                        onClick={() => copyToClipboard(createdUser.password)}
                        className={`text-xs font-medium transition-colors ${
                          copied ? "text-green-600" : "text-[#166099] hover:text-[#0d4a75]"
                        }`}
                      >
                        {copied ? "✓ Copiada" : "Copiar"}
                      </button>
                    </div>
                    <div className="bg-gray-50 rounded-lg p-3 border border-gray-300">
                      <code className="text-lg font-mono font-bold text-gray-900 tracking-wider">
                        {createdUser.password}
                      </code>
                    </div>
                    <p className="text-xs text-gray-500 mt-2">
                      ⚠️ Esta contraseña solo se mostrará una vez. El usuario también la recibirá
                      por email.
                    </p>
                  </div>
                </div>
              </div>
            )}

            {!createdUser && (
              <form onSubmit={handleSubmit} className="space-y-4">
                {/* Selector de categoría */}
                <div className="mb-6">
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Tipo de Usuario
                  </label>
                  <div className="grid grid-cols-2 gap-3">
                    <button
                      type="button"
                      onClick={() => setUserCategory("team")}
                      className={`flex items-center justify-center gap-2 px-4 py-3 rounded-lg border-2 transition-all ${
                        userCategory === "team"
                          ? "border-[#166099] bg-blue-50 text-[#166099]"
                          : "border-gray-200 text-gray-600 hover:border-gray-300"
                      }`}
                    >
                      <Briefcase className="w-5 h-5" />
                      <span className="font-medium">Usuario Interno</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => setUserCategory("client")}
                      className={`flex items-center justify-center gap-2 px-4 py-3 rounded-lg border-2 transition-all ${
                        userCategory === "client"
                          ? "border-[#166099] bg-blue-50 text-[#166099]"
                          : "border-gray-200 text-gray-600 hover:border-gray-300"
                      }`}
                    >
                      <Users className="w-5 h-5" />
                      <span className="font-medium">Cliente</span>
                    </button>
                  </div>
                </div>

                {/* Nombre */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Nombre Completo <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="text"
                    required
                    value={formData.name}
                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                    className="w-full px-4 py-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-[#166099] focus:border-transparent"
                    placeholder="Ej: Juan Pérez"
                  />
                </div>

                {/* Email */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Email <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="email"
                    required
                    value={formData.email}
                    onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                    className="w-full px-4 py-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-[#166099] focus:border-transparent"
                    placeholder={
                      userCategory === "team" ? "usuario@amaxoft.com" : "cliente@empresa.com"
                    }
                  />
                </div>

                {/* Teléfono */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Teléfono <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="tel"
                    required
                    value={formData.phone}
                    onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                    className="w-full px-4 py-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-[#166099] focus:border-transparent"
                    placeholder="+57 300 123 4567"
                  />
                </div>

                {/* Rol */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Rol <span className="text-red-500">*</span>
                  </label>
                  <select
                    required
                    value={formData.role}
                    onChange={(e) => setFormData({ ...formData, role: e.target.value as UserRole })}
                    className="w-full px-4 py-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-[#166099] focus:border-transparent"
                  >
                    {availableRoles.map((role) => (
                      <option key={role.value} value={role.value}>
                        {role.label}
                      </option>
                    ))}
                  </select>
                </div>

                {/* Campos adicionales solo para clientes */}
                {userCategory === "client" && (
                  <>
                    {/* Tipo de persona */}
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">
                        Tipo de Persona
                      </label>
                      <select
                        value={formData.userType}
                        onChange={(e) =>
                          setFormData({
                            ...formData,
                            userType: e.target.value as "NATURAL" | "JURIDICA",
                          })
                        }
                        className="w-full px-4 py-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-[#166099] focus:border-transparent"
                      >
                        <option value="NATURAL">Persona Natural</option>
                        <option value="JURIDICA">Persona Jurídica</option>
                      </select>
                    </div>

                    {/* Membresía */}
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">
                        Membresía (Opcional)
                      </label>
                      <select
                        value={formData.membershipId}
                        onChange={(e) =>
                          setFormData({ ...formData, membershipId: e.target.value })
                        }
                        className="w-full px-4 py-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-[#166099] focus:border-transparent"
                        disabled={isLoadingMemberships}
                      >
                        <option value="">Sin membresía</option>
                        {memberships.map((membership) => (
                          <option key={membership.id} value={membership.id}>
                            {membership.name} - ${membership.price.toLocaleString("es-CO")}{" "}
                            {membership.period}
                          </option>
                        ))}
                      </select>
                      <p className="text-xs text-gray-500 mt-1">
                        Si asigna una membresía, el usuario tendrá acceso a los beneficios
                        inmediatamente.
                      </p>
                    </div>
                  </>
                )}

                {/* Acceso al Dashboard */}
                <div className="p-4 bg-gray-50 rounded-lg border border-gray-200">
                  <label className="flex items-start gap-3">
                    <input
                      type="checkbox"
                      checked={formData.grantDashboardAccess}
                      onChange={(e) =>
                        setFormData({ ...formData, grantDashboardAccess: e.target.checked })
                      }
                      className="w-5 h-5 text-[#166099] border-gray-300 rounded focus:ring-[#166099] mt-0.5"
                    />
                    <div>
                      <span className="text-sm font-medium text-gray-900">
                        Permitir acceso al Dashboard
                      </span>
                      <p className="text-xs text-gray-500 mt-1">
                        {userCategory === "client"
                          ? "Si está activado, el cliente podrá acceder al dashboard sin necesidad de completar una compra."
                          : "Los usuarios internos generalmente necesitan acceso al dashboard para trabajar."}
                      </p>
                    </div>
                  </label>
                </div>

                {/* Contraseña */}
                <div>
                  <label className="flex items-center gap-2 mb-2">
                    <input
                      type="checkbox"
                      checked={formData.generatePassword}
                      onChange={(e) =>
                        setFormData({
                          ...formData,
                          generatePassword: e.target.checked,
                          password: "",
                        })
                      }
                      className="w-4 h-4 text-[#166099] border-gray-300 rounded focus:ring-[#166099]"
                    />
                    <span className="text-sm font-medium text-gray-700">
                      Generar contraseña automáticamente
                    </span>
                  </label>
                  {!formData.generatePassword && (
                    <input
                      type="password"
                      required
                      value={formData.password}
                      onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                      className="w-full px-4 py-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-[#166099] focus:border-transparent"
                      placeholder="Contraseña temporal"
                      minLength={6}
                    />
                  )}
                  {formData.generatePassword && (
                    <p className="text-xs text-gray-500 mt-1">
                      Se generará una contraseña segura y se enviará por email al usuario.
                    </p>
                  )}
                </div>

                {/* Estado */}
                <div>
                  <label className="flex items-center gap-2">
                    <input
                      type="checkbox"
                      checked={formData.isActive}
                      onChange={(e) => setFormData({ ...formData, isActive: e.target.checked })}
                      className="w-4 h-4 text-[#166099] border-gray-300 rounded focus:ring-[#166099]"
                    />
                    <span className="text-sm font-medium text-gray-700">Usuario activo</span>
                  </label>
                </div>
              </form>
            )}
          </div>

          {/* Footer */}
          <div className="sticky bottom-0 bg-gray-50 border-t border-gray-200 p-4 flex items-center justify-end gap-3">
            {createdUser ? (
              <button
                type="button"
                onClick={handleContinue}
                className="px-4 py-2 text-sm font-medium text-white bg-[#166099] rounded-lg hover:bg-[#0d4a75] transition-colors flex items-center gap-2"
              >
                Continuar
              </button>
            ) : (
              <>
                <button
                  type="button"
                  onClick={handleClose}
                  className="px-4 py-2 text-sm font-medium text-gray-700 bg-white border border-gray-200 rounded-lg hover:bg-gray-50 transition-colors"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  onClick={handleSubmit}
                  disabled={isSubmitting}
                  className="px-4 py-2 text-sm font-medium text-white bg-[#166099] rounded-lg hover:bg-[#0d4a75] transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2"
                >
                  {isSubmitting ? (
                    <>
                      <Loader2 className="w-4 h-4 animate-spin" />
                      Creando...
                    </>
                  ) : (
                    <>
                      <UserPlus className="w-4 h-4" />
                      Crear Usuario
                    </>
                  )}
                </button>
              </>
            )}
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  );
}
