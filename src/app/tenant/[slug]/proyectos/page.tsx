"use client";

/**
 * Página de Lista de Proyectos del Tenant
 * Usa modal para crear/editar proyectos (patrón del proyecto)
 * Usa AlertDialog para confirmación de eliminación (patrón del proyecto)
 */

import { useParams, useRouter } from "next/navigation";
import { useState, useEffect, useCallback } from "react";
import { ProyectoList, ProyectoFormModal, DeleteConfirmDialog } from "@/components/proyectos";
import { toast } from "sonner";

interface Proyecto {
  id: string;
  codigo: string;
  nombre: string;
  descripcion?: string;
  metodoGestion: "SENCILLO" | "SCRUM";
  estado?: string;
  prioridad?: string;
  porcentajeAvance?: number;
  fechaInicio?: string;
  fechaFinEstimada?: string;
  clienteNombre?: string;
  clienteEmail?: string;
  clienteTelefono?: string;
  objetivoProyecto?: string;
  visionProducto?: string;
  sprintsTotal?: number;
  sprintActual?: number;
}

export default function ProyectosPage() {
  const params = useParams();
  const router = useRouter();
  const slug = params?.slug as string;

  const [proyectos, setProyectos] = useState<Proyecto[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedProyecto, setSelectedProyecto] = useState<Proyecto | null>(null);

  // Estado para el diálogo de confirmación de eliminación
  const [deleteConfirm, setDeleteConfirm] = useState<{
    open: boolean;
    id: string | null;
    nombre: string | null;
  }>({ open: false, id: null, nombre: null });
  const [isDeleting, setIsDeleting] = useState(false);

  const fetchProyectos = useCallback(async () => {
    if (!slug) return;
    setIsLoading(true);
    try {
      const response = await fetch(`/api/tenant/${slug}/proyectos`);
      const data = await response.json();
      if (data.success) {
        setProyectos(data.data);
      }
    } catch (error) {
      console.error("Error fetching proyectos:", error);
      toast.error("Error al cargar proyectos");
    } finally {
      setIsLoading(false);
    }
  }, [slug]);

  useEffect(() => {
    fetchProyectos();
  }, [fetchProyectos]);

  const handleSelect = (id: string) => {
    router.push(`/tenant/${slug}/proyectos/${id}`);
  };

  const handleEdit = (id: string) => {
    const proyecto = proyectos.find((p) => p.id === id);
    if (proyecto) {
      setSelectedProyecto(proyecto);
      setIsModalOpen(true);
    }
  };

  // Abre el dialog de confirmación
  const handleDeleteRequest = (id: string) => {
    const proyecto = proyectos.find((p) => p.id === id);
    setDeleteConfirm({
      open: true,
      id,
      nombre: proyecto?.nombre || null,
    });
  };

  // Ejecuta la eliminación después de confirmar
  const handleDeleteConfirm = async () => {
    if (!deleteConfirm.id) return;

    setIsDeleting(true);
    try {
      const response = await fetch(`/api/tenant/${slug}/proyectos/${deleteConfirm.id}`, {
        method: "DELETE",
      });
      if (response.ok) {
        toast.success("Proyecto eliminado", {
          description: "El proyecto se eliminó correctamente.",
        });
        fetchProyectos();
        setDeleteConfirm({ open: false, id: null, nombre: null });
      } else {
        const data = await response.json();
        toast.error("Error al eliminar", {
          description: data.error || "No se pudo eliminar el proyecto",
        });
      }
    } catch (error) {
      console.error("Error deleting proyecto:", error);
      toast.error("Error al eliminar el proyecto", {
        description: "Ocurrió un error inesperado. Intenta nuevamente.",
      });
    } finally {
      setIsDeleting(false);
    }
  };

  const handleCreateNew = () => {
    setSelectedProyecto(null);
    setIsModalOpen(true);
  };

  const handleModalClose = () => {
    setIsModalOpen(false);
    setSelectedProyecto(null);
  };

  const handleModalSave = (proyecto: Proyecto) => {
    fetchProyectos(); // Refrescar lista
    // Opcional: navegar al proyecto recién creado
    if (!selectedProyecto) {
      router.push(`/tenant/${slug}/proyectos/${proyecto.id}`);
    }
  };

  return (
    <>
      <ProyectoList
        proyectos={proyectos}
        onSelect={handleSelect}
        onEdit={handleEdit}
        onDelete={handleDeleteRequest}
        onCreateNew={handleCreateNew}
        isLoading={isLoading}
      />

      {/* Modal de Crear/Editar Proyecto */}
      <ProyectoFormModal
        isOpen={isModalOpen}
        onClose={handleModalClose}
        onSave={handleModalSave}
        proyecto={selectedProyecto}
        tenantSlug={slug}
      />

      {/* Dialog de Confirmación de Eliminación */}
      <DeleteConfirmDialog
        open={deleteConfirm.open}
        onOpenChange={(open) => setDeleteConfirm({ open, id: null, nombre: null })}
        onConfirm={handleDeleteConfirm}
        isLoading={isDeleting}
        itemName={deleteConfirm.nombre || undefined}
      />
    </>
  );
}
