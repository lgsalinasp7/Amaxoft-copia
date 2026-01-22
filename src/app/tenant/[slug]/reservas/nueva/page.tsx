"use client";

/**
 * Nueva Reserva
 *
 * Formulario para crear una nueva reserva de mesa o evento
 */

import React, { useState } from "react";
import { useParams, useRouter } from "next/navigation";
import {
  Calendar,
  Clock,
  Users,
  User,
  Phone,
  Mail,
  Building2,
  Music,
  PartyPopper,
  Loader2,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import { cn } from "@/lib/utils";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { createReservaSchema, type CreateReservaInput } from "@/lib/validations/reservas.schemas";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { ProtectedTenantPage } from "@/components/tenant/ProtectedTenantPage";

// Motivos de reserva mock
const motivosMock = [
  { id: "1", nombre: "Cumpleaños" },
  { id: "2", nombre: "Aniversario" },
  { id: "3", nombre: "Cena Empresarial" },
  { id: "4", nombre: "Evento Privado" },
  { id: "5", nombre: "Reunión de Negocios" },
  { id: "6", nombre: "Graduación" },
  { id: "7", nombre: "Otro" },
];

export default function NuevaReservaPage() {
  const params = useParams();
  const router = useRouter();
  const slug = (params?.slug as string) ?? "";

  const [isSubmitting, setIsSubmitting] = useState(false);

  const form = useForm({
    resolver: zodResolver(createReservaSchema),
    defaultValues: {
      tipoReserva: "MESA",
      nombreResponsable: "",
      telefonoResponsable: "",
      emailResponsable: "",
      nitEmpresa: "",
      nombreEmpresa: "",
      fecha: new Date(),
      horaInicio: "19:00",
      duracionMinutos: 120,
      numeroPersonas: 2,
      musicaEnVivo: false,
      dj: false,
      decoracion: "",
      notasCliente: "",
      notasInternas: "",
    },
  });

  const tipoReserva = form.watch("tipoReserva");

  const onSubmit = async (data: Record<string, unknown>) => {
    setIsSubmitting(true);
    try {
      // TODO: Llamar a la API para crear la reserva
      console.log("Creando reserva:", data);

      // Simular delay
      await new Promise((resolve) => setTimeout(resolve, 1000));

      // Redirigir al calendario
      router.push(`/tenant/${slug}/reservas`);
    } catch (error) {
      console.error("Error creando reserva:", error);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <ProtectedTenantPage permission="reservas.crear" pageTitle="Nueva Reserva">
      <div className="space-y-4 max-w-4xl">
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
            {/* Tipo de Reserva */}
            <Card>
              <CardHeader>
                <CardTitle className="text-lg">Tipo de Reserva</CardTitle>
              </CardHeader>
              <CardContent>
                <FormField
                  control={form.control}
                  name="tipoReserva"
                  render={({ field }) => (
                    <FormItem>
                      <FormControl>
                        <div className="grid grid-cols-2 gap-4">
                          <button
                            type="button"
                            onClick={() => field.onChange("MESA")}
                            className={cn(
                              "p-4 rounded-lg border-2 text-left transition-all",
                              field.value === "MESA"
                                ? "border-violet-500 bg-violet-50"
                                : "border-gray-200 hover:border-gray-300"
                            )}
                          >
                            <div className="flex items-center gap-3">
                              <div
                                className={cn(
                                  "p-2 rounded-lg",
                                  field.value === "MESA" ? "bg-violet-100" : "bg-gray-100"
                                )}
                              >
                                <Users
                                  className={cn(
                                    "h-5 w-5",
                                    field.value === "MESA" ? "text-violet-600" : "text-gray-500"
                                  )}
                                />
                              </div>
                              <div>
                                <p className="font-semibold">Mesa</p>
                                <p className="text-sm text-gray-500">Reserva de mesa estándar</p>
                              </div>
                            </div>
                          </button>
                          <button
                            type="button"
                            onClick={() => field.onChange("EVENTO")}
                            className={cn(
                              "p-4 rounded-lg border-2 text-left transition-all",
                              field.value === "EVENTO"
                                ? "border-violet-500 bg-violet-50"
                                : "border-gray-200 hover:border-gray-300"
                            )}
                          >
                            <div className="flex items-center gap-3">
                              <div
                                className={cn(
                                  "p-2 rounded-lg",
                                  field.value === "EVENTO" ? "bg-violet-100" : "bg-gray-100"
                                )}
                              >
                                <PartyPopper
                                  className={cn(
                                    "h-5 w-5",
                                    field.value === "EVENTO" ? "text-violet-600" : "text-gray-500"
                                  )}
                                />
                              </div>
                              <div>
                                <p className="font-semibold">Evento</p>
                                <p className="text-sm text-gray-500">
                                  Evento especial o celebración
                                </p>
                              </div>
                            </div>
                          </button>
                        </div>
                      </FormControl>
                    </FormItem>
                  )}
                />
              </CardContent>
            </Card>

            {/* Información del Responsable */}
            <Card>
              <CardHeader>
                <CardTitle className="text-lg flex items-center gap-2">
                  <User className="h-5 w-5 text-violet-600" />
                  Información del Responsable
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <FormField
                    control={form.control}
                    name="nombreResponsable"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Nombre completo *</FormLabel>
                        <FormControl>
                          <Input placeholder="Juan Pérez" {...field} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  <FormField
                    control={form.control}
                    name="telefonoResponsable"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Teléfono / Celular *</FormLabel>
                        <FormControl>
                          <div className="relative">
                            <Phone className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
                            <Input placeholder="3001234567" className="pl-10" {...field} />
                          </div>
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </div>
                <FormField
                  control={form.control}
                  name="emailResponsable"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Correo electrónico</FormLabel>
                      <FormControl>
                        <div className="relative">
                          <Mail className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
                          <Input
                            type="email"
                            placeholder="juan@ejemplo.com"
                            className="pl-10"
                            {...field}
                            value={field.value || ""}
                          />
                        </div>
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </CardContent>
            </Card>

            {/* Información Empresarial (Opcional) */}
            <Card>
              <CardHeader>
                <CardTitle className="text-lg flex items-center gap-2">
                  <Building2 className="h-5 w-5 text-violet-600" />
                  Información Empresarial (Opcional)
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <FormField
                    control={form.control}
                    name="nitEmpresa"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>NIT</FormLabel>
                        <FormControl>
                          <Input placeholder="900123456-7" {...field} value={field.value || ""} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  <FormField
                    control={form.control}
                    name="nombreEmpresa"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Nombre de la Empresa</FormLabel>
                        <FormControl>
                          <Input
                            placeholder="Empresa ABC S.A.S"
                            {...field}
                            value={field.value || ""}
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </div>
              </CardContent>
            </Card>

            {/* Fecha, Hora y Personas */}
            <Card>
              <CardHeader>
                <CardTitle className="text-lg flex items-center gap-2">
                  <Calendar className="h-5 w-5 text-violet-600" />
                  Fecha y Hora
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <FormField
                    control={form.control}
                    name="fecha"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Fecha *</FormLabel>
                        <FormControl>
                          <Input
                            type="date"
                            {...field}
                            value={
                              field.value instanceof Date
                                ? field.value.toISOString().split("T")[0]
                                : ""
                            }
                            onChange={(e) => field.onChange(new Date(e.target.value))}
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  <FormField
                    control={form.control}
                    name="horaInicio"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Hora de inicio *</FormLabel>
                        <FormControl>
                          <div className="relative">
                            <Clock className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
                            <Input type="time" className="pl-10" {...field} />
                          </div>
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  <FormField
                    control={form.control}
                    name="numeroPersonas"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Número de personas *</FormLabel>
                        <FormControl>
                          <div className="relative">
                            <Users className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
                            <Input
                              type="number"
                              min="1"
                              className="pl-10"
                              {...field}
                              onChange={(e) => field.onChange(parseInt(e.target.value, 10))}
                            />
                          </div>
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </div>

                <FormField
                  control={form.control}
                  name="motivoId"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Motivo de la reserva</FormLabel>
                      <Select onValueChange={field.onChange} value={field.value || undefined}>
                        <FormControl>
                          <SelectTrigger>
                            <SelectValue placeholder="Seleccione un motivo" />
                          </SelectTrigger>
                        </FormControl>
                        <SelectContent>
                          {motivosMock.map((motivo) => (
                            <SelectItem key={motivo.id} value={motivo.id}>
                              {motivo.nombre}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </CardContent>
            </Card>

            {/* Opciones de Evento */}
            {tipoReserva === "EVENTO" && (
              <Card>
                <CardHeader>
                  <CardTitle className="text-lg flex items-center gap-2">
                    <Music className="h-5 w-5 text-violet-600" />
                    Opciones del Evento
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <FormField
                      control={form.control}
                      name="musicaEnVivo"
                      render={({ field }) => (
                        <FormItem className="flex items-center justify-between rounded-lg border p-4">
                          <div className="space-y-0.5">
                            <FormLabel className="text-base">Música en vivo</FormLabel>
                            <p className="text-sm text-gray-500">¿Habrá música en vivo?</p>
                          </div>
                          <FormControl>
                            <Switch checked={field.value} onCheckedChange={field.onChange} />
                          </FormControl>
                        </FormItem>
                      )}
                    />
                    <FormField
                      control={form.control}
                      name="dj"
                      render={({ field }) => (
                        <FormItem className="flex items-center justify-between rounded-lg border p-4">
                          <div className="space-y-0.5">
                            <FormLabel className="text-base">DJ</FormLabel>
                            <p className="text-sm text-gray-500">¿Habrá DJ?</p>
                          </div>
                          <FormControl>
                            <Switch checked={field.value} onCheckedChange={field.onChange} />
                          </FormControl>
                        </FormItem>
                      )}
                    />
                  </div>
                  <FormField
                    control={form.control}
                    name="decoracion"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Decoración</FormLabel>
                        <FormControl>
                          <Textarea
                            placeholder="Describa la decoración requerida..."
                            {...field}
                            value={field.value || ""}
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </CardContent>
              </Card>
            )}

            {/* Notas */}
            <Card>
              <CardHeader>
                <CardTitle className="text-lg">Notas</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <FormField
                  control={form.control}
                  name="notasCliente"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Notas del cliente</FormLabel>
                      <FormControl>
                        <Textarea
                          placeholder="Solicitudes especiales del cliente..."
                          {...field}
                          value={field.value || ""}
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="notasInternas"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Notas internas</FormLabel>
                      <FormControl>
                        <Textarea
                          placeholder="Notas para el equipo interno..."
                          {...field}
                          value={field.value || ""}
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </CardContent>
            </Card>

            {/* Botones */}
            <div className="flex justify-end gap-4 pt-2">
              <Button
                type="button"
                variant="outline"
                onClick={() => router.push(`/tenant/${slug}/reservas`)}
              >
                Cancelar
              </Button>
              <Button
                type="submit"
                disabled={isSubmitting}
                className="bg-violet-600 hover:bg-violet-700"
              >
                {isSubmitting && <Loader2 className="h-4 w-4 mr-2 animate-spin" />}
                Crear Reserva
              </Button>
            </div>
          </form>
        </Form>
      </div>
    </ProtectedTenantPage>
  );
}
