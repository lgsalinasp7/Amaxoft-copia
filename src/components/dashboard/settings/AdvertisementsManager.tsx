"use client";

import React, { useState, useEffect, useCallback } from "react";
import { Plus, Edit, Trash2, Search, Loader2, Eye } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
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

interface Advertisement {
  id: string;
  title: string;
  description: string;
  image: string;
  icon?: string;
  color: string;
  bgColor?: string;
  features: string[];
  displayOrder: number;
  isActive: boolean;
}

export default function AdvertisementsManager() {
  const [advertisements, setAdvertisements] = useState<Advertisement[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");
  const [isPreviewOpen, setIsPreviewOpen] = useState(false);
  const [selectedAd, setSelectedAd] = useState<Advertisement | null>(null);
  const [deleteConfirm, setDeleteConfirm] = useState<{ open: boolean; id: string | null }>({
    open: false,
    id: null,
  });

  const loadAdvertisements = useCallback(async () => {
    setIsLoading(true);
    try {
      const response = await fetch("/api/advertisements?includeInactive=true");

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      const contentType = response.headers.get("content-type");
      if (!contentType || !contentType.includes("application/json")) {
        throw new Error("Response is not JSON");
      }

      const data = await response.json();
      if (data.success) {
        setAdvertisements(data.data || []);
      }
    } catch (error) {
      console.error("Error loading advertisements:", error);
      setAdvertisements([]);
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    loadAdvertisements();
  }, [loadAdvertisements]);

  const handleDelete = async (id: string) => {
    try {
      const response = await fetch(`/api/advertisements/${id}`, { method: "DELETE" });
      if (response.ok) {
        await loadAdvertisements();
        setDeleteConfirm({ open: false, id: null });
      }
    } catch (error) {
      console.error("Error deleting advertisement:", error);
    }
  };

  const filteredAds = advertisements.filter((ad) =>
    ad.title.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Gestión de Publicidades</h1>
          <p className="text-gray-600 mt-1">
            Administra las publicidades del hero de la landing page
          </p>
        </div>
        <Button
          onClick={() => alert("Funcionalidad de creación de publicidades próximamente")}
          className="bg-gradient-to-r from-[#166099] to-[#3698d0]"
        >
          <Plus className="w-4 h-4 mr-2" />
          Nueva Publicidad
        </Button>
      </div>

      <Card>
        <CardHeader>
          <div className="flex items-center gap-4">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
              <Input
                placeholder="Buscar publicidades..."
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
          ) : filteredAds.length === 0 ? (
            <div className="text-center py-12">
              <p className="text-gray-500">
                {searchTerm ? "No se encontraron publicidades" : "No hay publicidades creadas"}
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {filteredAds.map((ad) => (
                <Card key={ad.id} className="relative overflow-hidden hover:shadow-lg">
                  {!ad.isActive && (
                    <Badge variant="outline" className="absolute top-4 left-4 bg-gray-100">
                      Inactiva
                    </Badge>
                  )}
                  <div className="relative h-64 bg-gray-100">
                    <img
                      src={ad.image}
                      alt={ad.title}
                      className="w-full h-full object-cover"
                      onError={(e) => {
                        e.currentTarget.style.display = "none";
                      }}
                    />
                  </div>
                  <CardContent className="p-4">
                    <h3 className="text-lg font-bold mb-2">{ad.title}</h3>
                    <p className="text-sm text-gray-600 mb-4 line-clamp-2">{ad.description}</p>
                    <div className="flex gap-2">
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => {
                          setSelectedAd(ad);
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
                        onClick={() => alert("Editar publicidad próximamente")}
                        className="flex-1"
                      >
                        <Edit className="w-4 h-4 mr-1" />
                        Editar
                      </Button>
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => setDeleteConfirm({ open: true, id: ad.id })}
                        className="text-red-600 hover:text-red-700"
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

      {isPreviewOpen && selectedAd && (
        <div className="fixed inset-0 bg-black bg-opacity-50 z-50 flex items-center justify-center p-4">
          <Card className="max-w-2xl w-full max-h-[90vh] overflow-y-auto">
            <CardHeader>
              <div className="flex items-center justify-between">
                <CardTitle>Vista Previa</CardTitle>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => {
                    setIsPreviewOpen(false);
                    setSelectedAd(null);
                  }}
                >
                  ✕
                </Button>
              </div>
            </CardHeader>
            <CardContent>
              <PreviewCard
                type="advertisement"
                data={{
                  title: selectedAd.title,
                  description: selectedAd.description,
                  image: selectedAd.image,
                  color: selectedAd.color,
                  features: selectedAd.features,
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
            <AlertDialogTitle>¿Eliminar publicidad?</AlertDialogTitle>
            <AlertDialogDescription>
              Esta acción marcará la publicidad como inactiva.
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
