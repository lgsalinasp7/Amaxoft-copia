"use client";

import React, { useState, useEffect, useCallback } from "react";
import Image from "next/image";
import {
  Plus,
  Edit,
  Trash2,
  Eye,
  Search,
  Loader2,
  CheckCircle,
  ChevronLeft,
  ChevronRight,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { MembershipFormModal } from "./memberships/MembershipFormModal";
import { PreviewCard } from "./shared/PreviewCard";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";

interface Membership {
  id: string;
  name: string;
  price: number | string; // Puede venir como string desde la API
  period: string;
  discount: number;
  features: string[];
  color: string;
  bgGradient: string;
  popular: boolean;
  imageThumbnail?: string;
  modalTitle?: string;
  modalDescription?: string;
  modalDetailedFeatures?: string;
  modalBenefits?: string;
  modalImage?: string;
  isActive: boolean;
}

export default function MembershipsManager() {
  const [memberships, setMemberships] = useState<Membership[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isPreviewOpen, setIsPreviewOpen] = useState(false);
  const [selectedMembership, setSelectedMembership] = useState<Membership | null>(null);
  const [deleteConfirm, setDeleteConfirm] = useState<{ open: boolean; id: string | null }>({
    open: false,
    id: null,
  });
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 6;

  const loadMemberships = useCallback(async () => {
    setIsLoading(true);
    try {
      const response = await fetch("/api/memberships?includeInactive=true");

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      const contentType = response.headers.get("content-type");
      if (!contentType || !contentType.includes("application/json")) {
        throw new Error("Response is not JSON");
      }

      const data = await response.json();

      if (data.success) {
        const membershipsData = data.data || [];
        // Debug: Verificar que las imágenes estén llegando
        if (process.env.NODE_ENV === "development") {
          console.log(
            "Membresías cargadas:",
            membershipsData.map((m: Membership) => ({
              name: m.name,
              imageThumbnail: m.imageThumbnail,
              hasImage: !!m.imageThumbnail,
            }))
          );
        }
        // Ordenar membresías: Básica, PRO, PLUS
        const sortedMemberships = [...membershipsData].sort((a, b) => {
          const order = ["BÁSICA", "BASICA", "BÁSICO", "BASICO", "PRO", "PLUS"];
          const nameA = a.name.toUpperCase();
          const nameB = b.name.toUpperCase();

          const indexA = order.findIndex((o) => nameA.includes(o));
          const indexB = order.findIndex((o) => nameB.includes(o));

          // Si ambas están en el orden definido, ordenar por índice
          if (indexA !== -1 && indexB !== -1) {
            return indexA - indexB;
          }
          // Si solo una está en el orden, ponerla primero
          if (indexA !== -1) return -1;
          if (indexB !== -1) return 1;
          // Si ninguna está en el orden, mantener orden alfabético
          return nameA.localeCompare(nameB);
        });
        setMemberships(sortedMemberships);
      }
    } catch (error) {
      console.error("Error loading memberships:", error);
      setMemberships([]);
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    loadMemberships();
  }, [loadMemberships]);

  const handleCreate = () => {
    setSelectedMembership(null);
    setIsModalOpen(true);
  };

  const handleEdit = (membership: Membership) => {
    setSelectedMembership(membership);
    setIsModalOpen(true);
  };

  const handleDelete = async (id: string) => {
    try {
      const response = await fetch(`/api/memberships/${id}`, {
        method: "DELETE",
      });

      const data = await response.json();

      if (response.ok && data.success) {
        // Importar toast si no está importado
        const { toast } = await import("sonner");
        toast.success("Membresía desactivada", {
          description: "La membresía ha sido marcada como inactiva.",
        });
        await loadMemberships();
        setDeleteConfirm({ open: false, id: null });
      } else {
        const { toast } = await import("sonner");
        toast.error("Error al eliminar", {
          description: data.error || "No se pudo eliminar la membresía",
        });
      }
    } catch (error) {
      console.error("Error deleting membership:", error);
      const { toast } = await import("sonner");
      toast.error("Error al eliminar", {
        description: "Ocurrió un error de conexión",
      });
    }
  };

  const handleSave = async () => {
    await loadMemberships();
    setIsModalOpen(false);
    setSelectedMembership(null);
  };

  const filteredMemberships = memberships.filter((membership) =>
    membership.name.toLowerCase().includes(searchTerm.toLowerCase())
  );

  // Paginación
  const totalPages = Math.ceil(filteredMemberships.length / itemsPerPage);
  const startIndex = (currentPage - 1) * itemsPerPage;
  const endIndex = startIndex + itemsPerPage;
  const paginatedMemberships = filteredMemberships.slice(startIndex, endIndex);

  // Resetear página al cambiar búsqueda
  useEffect(() => {
    setCurrentPage(1);
  }, [searchTerm]);

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold text-gray-900">Gestión de Membresías</h1>
          <p className="text-gray-600 mt-1 text-sm sm:text-base">
            Administra las membresías disponibles en la plataforma
          </p>
        </div>
        <Button
          onClick={handleCreate}
          className="w-full sm:w-auto bg-gradient-to-r from-[#166099] to-[#3698d0]"
        >
          <Plus className="w-4 h-4 mr-2" />
          Nueva Membresía
        </Button>
      </div>

      <Card>
        <CardHeader>
          <div className="flex items-center gap-4">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
              <Input
                placeholder="Buscar membresías..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-10"
              />
            </div>
          </div>
        </CardHeader>
        <CardContent>
          {isLoading ? (
            <div className="flex items-center justify-center py-12">
              <Loader2 className="w-8 h-8 animate-spin text-[#166099]" />
            </div>
          ) : filteredMemberships.length === 0 ? (
            <div className="text-center py-12">
              <p className="text-gray-500">
                {searchTerm ? "No se encontraron membresías" : "No hay membresías creadas"}
              </p>
            </div>
          ) : (
            <>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mt-6">
                {paginatedMemberships.map((membership) => {
                  // Determinar imagen por defecto basada en el nombre de la membresía (igual que landing page)
                  const getDefaultImage = () => {
                    const nameLower = membership.name.toLowerCase();
                    if (nameLower.includes("básico") || nameLower.includes("basico")) {
                      return "/optimized/membBasico_md.webp";
                    }
                    if (nameLower.includes("pro")) {
                      return "/optimized/membPro_md.webp";
                    }
                    if (nameLower.includes("plus")) {
                      return "/optimized/membPlus_md.webp";
                    }
                    return "/optimized/membBasico_md.webp"; // Default
                  };

                  // Usar imagen específica o imagen por defecto (igual que landing page)
                  const displayImage = membership.imageThumbnail || getDefaultImage();

                  // Determinar color de texto basado en el nombre (igual que landing page)
                  const getTextColor = () => {
                    const nameLower = membership.name.toLowerCase();
                    if (nameLower.includes("pro") || membership.popular) {
                      return "text-red-600";
                    }
                    if (nameLower.includes("plus")) {
                      return "text-sky-500";
                    }
                    return "text-amaxoft-blue";
                  };

                  const textColor = getTextColor();

                  return (
                    <div key={membership.id} className="relative group">
                      {/* Borde especial - Igual que landing page */}
                      <div
                        className={`absolute inset-0 border-[3px] ${membership.popular ? "border-red-600" : "border-slate-300"} rounded-2xl z-[1]`}
                      ></div>

                      {/* Badge "Más Popular" - Igual que landing page */}
                      {membership.popular && (
                        <div className="absolute -top-8 left-1/2 transform -translate-x-1/2 z-[2]">
                          <span className="bg-amaxoft-red text-white px-4 py-1.5 rounded-full text-xs font-semibold shadow-lg">
                            Más Popular
                          </span>
                        </div>
                      )}

                      {/* Tarjeta principal - Estructura idéntica a landing page */}
                      <div className="bg-white rounded-2xl shadow-lg hover:shadow-2xl transition-all duration-300 pt-[75px] sm:pt-[90px] md:pt-[100px] lg:pt-[105px] pb-4 px-4 sm:px-6 md:px-8 lg:px-12 flex flex-col min-h-[400px] sm:min-h-[420px] md:min-h-[440px] lg:min-h-[460px] relative z-[1] border-[3px] border-slate-300">
                        {/* Imagen grande posicionada arriba - Igual que landing page */}
                        {displayImage && (
                          <div className="absolute top-[-35px] left-1/2 transform -translate-x-1/2 z-[2]">
                            <div
                              className="border-2 shadow-lg transition-shadow duration-300 relative rounded overflow-hidden"
                              style={{ borderColor: membership.color }}
                            >
                              <div className="relative h-24 w-48 sm:h-28 sm:w-56 overflow-hidden">
                                <Image
                                  src={displayImage}
                                  alt={membership.name}
                                  fill
                                  sizes="(max-width: 640px) 192px, 224px"
                                  className="object-cover"
                                  onError={(e) => {
                                    console.error("Error loading image:", displayImage);
                                    e.currentTarget.style.display = "none";
                                  }}
                                />
                              </div>
                            </div>
                          </div>
                        )}

                        {/* Badge Inactiva si es necesario */}
                        {!membership.isActive && (
                          <div className="absolute top-4 right-4 z-[2]">
                            <Badge variant="outline" className="bg-gray-100">
                              Inactiva
                            </Badge>
                          </div>
                        )}

                        {/* Logo específico de la membresía - Igual que landing page */}
                        <div className="flex items-center justify-center mb-1 -mt-2 sm:-mt-3 md:-mt-4">
                          <div className="rounded-2xl flex items-center justify-center shadow-lg w-10 h-10 sm:w-12 sm:h-12 md:w-14 md:h-14 bg-white/90">
                            {membership.name === "PRO" || membership.name.includes("PRO") ? (
                              <Image
                                src="/optimized/estrella_sm.webp"
                                alt="Icono Pro"
                                width={56}
                                height={56}
                                className="w-10 h-10 sm:w-12 sm:h-12 md:w-14 md:h-14 object-contain"
                                style={{ width: "auto", height: "auto" }}
                              />
                            ) : membership.name === "PLUS" || membership.name.includes("PLUS") ? (
                              <Image
                                src="/optimized/diamondPlus_sm.webp"
                                alt="Icono Plus"
                                width={56}
                                height={56}
                                className="w-10 h-10 sm:w-12 sm:h-12 md:w-14 md:h-14 object-contain"
                                style={{
                                  width: "auto",
                                  height: "auto",
                                  filter:
                                    "brightness(0) saturate(100%) invert(52%) sepia(98%) saturate(3180%) hue-rotate(197deg) brightness(98%) contrast(93%)",
                                }}
                              />
                            ) : (
                              <CheckCircle
                                className="w-6 h-6 sm:w-7 sm:h-7 md:w-8 md:h-8"
                                style={{ color: membership.color }}
                              />
                            )}
                          </div>
                        </div>

                        {/* Título - Igual que landing page */}
                        <h3 className="text-sm sm:text-base md:text-lg lg:text-xl font-bold text-slate-800 text-center mb-1 uppercase tracking-wide break-words">
                          {membership.name}
                        </h3>

                        {/* Precio - Igual que landing page con color según plan */}
                        <div className="text-center mb-3 flex flex-col sm:flex-row items-center justify-center gap-1 sm:gap-2">
                          <span
                            className={`text-xl sm:text-2xl font-bold ${textColor} break-words`}
                          >
                            {new Intl.NumberFormat("es-CO", {
                              style: "currency",
                              currency: "COP",
                              minimumFractionDigits: 0,
                            }).format(
                              typeof membership.price === "string"
                                ? parseFloat(membership.price)
                                : membership.price
                            )}
                          </span>
                          <span className="text-slate-600 text-xs sm:text-sm">
                            {membership.period}
                          </span>
                        </div>

                        {/* Características - Igual que landing page con CheckCircle icons */}
                        <ul className="space-y-1.5 mb-0 flex-grow overflow-hidden">
                          {membership.features.map((feature, index) => (
                            <li
                              key={index}
                              className="flex items-start text-slate-700 text-xs sm:text-sm"
                            >
                              <CheckCircle
                                className={`w-3 h-3 sm:w-4 sm:h-4 ${textColor} mr-2 mt-0.5 flex-shrink-0`}
                              />
                              <span className="break-words hyphens-auto">{feature}</span>
                            </li>
                          ))}
                        </ul>

                        {/* Botones de acción - Responsivos: solo iconos en móvil, texto en desktop */}
                        <div className="mt-auto pt-4 border-t border-slate-200">
                          <div className="flex gap-2">
                            <Button
                              variant="outline"
                              size="sm"
                              onClick={() => {
                                setSelectedMembership(membership);
                                setIsPreviewOpen(true);
                              }}
                              className="flex-1 min-w-0"
                              title="Vista Previa"
                            >
                              <Eye className="w-4 h-4 sm:mr-1 flex-shrink-0" />
                              <span className="hidden sm:inline truncate">Vista Previa</span>
                            </Button>
                            <Button
                              variant="outline"
                              size="sm"
                              onClick={() => handleEdit(membership)}
                              className="flex-1 min-w-0"
                              title="Editar"
                            >
                              <Edit className="w-4 h-4 sm:mr-1 flex-shrink-0" />
                              <span className="hidden sm:inline truncate">Editar</span>
                            </Button>
                            <Button
                              variant="outline"
                              size="sm"
                              onClick={() => setDeleteConfirm({ open: true, id: membership.id })}
                              className="text-red-600 hover:text-red-700 hover:bg-red-50 flex-shrink-0"
                              title="Eliminar"
                            >
                              <Trash2 className="w-4 h-4" />
                            </Button>
                          </div>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>

              {/* Paginación e información */}
              {filteredMemberships.length > 0 && (
                <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-4 mt-6">
                  {/* Controles de paginación - solo si hay más de una página */}
                  {totalPages > 1 && (
                    <div className="flex items-center justify-center gap-2 mb-3">
                      {/* Botón Anterior */}
                      <button
                        onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
                        disabled={currentPage === 1}
                        className="flex items-center gap-1 px-3 py-2 rounded-lg text-sm font-medium transition-colors border border-gray-200 hover:bg-gray-100 disabled:opacity-50 disabled:cursor-not-allowed"
                      >
                        <ChevronLeft className="w-4 h-4" />
                        Anterior
                      </button>

                      {/* Números de página */}
                      <div className="flex gap-1">
                        {Array.from({ length: totalPages }, (_, i) => i + 1).map((page) => (
                          <button
                            key={page}
                            onClick={() => setCurrentPage(page)}
                            className={`w-9 h-9 rounded-lg text-sm font-medium transition-colors ${
                              currentPage === page
                                ? "bg-[#166099] text-white shadow-md"
                                : "bg-gray-100 text-gray-600 hover:bg-gray-200"
                            }`}
                          >
                            {page}
                          </button>
                        ))}
                      </div>

                      {/* Botón Siguiente */}
                      <button
                        onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
                        disabled={currentPage === totalPages}
                        className="flex items-center gap-1 px-3 py-2 rounded-lg text-sm font-medium transition-colors border border-gray-200 hover:bg-gray-100 disabled:opacity-50 disabled:cursor-not-allowed"
                      >
                        Siguiente
                        <ChevronRight className="w-4 h-4" />
                      </button>
                    </div>
                  )}

                  {/* Información de página - siempre visible */}
                  <div className="text-center">
                    <span className="text-xs text-gray-500">
                      {totalPages > 1 ? (
                        <>
                          Página {currentPage} de {totalPages} - Mostrando {startIndex + 1} a{" "}
                          {Math.min(endIndex, filteredMemberships.length)} de{" "}
                          {filteredMemberships.length} membresías
                        </>
                      ) : (
                        <>
                          Mostrando {filteredMemberships.length} membresía
                          {filteredMemberships.length !== 1 ? "s" : ""}
                        </>
                      )}
                    </span>
                  </div>
                </div>
              )}
            </>
          )}
        </CardContent>
      </Card>

      <MembershipFormModal
        isOpen={isModalOpen}
        onClose={() => {
          setIsModalOpen(false);
          setSelectedMembership(null);
        }}
        onSave={handleSave}
        membership={selectedMembership}
      />

      {isPreviewOpen && selectedMembership && (
        <div className="fixed inset-0 bg-black bg-opacity-50 z-50 flex items-center justify-center p-4">
          <Card className="max-w-md w-full max-h-[90vh] overflow-y-auto">
            <CardHeader>
              <div className="flex items-center justify-between">
                <CardTitle>Vista Previa</CardTitle>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => {
                    setIsPreviewOpen(false);
                    setSelectedMembership(null);
                  }}
                >
                  ✕
                </Button>
              </div>
            </CardHeader>
            <CardContent>
              <PreviewCard
                type="membership"
                data={{
                  name: selectedMembership.name,
                  price: Number(selectedMembership.price),
                  period: selectedMembership.period,
                  description: selectedMembership.modalDescription,
                  features: selectedMembership.features,
                  // Usar imageThumbnail o imagen por defecto según nombre (igual que landing page)
                  image:
                    selectedMembership.imageThumbnail ||
                    (() => {
                      const nameLower = selectedMembership.name.toLowerCase();
                      if (nameLower.includes("básico") || nameLower.includes("basico")) {
                        return "/optimized/membBasico_md.webp";
                      }
                      if (nameLower.includes("pro")) {
                        return "/optimized/membPro_md.webp";
                      }
                      if (nameLower.includes("plus")) {
                        return "/optimized/membPlus_md.webp";
                      }
                      return "/optimized/membBasico_md.webp";
                    })(),
                  color: selectedMembership.color,
                  bgGradient: selectedMembership.bgGradient,
                  popular: selectedMembership.popular,
                  discount: selectedMembership.discount,
                }}
              />
            </CardContent>
          </Card>
        </div>
      )}

      <AlertDialog
        open={deleteConfirm.open}
        onOpenChange={(open) => setDeleteConfirm({ open, id: null })}
      >
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>¿Eliminar membresía?</AlertDialogTitle>
            <AlertDialogDescription>
              Esta acción marcará la membresía como inactiva. Los usuarios existentes no se verán
              afectados.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancelar</AlertDialogCancel>
            <AlertDialogAction
              onClick={() => deleteConfirm.id && handleDelete(deleteConfirm.id)}
              className="bg-red-600 hover:bg-red-700"
            >
              Eliminar
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
