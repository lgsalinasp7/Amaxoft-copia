"use client";

import React, { useState, useEffect, useCallback } from "react";
import { Plus, Edit, Trash2, Eye, Search, Loader2 } from "lucide-react";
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
        setMemberships(data.data || []);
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

      if (response.ok) {
        await loadMemberships();
        setDeleteConfirm({ open: false, id: null });
      }
    } catch (error) {
      console.error("Error deleting membership:", error);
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

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Gestión de Membresías</h1>
          <p className="text-gray-600 mt-1">
            Administra las membresías disponibles en la plataforma
          </p>
        </div>
        <Button onClick={handleCreate} className="bg-gradient-to-r from-[#166099] to-[#3698d0]">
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
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {filteredMemberships.map((membership) => (
                <Card
                  key={membership.id}
                  className="relative overflow-hidden hover:shadow-lg transition-shadow"
                  style={{ borderColor: membership.color }}
                >
                  {membership.popular && (
                    <div className="absolute top-4 right-4 z-10">
                      <Badge className="bg-red-500 text-white">Popular</Badge>
                    </div>
                  )}
                  {!membership.isActive && (
                    <div className="absolute top-4 left-4 z-10">
                      <Badge variant="outline" className="bg-gray-100">
                        Inactiva
                      </Badge>
                    </div>
                  )}
                  <div className={`bg-gradient-to-br ${membership.bgGradient} p-6 text-white`}>
                    <h3 className="text-xl font-bold mb-2">{membership.name}</h3>
                    <div className="text-2xl font-bold">
                      {new Intl.NumberFormat("es-CO", {
                        style: "currency",
                        currency: "COP",
                        minimumFractionDigits: 0,
                      }).format(
                        typeof membership.price === "string"
                          ? parseFloat(membership.price)
                          : membership.price
                      )}
                    </div>
                    <div className="text-sm opacity-90">{membership.period}</div>
                  </div>
                  <CardContent className="p-4">
                    <div className="space-y-2 mb-4">
                      {membership.features.slice(0, 3).map((feature, index) => (
                        <p key={index} className="text-sm text-gray-600 line-clamp-1">
                          • {feature}
                        </p>
                      ))}
                      {membership.features.length > 3 && (
                        <p className="text-xs text-gray-500">
                          +{membership.features.length - 3} más
                        </p>
                      )}
                    </div>
                    <div className="flex gap-2">
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => {
                          setSelectedMembership(membership);
                          setIsPreviewOpen(true);
                        }}
                        className="flex-1"
                      >
                        <Eye className="w-4 h-4 mr-1" />
                        Vista Previa
                      </Button>
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => handleEdit(membership)}
                        className="flex-1"
                      >
                        <Edit className="w-4 h-4 mr-1" />
                        Editar
                      </Button>
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => setDeleteConfirm({ open: true, id: membership.id })}
                        className="text-red-600 hover:text-red-700 hover:bg-red-50"
                      >
                        <Trash2 className="w-4 h-4" />
                      </Button>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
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
                  image: selectedMembership.imageThumbnail,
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
