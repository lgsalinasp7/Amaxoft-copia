"use client";

import React, { useState, useRef, useCallback, useEffect } from "react";
import { createPortal } from "react-dom";
import { motion, AnimatePresence } from "framer-motion";
import { User, Upload, X, Loader2, Check } from "lucide-react";
import Image from "next/image";
import { useAuthStore } from "@/stores/auth-store";

interface ProfileModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export function ProfileModal({ isOpen, onClose }: ProfileModalProps) {
  const { user, updateUserAvatar } = useAuthStore();
  const [isUploading, setIsUploading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [maxAvatarSizeBytes, setMaxAvatarSizeBytes] = useState<number>(300 * 1024);

  // Cerrar con ESC
  const handleKeyDown = useCallback(
    (event: KeyboardEvent) => {
      if (event.key === "Escape" && isOpen) {
        onClose();
      }
    },
    [isOpen, onClose]
  );

  useEffect(() => {
    if (isOpen) {
      document.addEventListener("keydown", handleKeyDown);
    }
    return () => {
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [isOpen, handleKeyDown]);

  // Resetear estados al cerrar
  useEffect(() => {
    if (!isOpen) {
      setError(null);
      setSuccess(false);
      setPreviewUrl(null);
      setSelectedFile(null);
      if (fileInputRef.current) {
        fileInputRef.current.value = "";
      }
    }
  }, [isOpen]);

  // Traer límite actual del backend (300KB sin Blob token, 10MB con Blob)
  useEffect(() => {
    if (!isOpen) return;

    let cancelled = false;
    const loadLimits = async () => {
      try {
        const response = await fetch("/api/users/profile/avatar", {
          method: "GET",
          credentials: "include",
        });
        const data = await response.json();
        if (
          !cancelled &&
          response.ok &&
          data?.success &&
          typeof data?.data?.maxSizeBytes === "number"
        ) {
          setMaxAvatarSizeBytes(data.data.maxSizeBytes);
        }
      } catch {
        // Si falla, usamos el default (300KB) para prevenir errores
      }
    };

    loadLimits();
    return () => {
      cancelled = true;
    };
  }, [isOpen]);

  // Obtener teléfono del perfil si existe
  const userPhone = user?.profile?.phone || "No disponible";

  // Generar iniciales del usuario
  const getInitials = (name: string) => {
    return name
      .split(" ")
      .map((word) => word.charAt(0))
      .join("")
      .toUpperCase()
      .slice(0, 2);
  };

  const initials = user?.name
    ? getInitials(user.name)
    : user?.email?.charAt(0).toUpperCase() || "U";
  const currentAvatarUrl = user?.profilePhoto || user?.image;

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    // Validar tamaño (según límite real del backend)
    if (file.size > maxAvatarSizeBytes) {
      const maxKb = Math.round(maxAvatarSizeBytes / 1024);
      setError(`El archivo no puede ser mayor a ${maxKb}KB`);
      setSelectedFile(null);
      setPreviewUrl(null);
      if (fileInputRef.current) fileInputRef.current.value = "";
      return;
    }

    // Validar tipo de archivo
    const validTypes = ["image/jpeg", "image/jpg", "image/png", "image/webp"];
    if (!validTypes.includes(file.type)) {
      setError("Solo se permiten archivos de imagen (JPG, PNG, WEBP)");
      return;
    }

    setError(null);
    setSuccess(false);
    setSelectedFile(file);

    // Crear preview
    const reader = new FileReader();
    reader.onloadend = () => {
      setPreviewUrl(reader.result as string);
    };
    reader.readAsDataURL(file);
  };

  const handleUpload = async () => {
    if (!selectedFile || !user) return;

    setIsUploading(true);
    setError(null);
    setSuccess(false);

    try {
      // Re-validación rápida por seguridad antes de subir
      if (selectedFile.size > maxAvatarSizeBytes) {
        const maxKb = Math.round(maxAvatarSizeBytes / 1024);
        throw new Error(`El archivo no puede ser mayor a ${maxKb}KB`);
      }

      // Subir y actualizar avatar en el servidor (el backend decide si usa Vercel Blob o Base64)
      const formData = new FormData();
      formData.append("file", selectedFile);

      const response = await fetch("/api/users/profile/avatar", {
        method: "POST",
        body: formData,
      });

      const data = await response.json();

      if (!response.ok || !data.success) {
        throw new Error(data.error || "Error al actualizar el avatar");
      }

      // Actualizar avatar en el store
      if (updateUserAvatar && data.data?.avatarUrl) {
        updateUserAvatar(data.data.avatarUrl);
      }

      setSuccess(true);
      setSelectedFile(null);
      setPreviewUrl(null);
      if (fileInputRef.current) {
        fileInputRef.current.value = "";
      }

      // Cerrar modal después de 1 segundo si fue exitoso
      setTimeout(() => {
        onClose();
      }, 1000);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Error al subir el avatar");
    } finally {
      setIsUploading(false);
    }
  };

  const handleRemovePreview = () => {
    setSelectedFile(null);
    setPreviewUrl(null);
    setError(null);
    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  };

  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  if (!user || !mounted) return null;

  const modalContent = (
    <AnimatePresence>
      {isOpen && (
        <div
          className="fixed inset-0 bg-black/60 backdrop-blur-sm z-[9999] p-4 overflow-y-auto"
          style={{ zIndex: 9999 }}
          onClick={onClose}
        >
          <div className="min-h-full flex items-center justify-center py-8">
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 20 }}
              transition={{ duration: 0.2, ease: "easeOut" }}
              className="bg-white rounded-3xl w-full max-w-2xl shadow-2xl border border-slate-200 flex flex-col"
              style={{
                maxHeight: "calc(100vh - 4rem)",
              }}
              onClick={(e) => e.stopPropagation()}
            >
              {/* Header del Modal */}
              <div className="sticky top-0 bg-white/95 backdrop-blur-sm border-b border-slate-200 p-4 flex justify-between items-center rounded-t-3xl flex-shrink-0">
                <div className="flex items-center space-x-3">
                  <div
                    className="w-10 h-10 rounded-lg flex items-center justify-center"
                    style={{ background: "linear-gradient(135deg, #166099, #3698d0)" }}
                  >
                    <User className="w-5 h-5 text-white" />
                  </div>
                  <div>
                    <h2 className="text-xl font-bold text-slate-800">Mi Perfil</h2>
                    <p className="text-slate-600 text-sm">Gestiona tu información personal</p>
                  </div>
                </div>
                <button
                  onClick={onClose}
                  className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 font-semibold rounded-lg transition-colors duration-200 flex items-center space-x-2 text-sm"
                >
                  <X className="w-4 h-4" />
                  <span>Cerrar</span>
                </button>
              </div>

              {/* Contenido del Modal */}
              <div className="flex-1 overflow-y-auto p-6">
                <div className="space-y-6">
                  {/* Información del Usuario */}
                  <div className="space-y-4">
                    <div>
                      <label className="text-sm font-semibold text-slate-700 block mb-2">
                        Nombre Completo
                      </label>
                      <div className="px-4 py-3 bg-slate-50 rounded-lg border border-slate-200 text-slate-800">
                        {user.name || "No disponible"}
                      </div>
                    </div>

                    <div>
                      <label className="text-sm font-semibold text-slate-700 block mb-2">
                        Email
                      </label>
                      <div className="px-4 py-3 bg-slate-50 rounded-lg border border-slate-200 text-slate-800">
                        {user.email}
                      </div>
                    </div>

                    <div>
                      <label className="text-sm font-semibold text-slate-700 block mb-2">
                        Teléfono
                      </label>
                      <div className="px-4 py-3 bg-slate-50 rounded-lg border border-slate-200 text-slate-800">
                        {userPhone}
                      </div>
                    </div>
                  </div>

                  {/* Avatar Section */}
                  <div>
                    <label className="text-sm font-semibold text-slate-700 block mb-3">
                      Foto de Perfil
                    </label>

                    {/* Avatar Actual o Preview */}
                    <div className="flex items-center space-x-6 mb-4">
                      <div className="relative">
                        {previewUrl ? (
                          <div className="relative w-24 h-24 rounded-full overflow-hidden border-4 border-white shadow-lg ring-2 ring-amaxoft-blue/20">
                            <Image src={previewUrl} alt="Preview" fill className="object-cover" />
                          </div>
                        ) : currentAvatarUrl ? (
                          <div className="relative w-24 h-24 rounded-full overflow-hidden border-4 border-white shadow-lg ring-2 ring-amaxoft-blue/20">
                            <Image
                              src={currentAvatarUrl}
                              alt="Avatar"
                              fill
                              className="object-cover"
                            />
                          </div>
                        ) : (
                          <div
                            className="w-24 h-24 rounded-full flex items-center justify-center text-white font-bold text-2xl shadow-lg ring-2 ring-white/30"
                            style={{
                              background:
                                "linear-gradient(135deg, #166099 0%, #3698d0 50%, #cc131c 100%)",
                            }}
                          >
                            {initials}
                          </div>
                        )}
                      </div>

                      <div className="flex-1">
                        <p className="text-sm text-slate-600 mb-2">
                          Sube una nueva imagen para cambiar tu foto de perfil
                        </p>
                        <div className="flex items-center space-x-3">
                          <motion.button
                            whileHover={{ scale: 1.02 }}
                            whileTap={{ scale: 0.98 }}
                            onClick={() => fileInputRef.current?.click()}
                            disabled={isUploading}
                            className="px-4 py-2 text-sm rounded-lg font-semibold text-white bg-amaxoft-blue hover:bg-amaxoft-blue-dark shadow-lg hover:shadow-xl transition-all flex items-center space-x-2 disabled:opacity-50 disabled:cursor-not-allowed"
                          >
                            <Upload className="w-4 h-4" />
                            <span>{selectedFile ? "Cambiar imagen" : "Seleccionar imagen"}</span>
                          </motion.button>
                          {selectedFile && (
                            <motion.button
                              whileHover={{ scale: 1.02 }}
                              whileTap={{ scale: 0.98 }}
                              onClick={handleRemovePreview}
                              disabled={isUploading}
                              className="px-4 py-2 text-sm rounded-lg font-semibold text-slate-700 bg-slate-100 hover:bg-slate-200 transition-all flex items-center space-x-2 disabled:opacity-50 disabled:cursor-not-allowed"
                            >
                              <X className="w-4 h-4" />
                              <span>Cancelar</span>
                            </motion.button>
                          )}
                        </div>
                        <input
                          ref={fileInputRef}
                          type="file"
                          accept="image/jpeg,image/jpg,image/png,image/webp"
                          onChange={handleFileSelect}
                          className="hidden"
                        />
                        <p className="text-xs text-slate-500 mt-2">
                          Formatos permitidos: JPG, PNG, WEBP (máx.{" "}
                          {Math.round(maxAvatarSizeBytes / 1024)}KB)
                        </p>
                      </div>
                    </div>

                    {/* Mensajes de Error o Éxito */}
                    {error && (
                      <div className="p-3 bg-red-100 border border-red-300 rounded-lg text-red-700 text-sm">
                        {error}
                      </div>
                    )}

                    {success && (
                      <div className="p-3 bg-green-100 border border-green-300 rounded-lg text-green-700 text-sm flex items-center space-x-2">
                        <Check className="w-4 h-4" />
                        <span>Avatar actualizado exitosamente</span>
                      </div>
                    )}
                  </div>
                </div>
              </div>

              {/* Footer del Modal */}
              <div className="border-t border-slate-200 p-4 bg-slate-50 flex-shrink-0">
                <div className="flex justify-end space-x-3">
                  <motion.button
                    whileHover={{ scale: 1.02 }}
                    whileTap={{ scale: 0.98 }}
                    onClick={onClose}
                    disabled={isUploading}
                    className="px-6 py-2 text-sm rounded-lg font-semibold text-slate-700 bg-slate-100 hover:bg-slate-200 transition-all disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    Cancelar
                  </motion.button>
                  {selectedFile && (
                    <motion.button
                      whileHover={{ scale: 1.02 }}
                      whileTap={{ scale: 0.98 }}
                      onClick={handleUpload}
                      disabled={isUploading || !selectedFile}
                      className="px-6 py-2 text-sm rounded-lg font-semibold text-white bg-amaxoft-blue hover:bg-amaxoft-blue-dark shadow-lg hover:shadow-xl transition-all flex items-center space-x-2 disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                      {isUploading ? (
                        <>
                          <Loader2 className="w-4 h-4 animate-spin" />
                          <span>Subiendo...</span>
                        </>
                      ) : (
                        <>
                          <Check className="w-4 h-4" />
                          <span>Guardar cambios</span>
                        </>
                      )}
                    </motion.button>
                  )}
                </div>
              </div>
            </motion.div>
          </div>
        </div>
      )}
    </AnimatePresence>
  );

  return createPortal(modalContent, document.body);
}
