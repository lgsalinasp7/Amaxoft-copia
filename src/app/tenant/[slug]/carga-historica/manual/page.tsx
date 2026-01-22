"use client";

/**
 * Carga Manual de Reserva Histórica
 *
 * Formulario para registrar una reserva histórica individual
 */

import React, { useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { Calendar, Clock, Users, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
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
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import {
  createReservaHistoricaSchema,
  type CreateReservaHistoricaInput,
} from "@/lib/validations/reservas.schemas";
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

export default function CargaManualPage() {
  const params = useParams();
  const router = useRouter();
  const slug = (params?.slug as string) ?? "";

  const [isSubmitting, setIsSubmitting] = useState(false);

  const form = useForm({
    resolver: zodResolver(createReservaHistoricaSchema),
    defaultValues: {
      tipoReserva: "MESA" as const,
      nombreResponsable: "",
      telefonoResponsable: "",
      emailResponsable: "",
      fecha: new Date(),
      hora: "19:00",
      numeroPersonas: 2,
      estadoFinal: "EJECUTADO" as const,
      musicaEnVivo: false,
      dj: false,
      decoracion: "",
      comentarios: "",
    },
  });

  const onSubmit = async (data: Record<string, unknown>) => {
    setIsSubmitting(true);
    try {
      // TODO: Llamar a la API para registrar la reserva histórica
      console.log("Registrando reserva histórica:", data);

      // Simular delay
      await new Promise((resolve) => setTimeout(resolve, 1000));

      // Redirigir
      router.push(`/tenant/${slug}/carga-historica`);
    } catch (error) {
      console.error("Error registrando reserva histórica:", error);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <ProtectedTenantPage permission="configuracion.editar" pageTitle="Carga Manual">
      <div className="space-y-4 max-w-3xl">
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
            {/* Tipo de Reserva */}
            <Card>
              <CardHeader>
                <CardTitle className="text-lg">Tipo y Estado</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <FormField
                    control={form.control}
                    name="tipoReserva"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Tipo de Reserva *</FormLabel>
                        <Select onValueChange={field.onChange} value={field.value}>
                          <FormControl>
                            <SelectTrigger>
                              <SelectValue />
                            </SelectTrigger>
                          </FormControl>
                          <SelectContent>
                            <SelectItem value="MESA">Mesa</SelectItem>
                            <SelectItem value="EVENTO">Evento</SelectItem>
                          </SelectContent>
                        </Select>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  <FormField
                    control={form.control}
                    name="estadoFinal"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Estado Final *</FormLabel>
                        <Select onValueChange={field.onChange} value={field.value}>
                          <FormControl>
                            <SelectTrigger>
                              <SelectValue />
                            </SelectTrigger>
                          </FormControl>
                          <SelectContent>
                            <SelectItem value="EJECUTADO">Ejecutado</SelectItem>
                            <SelectItem value="CANCELADO">Cancelado</SelectItem>
                          </SelectContent>
                        </Select>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </div>
              </CardContent>
            </Card>

            {/* Información del Responsable */}
            <Card>
              <CardHeader>
                <CardTitle className="text-lg">Información del Responsable</CardTitle>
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
                          <Input placeholder="3001234567" {...field} />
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
                        <Input
                          type="email"
                          placeholder="juan@ejemplo.com"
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

            {/* Fecha, Hora y Personas */}
            <Card>
              <CardHeader>
                <CardTitle className="text-lg flex items-center gap-2">
                  <Calendar className="h-5 w-5 text-blue-600" />
                  Detalles de la Reserva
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
                    name="hora"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Hora *</FormLabel>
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

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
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
                  <FormField
                    control={form.control}
                    name="motivoTexto"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Motivo (texto libre)</FormLabel>
                        <FormControl>
                          <Input
                            placeholder="Si el motivo no está en la lista..."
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

            {/* Opciones adicionales */}
            <Card>
              <CardHeader>
                <CardTitle className="text-lg">Opciones Adicionales</CardTitle>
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
                        <Input
                          placeholder="Descripción de la decoración"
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
                  name="comentarios"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Comentarios / Notas</FormLabel>
                      <FormControl>
                        <Textarea
                          placeholder="Información adicional sobre la reserva..."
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
                onClick={() => router.push(`/tenant/${slug}/carga-historica`)}
              >
                Cancelar
              </Button>
              <Button
                type="submit"
                disabled={isSubmitting}
                className="bg-blue-600 hover:bg-blue-700"
              >
                {isSubmitting && <Loader2 className="h-4 w-4 mr-2 animate-spin" />}
                Registrar Reserva Histórica
              </Button>
            </div>
          </form>
        </Form>
      </div>
    </ProtectedTenantPage>
  );
}
