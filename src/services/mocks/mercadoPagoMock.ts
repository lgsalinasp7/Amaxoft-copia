// Mock de MercadoPago API compatible con la estructura real
// Este mock simula el comportamiento de la API de MercadoPago para desarrollo y testing

import { logger } from "@/lib/logger";

export interface MercadoPagoPayment {
  id: number;
  status: "approved" | "pending" | "rejected" | "in_process" | "cancelled" | "refunded";
  status_detail: string;
  payment_type_id:
    | "credit_card"
    | "debit_card"
    | "bank_transfer"
    | "pse"
    | "cash"
    | "digital_wallet";
  payment_method_id: string;
  transaction_amount: number;
  currency_id: "COP";
  date_created: string;
  date_approved: string | null;
  date_last_updated: string;
  money_release_date: string | null;
  operation_type: string;
  issuer_id: string | null;
  description: string;
  external_reference: string | null;
  statement_descriptor: string | null;
  collector_id: number;
  payer: {
    type: string;
    id: string;
    email: string;
    identification: {
      type: string;
      number: string;
    };
    phone?: {
      area_code: string;
      number: string;
    };
    first_name?: string;
    last_name?: string;
    entity_type?: string;
  };
  metadata: Record<string, any>;
  order: {
    id: string;
    type: string;
  } | null;
  transaction_details: {
    payment_method_reference_id: string | null;
    net_received_amount: number;
    total_paid_amount: number;
    overpaid_amount: number;
    external_resource_url: string | null;
    installment_amount: number;
    financial_institution: string | null;
    payable_deferral_period: string | null;
    acquirer_reference: string | null;
  };
  fee_details: Array<{
    type: string;
    amount: number;
    fee_payer: string;
  }>;
  captured: boolean;
  binary_mode: boolean;
  call_for_authorize_id: string | null;
  installments: number;
  card: {
    id: string | null;
    last_four_digits: string | null;
    first_six_digits: string | null;
    expiration_month: number | null;
    expiration_year: number | null;
    date_created: string | null;
    date_last_updated: string | null;
    cardholder: {
      name: string | null;
      identification: {
        number: string | null;
        type: string | null;
      };
    };
  } | null;
  notification_url: string | null;
  processing_mode: string;
  merchant_account_id: string | null;
  merchant_number: string | null;
  acquirer: string | null;
  pos_id: string | null;
  shipping_cost: number;
  live_mode: boolean;
  additional_info: {
    ip_address: string;
    items: Array<{
      id: string;
      title: string;
      description: string;
      picture_url: string | null;
      category_id: string;
      quantity: number;
      unit_price: number;
    }>;
    payer: {
      first_name: string;
      last_name: string;
      phone: {
        area_code: string;
        number: string;
      };
      address: {
        zip_code: string;
        street_name: string;
        street_number: number;
      };
      registration_date: string;
    };
    shipments: {
      receiver_address: {
        zip_code: string;
        state_name: string;
        city_name: string;
        street_name: string;
        street_number: number;
      };
    };
    billing_info: {
      first_name: string;
      last_name: string;
      phone: {
        area_code: string;
        number: string;
      };
      address: {
        zip_code: string;
        street_name: string;
        street_number: number;
      };
    };
  } | null;
}

export interface MercadoPagoPaymentRequest {
  transaction_amount: number;
  currency_id: "COP";
  description: string;
  payment_method_id: string;
  payer: {
    email: string;
    identification: {
      type: string;
      number: string;
    };
    first_name?: string;
    last_name?: string;
  };
  external_reference?: string;
  notification_url?: string;
  statement_descriptor_request?: string;
  additional_info?: {
    items: Array<{
      id: string;
      title: string;
      description: string;
      quantity: number;
      unit_price: number;
    }>;
  };
}

export interface MercadoPagoWebhook {
  id: number;
  live_mode: boolean;
  type: string;
  date_created: string;
  application_id: number;
  user_id: number;
  version: number;
  api_version: string;
  action: string;
  data: {
    id: string;
  };
}

export class MercadoPagoMock {
  private payments = new Map<number, MercadoPagoPayment>();
  private nextId = 1;

  // Simular creación de pago
  async createPayment(paymentRequest: MercadoPagoPaymentRequest): Promise<MercadoPagoPayment> {
    const paymentId = this.nextId++;
    const now = new Date().toISOString();

    // Simular diferentes escenarios basados en el método de pago
    let status: MercadoPagoPayment["status"] = "pending";
    let statusDetail = "pending_waiting_payment";
    let dateApproved: string | null = null;

    // Simular aprobación instantánea para tarjetas de crédito
    if (
      paymentRequest.payment_method_id === "visa" ||
      paymentRequest.payment_method_id === "master" ||
      paymentRequest.payment_method_id === "amex"
    ) {
      status = "approved";
      statusDetail = "accredited";
      dateApproved = now;
    }

    // Simular rechazo para ciertos casos
    if (
      paymentRequest.payment_method_id === "visa" &&
      paymentRequest.payer.identification.number.endsWith("0000")
    ) {
      status = "rejected";
      statusDetail = "cc_rejected_insufficient_amount";
    }

    // Simular PSE pendiente
    if (paymentRequest.payment_method_id === "pse") {
      status = "pending";
      statusDetail = "pending_waiting_transfer";
    }

    const payment: MercadoPagoPayment = {
      id: paymentId,
      status,
      status_detail: statusDetail,
      payment_type_id: this.getPaymentTypeId(paymentRequest.payment_method_id),
      payment_method_id: paymentRequest.payment_method_id,
      transaction_amount: paymentRequest.transaction_amount,
      currency_id: "COP",
      date_created: now,
      date_approved: dateApproved,
      date_last_updated: now,
      money_release_date: status === "approved" ? now : null,
      operation_type: "regular_payment",
      issuer_id: null,
      description: paymentRequest.description,
      external_reference: paymentRequest.external_reference || null,
      statement_descriptor: paymentRequest.statement_descriptor_request || null,
      collector_id: 123456789,
      payer: {
        type: "customer",
        id: "123456789",
        email: paymentRequest.payer.email,
        identification: paymentRequest.payer.identification,
        first_name: paymentRequest.payer.first_name,
        last_name: paymentRequest.payer.last_name,
      },
      metadata: {},
      order: null,
      transaction_details: {
        payment_method_reference_id: null,
        net_received_amount: status === "approved" ? paymentRequest.transaction_amount * 0.97 : 0, // 3% fee
        total_paid_amount: paymentRequest.transaction_amount,
        overpaid_amount: 0,
        external_resource_url: null,
        installment_amount: paymentRequest.transaction_amount,
        financial_institution: null,
        payable_deferral_period: null,
        acquirer_reference: null,
      },
      fee_details: [
        {
          type: "mercadopago_fee",
          amount: paymentRequest.transaction_amount * 0.03,
          fee_payer: "collector",
        },
      ],
      captured: status === "approved",
      binary_mode: false,
      call_for_authorize_id: null,
      installments: 1,
      card: this.getCardDetails(paymentRequest.payment_method_id),
      notification_url: paymentRequest.notification_url || null,
      processing_mode: "aggregator",
      merchant_account_id: null,
      merchant_number: null,
      acquirer: null,
      pos_id: null,
      shipping_cost: 0,
      live_mode: false,
      additional_info: paymentRequest.additional_info
        ? {
            ip_address: "192.168.1.1",
            items: paymentRequest.additional_info.items.map((item) => ({
              id: item.id,
              title: item.title,
              description: item.description,
              picture_url: null,
              category_id: "general",
              quantity: item.quantity,
              unit_price: item.unit_price,
            })),
            payer: {
              first_name: paymentRequest.payer.first_name || "Usuario",
              last_name: paymentRequest.payer.last_name || "Test",
              phone: {
                area_code: "+57",
                number: "3001234567",
              },
              address: {
                zip_code: "130001",
                street_name: "Calle Principal",
                street_number: 123,
              },
              registration_date: new Date().toISOString(),
            },
            shipments: {
              receiver_address: {
                zip_code: "130001",
                state_name: "Bolívar",
                city_name: "Cartagena",
                street_name: "Calle Principal",
                street_number: 123,
              },
            },
            billing_info: {
              first_name: "Juan",
              last_name: "Pérez",
              phone: {
                area_code: "57",
                number: "3001234567",
              },
              address: {
                zip_code: "130001",
                street_name: "Calle Principal",
                street_number: 123,
              },
            },
          }
        : null,
    };

    this.payments.set(paymentId, payment);

    // Simular webhook para pagos aprobados
    if (status === "approved") {
      setTimeout(() => {
        this.simulateWebhook(paymentId, "payment.updated");
      }, 1000);
    }

    return payment;
  }

  // Obtener pago por ID
  async getPayment(paymentId: number | string): Promise<MercadoPagoPayment | null> {
    const resolvedId = typeof paymentId === "string" ? Number(paymentId) : paymentId;
    if (!Number.isFinite(resolvedId)) {
      return null;
    }
    return this.payments.get(resolvedId) || null;
  }

  // Simular webhook
  private simulateWebhook(paymentId: number, action: string): void {
    const payment = this.payments.get(paymentId);
    if (!payment) return;

    const webhook: MercadoPagoWebhook = {
      id: Date.now(),
      live_mode: false,
      type: "payment",
      date_created: new Date().toISOString(),
      application_id: 123456789,
      user_id: 123456789,
      version: 1,
      api_version: "v1",
      action,
      data: {
        id: paymentId.toString(),
      },
    };

    // En un entorno real, aquí se enviaría el webhook a la URL configurada
    logger.debug({ webhook }, "Webhook simulado de MercadoPago");
  }

  // Simular cancelación de pago
  async cancelPayment(paymentId: number): Promise<MercadoPagoPayment | null> {
    const payment = this.payments.get(paymentId);
    if (!payment) return null;

    if (payment.status === "approved") {
      throw new Error("No se puede cancelar un pago aprobado");
    }

    payment.status = "cancelled";
    payment.status_detail = "cancelled";
    payment.date_last_updated = new Date().toISOString();

    this.payments.set(paymentId, payment);
    this.simulateWebhook(paymentId, "payment.updated");

    return payment;
  }

  // Simular reembolso
  async refundPayment(paymentId: number, amount?: number): Promise<MercadoPagoPayment | null> {
    const payment = this.payments.get(paymentId);
    if (!payment) return null;

    if (payment.status !== "approved") {
      throw new Error("Solo se pueden reembolsar pagos aprobados");
    }

    payment.status = "refunded";
    payment.status_detail = "refunded";
    payment.date_last_updated = new Date().toISOString();

    if (amount && amount < payment.transaction_amount) {
      payment.status = "approved";
      payment.status_detail = "partially_refunded";
    }

    this.payments.set(paymentId, payment);
    this.simulateWebhook(paymentId, "payment.updated");

    return payment;
  }

  // Obtener métodos de pago disponibles
  getPaymentMethods(): Array<{
    id: string;
    name: string;
    type: string;
    min_allowed_amount: number;
    max_allowed_amount: number;
    accreditation_time: number;
    financial_institutions: Array<{
      id: string;
      description: string;
    }>;
  }> {
    return [
      {
        id: "visa",
        name: "Visa",
        type: "credit_card",
        min_allowed_amount: 1000,
        max_allowed_amount: 10000000,
        accreditation_time: 0,
        financial_institutions: [],
      },
      {
        id: "master",
        name: "Mastercard",
        type: "credit_card",
        min_allowed_amount: 1000,
        max_allowed_amount: 10000000,
        accreditation_time: 0,
        financial_institutions: [],
      },
      {
        id: "amex",
        name: "American Express",
        type: "credit_card",
        min_allowed_amount: 1000,
        max_allowed_amount: 10000000,
        accreditation_time: 0,
        financial_institutions: [],
      },
      {
        id: "pse",
        name: "PSE",
        type: "bank_transfer",
        min_allowed_amount: 1000,
        max_allowed_amount: 10000000,
        accreditation_time: 30,
        financial_institutions: [
          { id: "banco_bogota", description: "Banco de Bogotá" },
          { id: "banco_popular", description: "Banco Popular" },
          { id: "bancolombia", description: "Bancolombia" },
          { id: "davivienda", description: "Davivienda" },
          { id: "banco_agrario", description: "Banco Agrario" },
        ],
      },
    ];
  }

  // Obtener bancos para PSE
  getBanks(): Array<{
    id: string;
    name: string;
    status: string;
    processing_mode: string;
    merchant_account_id: string | null;
  }> {
    return [
      {
        id: "banco_bogota",
        name: "Banco de Bogotá",
        status: "active",
        processing_mode: "aggregator",
        merchant_account_id: null,
      },
      {
        id: "banco_popular",
        name: "Banco Popular",
        status: "active",
        processing_mode: "aggregator",
        merchant_account_id: null,
      },
      {
        id: "bancolombia",
        name: "Bancolombia",
        status: "active",
        processing_mode: "aggregator",
        merchant_account_id: null,
      },
      {
        id: "davivienda",
        name: "Davivienda",
        status: "active",
        processing_mode: "aggregator",
        merchant_account_id: null,
      },
      {
        id: "banco_agrario",
        name: "Banco Agrario",
        status: "active",
        processing_mode: "aggregator",
        merchant_account_id: null,
      },
    ];
  }

  private getPaymentTypeId(paymentMethodId: string): MercadoPagoPayment["payment_type_id"] {
    switch (paymentMethodId) {
      case "visa":
      case "master":
      case "amex":
        return "credit_card";
      case "pse":
        return "bank_transfer";
      default:
        return "credit_card";
    }
  }

  private getCardDetails(paymentMethodId: string): MercadoPagoPayment["card"] {
    if (["visa", "master", "amex"].includes(paymentMethodId)) {
      return {
        id: "123456789",
        last_four_digits: "1234",
        first_six_digits: "123456",
        expiration_month: 12,
        expiration_year: 2025,
        date_created: new Date().toISOString(),
        date_last_updated: new Date().toISOString(),
        cardholder: {
          name: "TITULAR TARJETA",
          identification: {
            number: "12345678",
            type: "CC",
          },
        },
      };
    }
    return null;
  }

  // Simular procesamiento de PSE (cambiar estado después de un tiempo)
  async processPSEPayment(paymentId: number): Promise<void> {
    const payment = this.payments.get(paymentId);
    if (!payment || payment.payment_method_id !== "pse") return;

    // Simular tiempo de procesamiento PSE (30 segundos)
    setTimeout(() => {
      payment.status = "approved";
      payment.status_detail = "accredited";
      payment.date_approved = new Date().toISOString();
      payment.date_last_updated = new Date().toISOString();
      payment.captured = true;

      this.payments.set(paymentId, payment);
      this.simulateWebhook(paymentId, "payment.updated");
    }, 30000);
  }

  // Obtener estadísticas de pagos
  getPaymentStats(): {
    totalPayments: number;
    approvedPayments: number;
    pendingPayments: number;
    rejectedPayments: number;
    totalAmount: number;
    approvedAmount: number;
  } {
    const payments = Array.from(this.payments.values());

    return {
      totalPayments: payments.length,
      approvedPayments: payments.filter((p) => p.status === "approved").length,
      pendingPayments: payments.filter((p) => p.status === "pending").length,
      rejectedPayments: payments.filter((p) => p.status === "rejected").length,
      totalAmount: payments.reduce((sum, p) => sum + p.transaction_amount, 0),
      approvedAmount: payments
        .filter((p) => p.status === "approved")
        .reduce((sum, p) => sum + p.transaction_amount, 0),
    };
  }
}

export const mercadoPagoMock = new MercadoPagoMock();
