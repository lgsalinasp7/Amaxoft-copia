"use client";

import { useState } from "react";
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
import { Loader2, Mail, UserPlus } from "lucide-react";
import { toast } from "sonner";

const inviteSchema = z.object({
  email: z.string().email("Email inválido").min(1, "El email es requerido"),
  rolTenant: z.string().min(1, "El rol es requerido"),
});

type InviteFormData = z.infer<typeof inviteSchema>;

interface InviteUserModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  tenantId: string;
  tenantName: string;
  currentUserRole: string;
  onSuccess?: () => void;
}

const AVAILABLE_ROLES = [
  { value: "COLABORADOR", label: "Colaborador", description: "Acceso básico" },
  { value: "SUPERVISOR", label: "Supervisor", description: "Puede supervisar equipos" },
  { value: "ADM1", label: "Administrador", description: "Administración general" },
  { value: "ADM2", label: "Administrador Senior", description: "Administración avanzada" },
];

export function InviteUserModal({
  open,
  onOpenChange,
  tenantId,
  tenantName,
  currentUserRole,
  onSuccess,
}: InviteUserModalProps) {
  const [submitting, setSubmitting] = useState(false);

  const form = useForm<InviteFormData>({
    resolver: zodResolver(inviteSchema),
    defaultValues: {
      email: "",
      rolTenant: "COLABORADOR",
    },
  });

  // Filtrar roles disponibles según el rol del usuario actual
  const getAvailableRoles = () => {
    const roleHierarchy = ["COLABORADOR", "SUPERVISOR", "ADM1", "ADM2", "CEO1", "PROPIETARIO"];
    const currentLevel = roleHierarchy.indexOf(currentUserRole);

    return AVAILABLE_ROLES.filter((role) => {
      const roleLevel = roleHierarchy.indexOf(role.value);
      return roleLevel <= currentLevel || currentUserRole === "PROPIETARIO";
    });
  };

  const onSubmit = async (data: InviteFormData) => {
    setSubmitting(true);

    try {
      const response = await fetch("/api/tenant-auth/invitations", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          tenantId,
          email: data.email,
          rolTenant: data.rolTenant,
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
              name="rolTenant"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Rol</FormLabel>
                  <Select
                    onValueChange={field.onChange}
                    defaultValue={field.value}
                    disabled={submitting}
                  >
                    <FormControl>
                      <SelectTrigger>
                        <SelectValue placeholder="Selecciona un rol" />
                      </SelectTrigger>
                    </FormControl>
                    <SelectContent>
                      {getAvailableRoles().map((role) => (
                        <SelectItem key={role.value} value={role.value}>
                          <div>
                            <span className="font-medium">{role.label}</span>
                            <span className="text-xs text-gray-500 ml-2">
                              - {role.description}
                            </span>
                          </div>
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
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
              <Button type="submit" disabled={submitting}>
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
