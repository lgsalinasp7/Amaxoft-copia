/**
 * Exportaciones del repositorio de Pagos
 */

import { prisma } from "@/lib/prisma";
import { PaymentRepository } from "./payment.repository";

export { PaymentRepository } from "./payment.repository";
export type { CreatePaymentRepoDTO, UpdatePaymentRepoDTO } from "./payment.repository";

// Instancia singleton del repositorio
export const paymentRepository = new PaymentRepository(prisma);
