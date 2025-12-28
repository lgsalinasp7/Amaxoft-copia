"use client";

import React, { useState, useEffect, useCallback } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Copy, Check, Mail, Clock, AlertCircle, RefreshCw, Key } from "lucide-react";
import { toast } from "sonner";

interface ActivePINCardProps {
  quotationId: string;
  onRefresh?: () => void;
}

interface PINData {
  pin: string;
  expiresAt: string;
  expiresInMinutes: number;
  attemptsRemaining: number;
  attempts: number;
  maxAttempts: number;
  createdAt: string;
}

export default function ActivePINCard({ quotationId, onRefresh }: ActivePINCardProps) {
  const [pinData, setPinData] = useState<PINData | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [copied, setCopied] = useState(false);
  const [isSending, setIsSending] = useState(false);
  const [isGenerating, setIsGenerating] = useState(false);
  const [timeRemaining, setTimeRemaining] = useState<number | null>(null);

  const loadActivePIN = useCallback(async () => {
    setIsLoading(true);
    try {
      const response = await fetch(`/api/quotations/${quotationId}/pin/get`);

      // 404 es esperado cuando no hay PIN activo, no es un error
      if (response.status === 404) {
        setPinData(null);
        setIsLoading(false);
        return;
      }

      if (!response.ok) {
        // Otros errores (403, 500, etc.)
        setPinData(null);
        setIsLoading(false);
        return;
      }

      const result = await response.json();

      if (result.success && result.data) {
        setPinData(result.data);
        setTimeRemaining(result.data.expiresInMinutes);
      } else {
        setPinData(null);
      }
    } catch (error) {
      // Solo loggear errores de red reales, no 404 que son esperados
      console.error("Error loading active PIN:", error);
      setPinData(null);
    } finally {
      setIsLoading(false);
    }
  }, [quotationId]);

  useEffect(() => {
    if (quotationId) {
      loadActivePIN();
    }
  }, [quotationId, loadActivePIN]);

  // Actualizar contador de tiempo cada minuto
  useEffect(() => {
    if (pinData && timeRemaining !== null && timeRemaining > 0) {
      const interval = setInterval(() => {
        setTimeRemaining((prev) => {
          if (prev === null || prev <= 0) {
            clearInterval(interval);
            return 0;
          }
          return prev - 1;
        });
      }, 60000); // Actualizar cada minuto

      return () => clearInterval(interval);
    }
  }, [pinData, timeRemaining]);

  const handleCopyPIN = () => {
    if (pinData) {
      navigator.clipboard.writeText(pinData?.pin || "");
      setCopied(true);
      toast.success("PIN copiado al portapapeles");
      setTimeout(() => setCopied(false), 2000);
    }
  };

  const handleResendPIN = async () => {
    setIsSending(true);
    try {
      const response = await fetch(`/api/quotations/${quotationId}/pin/send`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
      });

      const result = await response.json();

      if (result.success) {
        toast.success("PIN reenviado exitosamente", {
          description: "El cliente recibirá el PIN en su correo.",
        });
        onRefresh?.();
      } else {
        toast.error("Error al reenviar PIN", {
          description: result.error || "No se pudo enviar el PIN",
        });
      }
    } catch (error: any) {
      toast.error("Error al reenviar PIN", {
        description: error.message || "Ocurrió un error inesperado",
      });
    } finally {
      setIsSending(false);
    }
  };

  const handleGeneratePIN = async () => {
    setIsGenerating(true);
    try {
      const response = await fetch(`/api/quotations/${quotationId}/pin/generate`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
      });

      const result = await response.json();

      if (result.success) {
        toast.success("PIN generado exitosamente", {
          description: result.message || "El PIN ha sido generado y enviado al cliente.",
        });
        // Recargar el PIN
        await loadActivePIN();
        onRefresh?.();
      } else {
        toast.error("Error al generar PIN", {
          description: result.error || "No se pudo generar el PIN",
        });
      }
    } catch (error: any) {
      toast.error("Error al generar PIN", {
        description: error.message || "Ocurrió un error inesperado",
      });
    } finally {
      setIsGenerating(false);
    }
  };

  if (isLoading) {
    return (
      <Card>
        <CardContent className="p-6">
          <div className="animate-pulse space-y-4">
            <div className="h-4 bg-gray-200 rounded w-1/2" />
            <div className="h-8 bg-gray-200 rounded w-full" />
            <div className="h-4 bg-gray-200 rounded w-1/3" />
          </div>
        </CardContent>
      </Card>
    );
  }

  // Si no hay PIN activo, mostrar botón para generarlo
  if (!pinData && !isLoading) {
    return (
      <Card className="border-2 border-blue-200 bg-gradient-to-br from-blue-50 to-indigo-50">
        <CardHeader className="pb-3">
          <CardTitle className="text-lg font-semibold text-gray-900">PIN de Autorización</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="bg-white rounded-lg p-6 border-2 border-blue-300 shadow-sm text-center">
            <Key className="w-12 h-12 text-blue-500 mx-auto mb-4" />
            <p className="text-sm text-gray-600 mb-2 font-medium">
              No hay PIN activo para esta cotización
            </p>
            <p className="text-xs text-gray-500 mb-6">
              El PIN se genera automáticamente cuando se valida el perfil del cliente. Si no aparece
              aquí, puedes generarlo manualmente haciendo clic en el botón de abajo.
            </p>
            <Button
              onClick={handleGeneratePIN}
              disabled={isGenerating}
              className="bg-blue-600 hover:bg-blue-700"
            >
              {isGenerating ? (
                <>
                  <RefreshCw className="w-4 h-4 mr-2 animate-spin" />
                  Generando...
                </>
              ) : (
                <>
                  <Key className="w-4 h-4 mr-2" />
                  Generar PIN
                </>
              )}
            </Button>
          </div>
        </CardContent>
      </Card>
    );
  }

  const isExpiringSoon = timeRemaining !== null && timeRemaining <= 5 && timeRemaining > 0;
  const isExpired = timeRemaining !== null && timeRemaining <= 0;

  return (
    <Card className="border-2 border-blue-200 bg-gradient-to-br from-blue-50 to-indigo-50">
      <CardHeader className="pb-3">
        <div className="flex items-center justify-between">
          <CardTitle className="text-lg font-semibold text-gray-900">
            PIN de Autorización Activo
          </CardTitle>
          {isExpiringSoon && !isExpired && (
            <Badge variant="destructive" className="animate-pulse">
              <Clock className="w-3 h-3 mr-1" />
              Expirando pronto
            </Badge>
          )}
          {isExpired && (
            <Badge variant="destructive">
              <AlertCircle className="w-3 h-3 mr-1" />
              Expirado
            </Badge>
          )}
        </div>
      </CardHeader>
      <CardContent className="space-y-4">
        {/* PIN Display */}
        <div className="bg-white rounded-lg p-6 border-2 border-blue-300 shadow-sm">
          <p className="text-sm text-gray-600 mb-3 text-center">PIN Generado</p>
          <div className="text-center">
            <div className="text-5xl font-bold text-blue-600 tracking-wider font-mono mb-2">
              {pinData?.pin}
            </div>
            <Button
              variant="ghost"
              size="sm"
              onClick={handleCopyPIN}
              className="mt-2 text-blue-600 hover:text-blue-700"
            >
              {copied ? (
                <>
                  <Check className="w-4 h-4 mr-2" />
                  Copiado
                </>
              ) : (
                <>
                  <Copy className="w-4 h-4 mr-2" />
                  Copiar PIN
                </>
              )}
            </Button>
          </div>
        </div>

        {/* Información del PIN */}
        <div className="space-y-2 text-sm">
          <div className="flex items-center justify-between">
            <span className="text-gray-600">Tiempo restante:</span>
            <span className={`font-semibold ${isExpiringSoon ? "text-red-600" : "text-gray-900"}`}>
              {timeRemaining !== null && timeRemaining > 0
                ? `${timeRemaining} ${timeRemaining === 1 ? "minuto" : "minutos"}`
                : "Expirado"}
            </span>
          </div>
          <div className="flex items-center justify-between">
            <span className="text-gray-600">Intentos restantes:</span>
            <span className="font-semibold text-gray-900">
              {pinData?.attemptsRemaining} de {pinData?.maxAttempts}
            </span>
          </div>
          <div className="flex items-center justify-between">
            <span className="text-gray-600">Generado:</span>
            <span className="text-gray-900">
              {pinData?.createdAt &&
                new Date(pinData.createdAt).toLocaleString("es-ES", {
                  day: "2-digit",
                  month: "2-digit",
                  year: "numeric",
                  hour: "2-digit",
                  minute: "2-digit",
                })}
            </span>
          </div>
          <div className="flex items-center justify-between">
            <span className="text-gray-600">Expira:</span>
            <span className="text-gray-900">
              {pinData?.expiresAt &&
                new Date(pinData.expiresAt).toLocaleString("es-ES", {
                  day: "2-digit",
                  month: "2-digit",
                  year: "numeric",
                  hour: "2-digit",
                  minute: "2-digit",
                })}
            </span>
          </div>
        </div>

        {/* Advertencia si está por expirar */}
        {isExpiringSoon && !isExpired && (
          <div className="bg-amber-50 border border-amber-200 rounded-lg p-3">
            <div className="flex items-start gap-2">
              <AlertCircle className="w-4 h-4 text-amber-600 mt-0.5 flex-shrink-0" />
              <p className="text-sm text-amber-800">
                <strong>Atención:</strong> Este PIN expirará pronto. Asegúrate de compartirlo con el
                cliente antes de que expire.
              </p>
            </div>
          </div>
        )}

        {/* Acciones */}
        <div className="flex gap-2 pt-2">
          <Button
            onClick={handleResendPIN}
            disabled={isSending || isExpired}
            variant="outline"
            className="flex-1"
          >
            {isSending ? (
              <>
                <RefreshCw className="w-4 h-4 mr-2 animate-spin" />
                Enviando...
              </>
            ) : (
              <>
                <Mail className="w-4 h-4 mr-2" />
                Reenviar por Email
              </>
            )}
          </Button>
          <Button onClick={loadActivePIN} variant="outline" size="icon">
            <RefreshCw className="w-4 h-4" />
          </Button>
        </div>

        {/* Información adicional */}
        <div className="bg-blue-50 border border-blue-200 rounded-lg p-3">
          <p className="text-xs text-blue-800">
            <strong>Nota:</strong> Este PIN es válido por 15 minutos y tiene 3 intentos de
            validación. Si el cliente no lo recibe por email, puedes copiarlo y enviárselo
            manualmente.
          </p>
        </div>
      </CardContent>
    </Card>
  );
}
