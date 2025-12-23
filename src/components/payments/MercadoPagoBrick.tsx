"use client";

import { useEffect, useState } from "react";
import { initMercadoPago, Payment } from "@mercadopago/sdk-react";
import { MERCADOPAGO_CONFIG } from "@/lib/config";
import { logger } from "@/lib/logger";
import { Loader2 } from "lucide-react";

interface MercadoPagoBrickProps {
  amount: number;
  quotationId: string;
  onSuccess: (paymentId: string) => void;
  onError: (error: Error) => void;
  onReady?: () => void;
}

export function MercadoPagoBrick({
  amount,
  quotationId,
  onSuccess,
  onError,
  onReady,
}: MercadoPagoBrickProps) {
  const [isInitialized, setIsInitialized] = useState(false);
  const [preferenceId, setPreferenceId] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isProcessing, setIsProcessing] = useState(false);

  // Inicializar SDK de Mercado Pago
  useEffect(() => {
    const publicKey = MERCADOPAGO_CONFIG.publicKey;

    if (!publicKey) {
      const error = new Error(
        "Mercado Pago Public Key no configurada. " +
        "Por favor configura NEXT_PUBLIC_MP_TEST_PUBLIC_KEY o NEXT_PUBLIC_MP_PROD_PUBLIC_KEY"
      );
      logger.error({ publicKey }, "Mercado Pago not configured");
      onError(error);
      return;
    }

    try {
      initMercadoPago(publicKey, {
        locale: "es-CO",
      });
      setIsInitialized(true);
      logger.info({}, "Mercado Pago SDK initialized");
    } catch (error) {
      logger.error({ error }, "Error initializing Mercado Pago SDK");
      onError(error as Error);
    }
  }, [onError]);

  // Crear preferencia de pago
  useEffect(() => {
    if (!isInitialized) return;

    const createPreference = async () => {
      try {
        setIsLoading(true);

        const response = await fetch("/api/payments/create-preference", {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            quotationId,
            amount,
          }),
        });

        if (!response.ok) {
          const errorData = await response.json();
          throw new Error(errorData.error || "Error creating payment preference");
        }

        const data = await response.json();
        setPreferenceId(data.preferenceId);
        logger.info({ preferenceId: data.preferenceId }, "Payment preference created");
      } catch (error) {
        logger.error({ error }, "Error creating payment preference");
        onError(error as Error);
      } finally {
        setIsLoading(false);
      }
    };

    createPreference();
  }, [isInitialized, quotationId, amount, onError]);

  // Configuración del Payment Brick
  const initialization = {
    amount: amount,
    preferenceId: preferenceId || undefined,
  };

  const customization = {
    visual: {
      style: {
        theme: "default" as const,
        customVariables: {
          textPrimaryColor: "#1e293b",
          textSecondaryColor: "#64748b",
          inputBackgroundColor: "#ffffff",
          formBackgroundColor: "#ffffff",
          baseColor: "#166099",
          baseColorFirstVariant: "#1e40af",
          baseColorSecondVariant: "#3b82f6",
          errorColor: "#dc2626",
          successColor: "#16a34a",
          outlinePrimaryColor: "#e2e8f0",
          outlineSecondaryColor: "#cbd5e1",
          buttonTextColor: "#ffffff",
          fontSizeExtraSmall: "12px",
          fontSizeSmall: "14px",
          fontSizeMedium: "16px",
          fontSizeLarge: "18px",
          fontSizeExtraLarge: "24px",
          fontWeightNormal: "400",
          fontWeightSemiBold: "600",
          formInputsTextTransform: "lowercase" as const,
          inputVerticalPadding: "12px",
          inputHorizontalPadding: "16px",
          inputFocusedBoxShadow: "0 0 0 3px rgba(22, 96, 153, 0.1)",
          inputErrorFocusedBoxShadow: "0 0 0 3px rgba(220, 38, 38, 0.1)",
          inputBorderWidth: "1px",
          inputFocusedBorderWidth: "2px",
          borderRadiusSmall: "6px",
          borderRadiusMedium: "8px",
          borderRadiusLarge: "12px",
          borderRadiusFull: "9999px",
        },
      },
    },
    paymentMethods: {
      creditCard: "all" as const,
      debitCard: "all" as const,
      ticket: "all" as const,
      bankTransfer: "all" as const,
      atm: "all" as const,
      maxInstallments: 12,
    },
  };

  const onSubmit = async (formData: any) => {
    logger.info({ formData }, "Payment Brick form submitted");
    
    try {
      setIsProcessing(true);
      
      // El Brick ya procesó el pago en Mercado Pago
      // formData contiene el payment_id generado
      if (!formData.payment_id) {
        throw new Error("No se recibió payment_id del Payment Brick");
      }

      logger.info(
        { paymentId: formData.payment_id, quotationId },
        "Processing payment with backend"
      );
      
      // Enviar al backend para verificar y completar el proceso
      const response = await fetch("/api/payments/process-brick", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          quotationId,
          paymentId: formData.payment_id,
          formData: formData,
        }),
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || "Error al procesar el pago");
      }

      const data = await response.json();
      
      logger.info(
        { paymentId: data.data.payment_id, status: data.data.status },
        "Payment processed successfully"
      );
      
      // Llamar al handler de éxito
      onSuccess(data.data.payment_id);
      
      return data;
    } catch (error) {
      logger.error({ error }, "Error in Payment Brick onSubmit");
      onError(error as Error);
      throw error;
    } finally {
      setIsProcessing(false);
    }
  };

  const onBrickReady = () => {
    logger.info({}, "Payment Brick ready");
    if (onReady) {
      onReady();
    }
  };

  const onBrickError = (error: any) => {
    logger.error({ error }, "Payment Brick error");
    onError(new Error(error.message || "Error en el componente de pago"));
  };

  // Mostrar loading mientras se inicializa
  if (!isInitialized || isLoading || !preferenceId) {
    return (
      <div className="flex flex-col items-center justify-center py-12 space-y-4">
        <Loader2 className="w-8 h-8 animate-spin text-amaxoft-blue" />
        <p className="text-sm text-slate-600">
          {!isInitialized
            ? "Inicializando Mercado Pago..."
            : isLoading
              ? "Preparando el pago..."
              : "Cargando..."}
        </p>
      </div>
    );
  }

  return (
    <div className="mercadopago-brick-container">
      <Payment
        initialization={initialization}
        customization={customization}
        onSubmit={onSubmit}
        onReady={onBrickReady}
        onError={onBrickError}
      />
    </div>
  );
}

