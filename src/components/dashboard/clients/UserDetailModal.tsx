"use client";

import React, { useState, useEffect, useCallback } from "react";
import {
  X,
  Eye,
  Edit,
  Save,
  Loader2,
  Mail,
  Phone,
  MapPin,
  Calendar,
  User,
  Building,
} from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { UserRole } from "@/types/auth-extended";

interface User {
  id: string;
  customId: string;
  name: string;
  email: string;
  role: UserRole;
  isActive: boolean;
  phone?: string;
  city?: string;
  department?: string;
  companyName?: string;
  createdAt: string;
  hasCompletedPurchase: boolean;
}

interface UserDetailModalProps {
  isOpen: boolean;
  onClose: () => void;
  userId: string | null;
  canEdit: boolean;
  onUpdate: () => void;
}

const ROLE_NAMES: Record<UserRole, string> = {
  USST: "Cliente Estándar",
  USPR: "Cliente Pro",
  USPL: "Cliente Plus",
  USSS: "Cliente Servicios",
  ASIN: "Asesor Interno",
  ASEX: "Asesor Externo",
  ADM1: "Administrador",
  ADM2: "Administrador Senior",
  CEO1: "CEO",
  CEO2: "CEO",
  CEO3: "CEO",
  CEOM: "CEO Master",
};

export default function UserDetailModal({
  isOpen,
  onClose,
  userId,
  canEdit,
  onUpdate,
}: UserDetailModalProps) {
  const [user, setUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    phone: "",
    isActive: true,
  });

  const loadUser = useCallback(async () => {
    if (!userId) return;
    setIsLoading(true);
    setError(null);

    try {
      const response = await fetch(`/api/users/${userId}`);
      if (!response.ok) {
        throw new Error("Error al cargar usuario");
      }

      const result = await response.json();
      const userData = result.data || result;

      const transformedUser: User = {
        id: userData.id,
        customId: userData.customId || userData.role,
        name: userData.name || "Sin nombre",
        email: userData.email || "Sin email",
        role: userData.role,
        isActive: userData.isActive ?? true,
        phone: userData.profile?.phone,
        city: userData.profile?.city,
        department: userData.profile?.department,
        companyName: userData.companyName || userData.profile?.companyName,
        createdAt: userData.createdAt,
        hasCompletedPurchase: userData.hasCompletedPurchase ?? false,
      };

      setUser(transformedUser);
      setFormData({
        name: transformedUser.name,
        email: transformedUser.email,
        phone: transformedUser.phone || "",
        isActive: transformedUser.isActive,
      });
    } catch (err: any) {
      setError(err.message || "Error al cargar usuario");
    } finally {
      setIsLoading(false);
    }
  }, [userId]);

  useEffect(() => {
    if (isOpen && userId) {
      loadUser();
    }
  }, [isOpen, userId, loadUser]);

  const handleSave = async () => {
    if (!userId) return;
    setIsSaving(true);
    setError(null);

    try {
      const response = await fetch(`/api/users/${userId}`, {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          name: formData.name,
          email: formData.email,
          phone: formData.phone,
          isActive: formData.isActive,
        }),
      });

      if (!response.ok) {
        const result = await response.json();
        throw new Error(result.error || result.message || "Error al actualizar usuario");
      }

      setIsEditing(false);
      onUpdate();
      loadUser();
    } catch (err: any) {
      setError(err.message || "Error al actualizar usuario");
    } finally {
      setIsSaving(false);
    }
  };

  const handleClose = () => {
    setIsEditing(false);
    setError(null);
    setUser(null);
    onClose();
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString("es-CO", {
      day: "2-digit",
      month: "long",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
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
                  {isEditing ? (
                    <Edit className="w-5 h-5 text-white" />
                  ) : (
                    <Eye className="w-5 h-5 text-white" />
                  )}
                </div>
                <div>
                  <h2 className="text-xl font-bold text-white">
                    {isEditing ? "Editar Usuario" : "Detalle de Usuario"}
                  </h2>
                  <p className="text-sm text-white/80">
                    {user ? `${user.customId} - ${ROLE_NAMES[user.role]}` : "Cargando..."}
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

            {isLoading ? (
              <div className="flex items-center justify-center py-12">
                <Loader2 className="w-8 h-8 animate-spin text-[#166099]" />
              </div>
            ) : user ? (
              <div className="space-y-6">
                {/* Información básica */}
                <div>
                  <h3 className="text-sm font-semibold text-gray-700 mb-3 flex items-center gap-2">
                    <User className="w-4 h-4" />
                    Información Básica
                  </h3>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs font-medium text-gray-500 mb-1">Código</label>
                      <p className="text-sm font-semibold text-[#166099]">{user.customId}</p>
                    </div>
                    <div>
                      <label className="block text-xs font-medium text-gray-500 mb-1">Rol</label>
                      <p className="text-sm text-gray-900">{ROLE_NAMES[user.role]}</p>
                    </div>
                    <div className="md:col-span-2">
                      <label className="block text-xs font-medium text-gray-500 mb-1">Nombre</label>
                      {isEditing ? (
                        <input
                          type="text"
                          value={formData.name}
                          onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                          className="w-full px-3 py-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-[#166099] focus:border-transparent text-sm"
                        />
                      ) : (
                        <p className="text-sm text-gray-900">{user.name}</p>
                      )}
                    </div>
                    <div className="md:col-span-2">
                      <label className="block text-xs font-medium text-gray-500 mb-1 flex items-center gap-1">
                        <Mail className="w-3 h-3" />
                        Email
                      </label>
                      {isEditing ? (
                        <input
                          type="email"
                          value={formData.email}
                          onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                          className="w-full px-3 py-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-[#166099] focus:border-transparent text-sm"
                        />
                      ) : (
                        <p className="text-sm text-gray-900">{user.email}</p>
                      )}
                    </div>
                  </div>
                </div>

                {/* Contacto */}
                <div>
                  <h3 className="text-sm font-semibold text-gray-700 mb-3 flex items-center gap-2">
                    <Phone className="w-4 h-4" />
                    Contacto
                  </h3>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs font-medium text-gray-500 mb-1">
                        Teléfono
                      </label>
                      {isEditing ? (
                        <input
                          type="tel"
                          value={formData.phone}
                          onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                          className="w-full px-3 py-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-[#166099] focus:border-transparent text-sm"
                        />
                      ) : (
                        <p className="text-sm text-gray-900">{user.phone || "No especificado"}</p>
                      )}
                    </div>
                    <div>
                      <label className="block text-xs font-medium text-gray-500 mb-1 flex items-center gap-1">
                        <MapPin className="w-3 h-3" />
                        Ubicación
                      </label>
                      <p className="text-sm text-gray-900">
                        {user.city && user.department
                          ? `${user.city}, ${user.department}`
                          : "No especificado"}
                      </p>
                    </div>
                  </div>
                </div>

                {/* Información adicional */}
                <div>
                  <h3 className="text-sm font-semibold text-gray-700 mb-3 flex items-center gap-2">
                    <Building className="w-4 h-4" />
                    Información Adicional
                  </h3>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs font-medium text-gray-500 mb-1">Estado</label>
                      {isEditing ? (
                        <label className="flex items-center gap-2 mt-2">
                          <input
                            type="checkbox"
                            checked={formData.isActive}
                            onChange={(e) =>
                              setFormData({ ...formData, isActive: e.target.checked })
                            }
                            className="w-4 h-4 text-[#166099] border-gray-300 rounded focus:ring-[#166099]"
                          />
                          <span className="text-sm text-gray-700">
                            {formData.isActive ? "Activo" : "Inactivo"}
                          </span>
                        </label>
                      ) : (
                        <span
                          className={`inline-flex items-center px-2 py-1 rounded-full text-xs font-medium ${
                            user.isActive
                              ? "bg-green-100 text-green-700"
                              : "bg-red-100 text-red-700"
                          }`}
                        >
                          {user.isActive ? "Activo" : "Inactivo"}
                        </span>
                      )}
                    </div>
                    <div>
                      <label className="block text-xs font-medium text-gray-500 mb-1 flex items-center gap-1">
                        <Calendar className="w-3 h-3" />
                        Fecha de Registro
                      </label>
                      <p className="text-sm text-gray-900">{formatDate(user.createdAt)}</p>
                    </div>
                    {user.hasCompletedPurchase && (
                      <div>
                        <label className="block text-xs font-medium text-gray-500 mb-1">
                          Compra Completada
                        </label>
                        <span className="inline-flex items-center px-2 py-1 rounded-full text-xs font-medium bg-green-100 text-green-700">
                          Sí
                        </span>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            ) : (
              <div className="text-center py-12 text-gray-500">
                <p>No se pudo cargar la información del usuario</p>
              </div>
            )}
          </div>

          {/* Footer */}
          {user && (
            <div className="sticky bottom-0 bg-gray-50 border-t border-gray-200 p-4 flex items-center justify-end gap-3">
              {isEditing ? (
                <>
                  <button
                    type="button"
                    onClick={() => {
                      setIsEditing(false);
                      setFormData({
                        name: user.name,
                        email: user.email,
                        phone: user.phone || "",
                        isActive: user.isActive,
                      });
                    }}
                    className="px-4 py-2 text-sm font-medium text-gray-700 bg-white border border-gray-200 rounded-lg hover:bg-gray-50 transition-colors"
                  >
                    Cancelar
                  </button>
                  <button
                    type="button"
                    onClick={handleSave}
                    disabled={isSaving}
                    className="px-4 py-2 text-sm font-medium text-white bg-[#166099] rounded-lg hover:bg-[#0d4a75] transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2"
                  >
                    {isSaving ? (
                      <>
                        <Loader2 className="w-4 h-4 animate-spin" />
                        Guardando...
                      </>
                    ) : (
                      <>
                        <Save className="w-4 h-4" />
                        Guardar Cambios
                      </>
                    )}
                  </button>
                </>
              ) : (
                <>
                  <button
                    type="button"
                    onClick={handleClose}
                    className="px-4 py-2 text-sm font-medium text-gray-700 bg-white border border-gray-200 rounded-lg hover:bg-gray-50 transition-colors"
                  >
                    Cerrar
                  </button>
                  {canEdit && (
                    <button
                      type="button"
                      onClick={() => setIsEditing(true)}
                      className="px-4 py-2 text-sm font-medium text-white bg-[#166099] rounded-lg hover:bg-[#0d4a75] transition-colors flex items-center gap-2"
                    >
                      <Edit className="w-4 h-4" />
                      Editar
                    </button>
                  )}
                </>
              )}
            </div>
          )}
        </motion.div>
      </div>
    </AnimatePresence>
  );
}
