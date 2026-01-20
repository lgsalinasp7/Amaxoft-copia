"use client";

import { useState, useEffect } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Form,
  FormControl,
  FormDescription,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Loader2, Mail, UserPlus, AlertCircle } from "lucide-react";
import { toast } from "sonner";

const inviteSchema = z.object({
  email: z.string().email("Email inválido").min(1, "El email es requerido"),
  appRoleId: z.string().min(1, "El rol es requerido"),
});

type InviteFormData = z.infer<typeof inviteSchema>;

interface DynamicRole {
  id: string;
  name: string;
  displayName: string;
  description: string | null;
  level: number;
  isDefault: boolean;
}

interface InviteUserModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  tenantId: string;
  tenantName: string;
  appType?: string; // Tipo de app del tenant
  currentUserRole: string;
  currentUserRoleLevel?: number; // Nivel del rol actual del usuario
  onSuccess?: () => void;
}

// Roles legacy como fallback
const LEGACY_ROLES = [
  { id: "legacy-colaborador", name: "COLABORADOR", displayName: "Colaborador", description: "Acceso básico", level: 10, isDefault: true },
  { id: "legacy-supervisor", name: "SUPERVISOR", displayName: "Supervisor", description: "Puede supervisar equipos", level: 50, isDefault: false },
  { id: "legacy-admin", name: "ADMIN", displayName: "Administrador", description: "Administración general", level: 90, isDefault: false },
];

export function InviteUserModal({
  open,
  onOpenChange,
  tenantId,
  tenantName,
  appType,
  currentUserRole,
  currentUserRoleLevel = 100, // Por defecto, propietario tiene máximo nivel
  onSuccess,
}: InviteUserModalProps) {
  const [submitting, setSubmitting] = useState(false);
  const [loadingRoles, setLoadingRoles] = useState(false);
  const [dynamicRoles, setDynamicRoles] = useState<DynamicRole[]>([]);
  const [defaultRoleId, setDefaultRoleId] = useState<string>("");

  const form = useForm<InviteFormData>({
    resolver: zodResolver(inviteSchema),
    defaultValues: {
      email: "",
      appRoleId: "",
    },
  });

  // Cargar roles dinámicos cuando se abre el modal
  useEffect(() => {
    if (open && appType) {
      fetchDynamicRoles();
    }
  }, [open, appType]);

  // Establecer rol por defecto cuando se cargan los roles
  useEffect(() => {
    if (defaultRoleId && !form.getValues("appRoleId")) {
      form.setValue("appRoleId", defaultRoleId);
    }
  }, [defaultRoleId, form]);

  const fetchDynamicRoles = async () => {
    if (!appType) return;

    setLoadingRoles(true);
    try {
      const response = await fetch(`/api/admin/roles/by-app-type/${appType}`);
      const data = await response.json();

      if (data.success && data.data.roles.length > 0) {
        setDynamicRoles(data.data.roles);
        setDefaultRoleId(data.data.defaultRoleId || data.data.roles[0]?.id || "");
      } else {
        // Fallback a roles legacy si no hay roles configurados
        setDynamicRoles(LEGACY_ROLES);
        const defaultLegacy = LEGACY_ROLES.find(r => r.isDefault);
        setDefaultRoleId(defaultLegacy?.id || LEGACY_ROLES[0]?.id || "");
      }
    } catch (error) {
      console.error("Error fetching dynamic roles:", error);
      // Usar roles legacy como fallback
      setDynamicRoles(LEGACY_ROLES);
      const defaultLegacy = LEGACY_ROLES.find(r => r.isDefault);
      setDefaultRoleId(defaultLegacy?.id || LEGACY_ROLES[0]?.id || "");
    } finally {
      setLoadingRoles(false);
    }
  };

  // Filtrar roles disponibles según el nivel del usuario actual
  const getAvailableRoles = () => {
    // Determinar el nivel del usuario actual basado en su rol
    const userLevel = currentUserRoleLevel || getLevelForLegacyRole(currentUserRole);

    // Solo mostrar roles con nivel menor o igual al del usuario actual
    // Excepto si es PROPIETARIO, que puede asignar cualquier rol
    if (currentUserRole === "PROPIETARIO" || userLevel >= 100) {
      return dynamicRoles;
    }

    return dynamicRoles.filter((role) => role.level <= userLevel);
  };

  const getLevelForLegacyRole = (roleName: string): number => {
    const levels: Record<string, number> = {
      "PROPIETARIO": 100,
      "CEO1": 95,
      "ADM2": 90,
      "ADM1": 80,
      "ADMIN": 90,
      "GERENTE": 70,
      "SUPERVISOR": 50,
      "COLABORADOR": 10,
      "VISUALIZADOR": 1,
    };
    return levels[roleName.toUpperCase()] || 10;
  };

  const onSubmit = async (data: InviteFormData) => {
    setSubmitting(true);

    try {
      // Encontrar el rol seleccionado
      const selectedRole = dynamicRoles.find((r) => r.id === data.appRoleId);
      const isLegacyRole = data.appRoleId.startsWith("legacy-");

      const response = await fetch("/api/tenant-auth/invitations", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          tenantId,
          email: data.email,
          // Enviar ambos para compatibilidad
          rolTenant: selectedRole?.name || "COLABORADOR",
          appRoleId: isLegacyRole ? null : data.appRoleId,
        }),
      });

      const result = await response.json();

      if (result.success) {
        toast.success("Invitación enviada", {
          description: `Se ha enviado una invitación a ${data.email}`,
        });
        form.reset();
        onOpenChange(false);
        onSuccess?.();
      } else {
        toast.error("Error al enviar invitación", {
          description: result.error,
        });
      }
    } catch (err) {
      toast.error("Error de conexión");
    } finally {
      setSubmitting(false);
    }
  };

  const availableRoles = getAvailableRoles();

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <UserPlus className="h-5 w-5 text-blue-600" />
            Invitar usuario
          </DialogTitle>
          <DialogDescription>
            Envía una invitación para unirse a <span className="font-medium">{tenantName}</span>
          </DialogDescription>
        </DialogHeader>

        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
            <FormField
              control={form.control}
              name="email"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Correo electrónico</FormLabel>
                  <FormControl>
                    <div className="relative">
                      <Mail className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
                      <Input
                        {...field}
                        type="email"
                        placeholder="usuario@email.com"
                        className="pl-9"
                        disabled={submitting}
                      />
                    </div>
                  </FormControl>
                  <FormDescription>
                    Se enviará un enlace de invitación a este correo
                  </FormDescription>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="appRoleId"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Rol</FormLabel>
                  {loadingRoles ? (
                    <div className="flex items-center gap-2 p-2 text-sm text-gray-500">
                      <Loader2 className="h-4 w-4 animate-spin" />
                      Cargando roles...
                    </div>
                  ) : availableRoles.length === 0 ? (
                    <div className="flex items-center gap-2 p-2 text-sm text-yellow-600 bg-yellow-50 rounded-md">
                      <AlertCircle className="h-4 w-4" />
                      No hay roles disponibles
                    </div>
                  ) : (
                    <Select
                      onValueChange={field.onChange}
                      value={field.value}
                      disabled={submitting || loadingRoles}
                    >
                      <FormControl>
                        <SelectTrigger>
                          <SelectValue placeholder="Selecciona un rol" />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        {availableRoles.map((role) => (
                          <SelectItem key={role.id} value={role.id}>
                            <div className="flex flex-col">
                              <span className="font-medium">{role.displayName}</span>
                              {role.description && (
                                <span className="text-xs text-gray-500">{role.description}</span>
                              )}
                            </div>
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  )}
                  <FormDescription>
                    El usuario podrá acceder según los permisos de este rol
                  </FormDescription>
                  <FormMessage />
                </FormItem>
              )}
            />

            <DialogFooter className="gap-2">
              <Button
                type="button"
                variant="outline"
                onClick={() => onOpenChange(false)}
                disabled={submitting}
              >
                Cancelar
              </Button>
              <Button type="submit" disabled={submitting || loadingRoles || availableRoles.length === 0}>
                {submitting ? (
                  <>
                    <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                    Enviando...
                  </>
                ) : (
                  <>
                    <UserPlus className="h-4 w-4 mr-2" />
                    Enviar invitación
                  </>
                )}
              </Button>
            </DialogFooter>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
}
