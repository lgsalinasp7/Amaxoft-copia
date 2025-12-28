/**
 * Conversion Tracking Module
 *
 * Sistema para rastrear eventos de conversion en el flujo de pago.
 * Los eventos se registran en logs estructurados para analisis posterior.
 *
 * Tipos de eventos:
 * - PAYMENT_INITIATED: Usuario inicia proceso de pago
 * - PAYMENT_COMPLETED: Pago procesado por Mercado Pago
 * - PAYMENT_VALIDATED: Asesor valida el pago
 * - MEMBERSHIP_ACTIVATED: Membresia activada
 * - TENANT_CREATED: Tenant creado para producto ADM
 * - DASHBOARD_ACCESS_GRANTED: Usuario obtiene acceso al dashboard
 */

import { logger } from "@/lib/logger";

export type ConversionEventType =
  | "PAYMENT_INITIATED"
  | "PAYMENT_COMPLETED"
  | "PAYMENT_VALIDATED"
  | "MEMBERSHIP_ACTIVATED"
  | "TENANT_CREATED"
  | "DASHBOARD_ACCESS_GRANTED"
  | "QUOTATION_CREATED"
  | "QUOTATION_AUTHORIZED";

export interface ConversionEventData {
  eventType: ConversionEventType;
  userId?: string;
  userEmail?: string;
  quotationId?: string;
  quotationNumber?: string;
  amount?: number;
  membershipId?: string;
  membershipName?: string;
  productSkus?: string[];
  tenantId?: string;
  tenantSlug?: string;
  source?: string;
  metadata?: Record<string, any>;
  timestamp?: Date;
}

/**
 * Registra un evento de conversion
 * Los eventos se envian al logger con un formato estructurado
 * que puede ser procesado por herramientas de analytics
 */
export function trackConversion(data: ConversionEventData): void {
  const event = {
    ...data,
    timestamp: data.timestamp || new Date(),
    _eventCategory: "conversion",
    _eventVersion: "1.0",
  };

  // Log estructurado para analytics
  logger.info(event, `[CONVERSION] ${data.eventType}`);

  // Si estamos en el browser, tambien enviamos a analytics (si esta configurado)
  if (typeof window !== "undefined") {
    // Google Analytics (si esta configurado)
    if ((window as any).gtag) {
      (window as any).gtag("event", data.eventType, {
        event_category: "conversion",
        event_label: data.quotationNumber || data.quotationId,
        value: data.amount,
        user_id: data.userId,
      });
    }

    // Meta Pixel (si esta configurado)
    if ((window as any).fbq) {
      (window as any).fbq("track", mapToFacebookEvent(data.eventType), {
        value: data.amount,
        currency: "COP",
        content_ids: data.productSkus,
        content_type: "product",
      });
    }

    // Console log para debugging en desarrollo
    if (process.env.NODE_ENV === "development") {
      console.log("[ConversionTracking]", data.eventType, {
        quotation: data.quotationNumber,
        amount: data.amount,
        user: data.userEmail,
      });
    }
  }
}

/**
 * Mapea eventos internos a eventos de Facebook Pixel
 */
function mapToFacebookEvent(eventType: ConversionEventType): string {
  switch (eventType) {
    case "PAYMENT_INITIATED":
      return "InitiateCheckout";
    case "PAYMENT_COMPLETED":
    case "PAYMENT_VALIDATED":
      return "Purchase";
    case "QUOTATION_CREATED":
      return "Lead";
    case "DASHBOARD_ACCESS_GRANTED":
      return "Subscribe";
    default:
      return "CustomEvent";
  }
}

/**
 * Track: Usuario inicia el proceso de pago
 */
export function trackPaymentInitiated(data: {
  userId: string;
  userEmail: string;
  quotationId: string;
  quotationNumber: string;
  amount: number;
  membershipName?: string;
}): void {
  trackConversion({
    eventType: "PAYMENT_INITIATED",
    ...data,
    source: "MERCADOPAGO_BRICK",
  });
}

/**
 * Track: Pago completado en Mercado Pago
 */
export function trackPaymentCompleted(data: {
  userId: string;
  userEmail?: string;
  quotationId: string;
  quotationNumber?: string;
  amount: number;
  paymentId?: string;
}): void {
  trackConversion({
    eventType: "PAYMENT_COMPLETED",
    ...data,
    source: "MERCADOPAGO_BRICK",
    metadata: { paymentId: data.paymentId },
  });
}

/**
 * Track: Asesor valida el pago
 */
export function trackPaymentValidated(data: {
  userId: string;
  userEmail?: string;
  quotationId: string;
  quotationNumber?: string;
  amount: number;
  validatorId: string;
  validatorEmail: string;
  membershipId?: string;
  membershipName?: string;
  productSkus?: string[];
}): void {
  trackConversion({
    eventType: "PAYMENT_VALIDATED",
    ...data,
    source: "ADVISOR_VALIDATION",
    metadata: {
      validatorId: data.validatorId,
      validatorEmail: data.validatorEmail,
    },
  });
}

/**
 * Track: Membresia activada
 */
export function trackMembershipActivated(data: {
  userId: string;
  userEmail?: string;
  membershipId: string;
  membershipName: string;
  quotationId?: string;
  amount?: number;
}): void {
  trackConversion({
    eventType: "MEMBERSHIP_ACTIVATED",
    ...data,
  });
}

/**
 * Track: Tenant creado
 */
export function trackTenantCreated(data: {
  userId: string;
  userEmail?: string;
  tenantId: string;
  tenantSlug: string;
  quotationId: string;
  productSku?: string;
}): void {
  trackConversion({
    eventType: "TENANT_CREATED",
    ...data,
    productSkus: data.productSku ? [data.productSku] : undefined,
  });
}

/**
 * Track: Usuario obtiene acceso al dashboard
 */
export function trackDashboardAccessGranted(data: {
  userId: string;
  userEmail?: string;
  quotationId?: string;
}): void {
  trackConversion({
    eventType: "DASHBOARD_ACCESS_GRANTED",
    ...data,
  });
}

/**
 * Track: Cotizacion creada
 */
export function trackQuotationCreated(data: {
  userId?: string;
  userEmail?: string;
  quotationId: string;
  quotationNumber: string;
  amount: number;
  membershipName?: string;
  productSkus?: string[];
}): void {
  trackConversion({
    eventType: "QUOTATION_CREATED",
    ...data,
  });
}

/**
 * Track: Cotizacion autorizada con PIN
 */
export function trackQuotationAuthorized(data: {
  userId: string;
  userEmail?: string;
  quotationId: string;
  quotationNumber: string;
  amount: number;
}): void {
  trackConversion({
    eventType: "QUOTATION_AUTHORIZED",
    ...data,
  });
}

