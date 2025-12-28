"use client";

import { useEffect, useState, useRef, useCallback, useMemo } from "react";
import { initMercadoPago, Payment } from "@mercadopago/sdk-react";
import { MERCADOPAGO_CONFIG } from "@/lib/config";
import { logger } from "@/lib/logger";
import { CreditCard, AlertCircle, RefreshCcw, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";

const MAX_RETRIES = 3;
const RETRY_DELAY_MS = 2000;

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
  const [isLoading, setIsLoading] = useState(true);
  const [isProcessing, setIsProcessing] = useState(false);
  const [initError, setInitError] = useState<string | null>(null);
  const [retryCount, setRetryCount] = useState(0);
  const [detailedError, setDetailedError] = useState<string | null>(null);

  // Refs para evitar re-renders y callbacks estables
  const onErrorRef = useRef(onError);
  const hasInitializedRef = useRef(false);

  // Actualizar ref cuando cambie
  useEffect(() => {
    onErrorRef.current = onError;
  }, [onError]);

  // Inicializar SDK de Mercado Pago (solo una vez)
  useEffect(() => {
    if (hasInitializedRef.current) return;

    const publicKey = MERCADOPAGO_CONFIG.publicKey;
    console.log("[MercadoPago] publicKey:", publicKey ? "Configured" : "Missing");

    if (!publicKey) {
      const errorMsg =
        "Mercado Pago Public Key no configurada. Por favor configura NEXT_PUBLIC_MP_TEST_PUBLIC_KEY";
      console.error("[MercadoPago] Error:", errorMsg);
      setInitError(errorMsg);
      setIsLoading(false);
      return;
    }

    try {
      console.log("[MercadoPago] Initializing SDK...");
      initMercadoPago(publicKey, {
        locale: "es-CO",
      });
      hasInitializedRef.current = true;
      setIsInitialized(true);
      console.log("[MercadoPago] SDK initialized successfully");
    } catch (error) {
      console.error("[MercadoPago] Error initializing SDK:", error);
      setInitError("Error al inicializar Mercado Pago");
      setIsLoading(false);
    }
  }, []);

  // Marcar como listo después de inicializar
  useEffect(() => {
    if (!isInitialized) return;

    console.log("[MercadoPago] SDK initialized, ready to render Payment Brick");
    setIsLoading(false);
  }, [isInitialized]);

  // Configuración del Payment Brick con colores Amaxoft (memoizada para evitar re-renders)
  const initialization = useMemo(
    () => ({
      amount: amount,
    }),
    [amount]
  );

  const customization = useMemo(
    () => ({
      visual: {
        style: {
          theme: "default" as const,
          customVariables: {
            // Colores Amaxoft
            baseColor: "#166099", // Azul Amaxoft
            baseColorFirstVariant: "#124d7a", // Azul oscuro
            baseColorSecondVariant: "#3698d0", // Azul claro

            // Textos
            textPrimaryColor: "#1e293b", // slate-800
            textSecondaryColor: "#64748b", // slate-500

            // Fondos
            inputBackgroundColor: "#ffffff",
            formBackgroundColor: "#ffffff",

            // Estados
            errorColor: "#dc2626", // red-600
            successColor: "#16a34a", // green-600

            // Bordes
            outlinePrimaryColor: "#e2e8f0", // slate-200
            outlineSecondaryColor: "#166099", // Amaxoft blue para focus

            // Boton de pago
            buttonTextColor: "#ffffff",

            // Tipografia
            fontSizeExtraSmall: "12px",
            fontSizeSmall: "14px",
            fontSizeMedium: "16px",
            fontSizeLarge: "18px",
            fontSizeExtraLarge: "24px",
            fontWeightNormal: "400",
            fontWeightSemiBold: "600",
            formInputsTextTransform: "lowercase" as const,

            // Inputs
            inputVerticalPadding: "12px",
            inputHorizontalPadding: "16px",
            inputFocusedBoxShadow: "0 0 0 3px rgba(22, 96, 153, 0.15)",
            inputErrorFocusedBoxShadow: "0 0 0 3px rgba(220, 38, 38, 0.1)",
            inputBorderWidth: "1px",
            inputFocusedBorderWidth: "2px",

            // Border radius consistente con sistema de diseño
            borderRadiusSmall: "8px",
            borderRadiusMedium: "12px",
            borderRadiusLarge: "16px",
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
    }),
    []
  );

  // Funcion para obtener mensaje de error amigable
  const getErrorMessage = (error: Error | any, attempt: number): string => {
    const baseMessage = error.message || "Error desconocido";

    if (baseMessage.includes("fetch") || baseMessage.includes("network")) {
      return "Error de conexion. Por favor verifica tu conexion a internet.";
    }
    if (baseMessage.includes("timeout")) {
      return "La solicitud tardo demasiado. Por favor intenta de nuevo.";
    }
    if (baseMessage.includes("500") || baseMessage.includes("interno")) {
      return "Error en el servidor. Nuestro equipo ha sido notificado.";
    }
    if (baseMessage.includes("401") || baseMessage.includes("autorizado")) {
      return "Tu sesion ha expirado. Por favor inicia sesion nuevamente.";
    }
    if (baseMessage.includes("400") || baseMessage.includes("invalido")) {
      return "Datos invalidos. Por favor verifica la informacion e intenta de nuevo.";
    }

    return attempt < MAX_RETRIES
      ? `${baseMessage}. Reintentando... (${attempt}/${MAX_RETRIES})`
      : baseMessage;
  };

  // Funcion para realizar el pago con reintentos
  const submitPaymentWithRetry = useCallback(
    async (formData: any, attempt: number = 1): Promise<any> => {
      try {
        logger.info(
          { formData, quotationId, attempt },
          "Processing payment with backend"
        );

        const response = await fetch("/api/payments/create-preference", {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            quotationId,
            amount,
            paymentData: formData,
          }),
        });

        if (!response.ok) {
          const errorData = await response.json();
          throw new Error(
            errorData.error || `Error ${response.status}: Error al procesar el pago`
          );
        }

        return await response.json();
      } catch (error) {
        logger.warn(
          { error, attempt, maxRetries: MAX_RETRIES },
          "Payment attempt failed"
        );

        // Si aun quedan reintentos, esperar y reintentar
        if (attempt < MAX_RETRIES) {
          setRetryCount(attempt);
          setDetailedError(getErrorMessage(error, attempt));

          await new Promise((resolve) => setTimeout(resolve, RETRY_DELAY_MS));
          return submitPaymentWithRetry(formData, attempt + 1);
        }

        // Si no quedan reintentos, lanzar el error
        throw error;
      }
    },
    [quotationId, amount]
  );

  const onSubmit = async (formData: any) => {
    logger.info({ formData, quotationId }, "Payment Brick form submitted");

    try {
      setIsProcessing(true);
      setRetryCount(0);
      setDetailedError(null);

      const data = await submitPaymentWithRetry(formData);

      logger.info(
        { preferenceId: data.data?.preferenceId, quotationId },
        "Payment processed successfully"
      );

      // Limpiar estados
      setRetryCount(0);
      setDetailedError(null);

      // Llamar al handler de exito
      onSuccess(data.data?.preferenceId || "payment-success");

      return data;
    } catch (error) {
      const errorMessage = getErrorMessage(error, MAX_RETRIES);
      logger.error({ error, quotationId }, "Error in Payment Brick onSubmit after all retries");
      setDetailedError(errorMessage);
      onErrorRef.current(new Error(errorMessage));
      throw error;
    } finally {
      setIsProcessing(false);
      setRetryCount(0);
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
    onErrorRef.current(new Error(error.message || "Error en el componente de pago"));
  };

  // Log para debugging
  useEffect(() => {
    if (isInitialized && !isLoading) {
      console.log("[MercadoPago] Ready to render Payment Brick with:", { amount, initialization });
    }
  }, [isInitialized, isLoading, initialization, amount]);

  // Pantalla de error con diseño Amaxoft
  if (initError) {
    return (
      <div className="flex flex-col items-center justify-center py-12 space-y-4 text-center bg-red-50 rounded-xl border border-red-200">
        <div
          className="w-14 h-14 rounded-full flex items-center justify-center shadow-lg"
          style={{
            background: "linear-gradient(135deg, #dc2626 0%, #b91c1c 100%)",
          }}
        >
          <AlertCircle className="w-7 h-7 text-white" />
        </div>
        <p className="text-lg font-semibold text-red-700">Error en el proceso de pago</p>
        <p className="text-sm text-red-600 max-w-md px-4">{initError}</p>
        <Button
          onClick={() => window.location.reload()}
          className="mt-4 bg-gradient-to-r from-[#166099] to-[#cc131c] hover:from-[#124d7a] hover:to-[#a01018] text-white shadow-md transition-all duration-200"
        >
          <RefreshCcw className="w-4 h-4 mr-2" />
          Reintentar
        </Button>
      </div>
    );
  }

  // Skeleton de carga con diseño Amaxoft
  if (!isInitialized || isLoading) {
    return (
      <div className="flex flex-col items-center justify-center py-12 space-y-6">
        {/* Icono con gradiente Amaxoft */}
        <div
          className="w-16 h-16 rounded-full flex items-center justify-center shadow-lg"
          style={{
            background: "linear-gradient(135deg, #166099 0%, #3698d0 50%, #cc131c 100%)",
          }}
        >
          <CreditCard className="w-8 h-8 text-white animate-pulse" />
        </div>

        {/* Spinner con color Amaxoft */}
        <div className="relative">
          <div className="w-10 h-10 border-4 border-slate-200 rounded-full"></div>
          <div className="absolute top-0 left-0 w-10 h-10 border-4 border-transparent border-t-[#166099] rounded-full animate-spin"></div>
        </div>

        <div className="text-center space-y-1">
          <p className="text-base font-medium text-slate-700">
            {!isInitialized ? "Iniciando pasarela de pago..." : "Preparando formulario de pago..."}
          </p>
          <p className="text-sm text-slate-500">Por favor espera un momento</p>
        </div>

        {/* Monto a pagar */}
        <div className="bg-gradient-to-r from-slate-50 to-blue-50 px-6 py-3 rounded-lg border border-slate-200">
          <p className="text-sm text-slate-600">Monto a pagar:</p>
          <p className="text-xl font-bold text-[#166099]">${amount.toLocaleString("es-CO")} COP</p>
        </div>
      </div>
    );
  }

  console.log("[MercadoPago] Rendering Payment Brick component");

  // Mostrar estado de reintento si aplica
  if (isProcessing && retryCount > 0) {
    return (
      <div className="flex flex-col items-center justify-center py-12 space-y-4">
        <div
          className="w-16 h-16 rounded-full flex items-center justify-center shadow-lg"
          style={{
            background: "linear-gradient(135deg, #f59e0b 0%, #d97706 100%)",
          }}
        >
          <Loader2 className="w-8 h-8 text-white animate-spin" />
        </div>
        <div className="text-center space-y-2">
          <p className="text-base font-medium text-amber-700">
            Reintentando pago...
          </p>
          <p className="text-sm text-slate-600">
            Intento {retryCount} de {MAX_RETRIES}
          </p>
          {detailedError && (
            <p className="text-xs text-amber-600 max-w-sm">{detailedError}</p>
          )}
        </div>
      </div>
    );
  }

  return (
    <div
      className="mercadopago-brick-container rounded-xl border border-slate-200 shadow-md overflow-hidden bg-white p-4 transition-all duration-300"
      id="mercadopago-brick-container"
    >
      {/* Header informativo */}
      <div className="mb-4 pb-4 border-b border-slate-100">
        <div className="flex items-center space-x-3">
          <div
            className="w-10 h-10 rounded-lg flex items-center justify-center shadow-md"
            style={{
              background: "linear-gradient(135deg, #166099 0%, #3698d0 100%)",
            }}
          >
            <CreditCard className="w-5 h-5 text-white" />
          </div>
          <div>
            <p className="font-semibold text-slate-800">Pago Seguro</p>
            <p className="text-xs text-slate-500">Procesado por Mercado Pago</p>
          </div>
        </div>
      </div>

      {/* Payment Brick */}
      <Payment
        initialization={initialization}
        customization={customization}
        onSubmit={onSubmit}
        onReady={onBrickReady}
        onError={onBrickError}
      />

      {/* Footer de seguridad */}
      <div className="mt-4 pt-4 border-t border-slate-100">
        <div className="flex items-center justify-center space-x-2 text-xs text-slate-500">
          <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20">
            <path
              fillRule="evenodd"
              d="M5 9V7a5 5 0 0110 0v2a2 2 0 012 2v5a2 2 0 01-2 2H5a2 2 0 01-2-2v-5a2 2 0 012-2zm8-2v2H7V7a3 3 0 016 0z"
              clipRule="evenodd"
            />
          </svg>
          <span>Conexion segura y encriptada</span>
        </div>
      </div>
    </div>
  );
}
