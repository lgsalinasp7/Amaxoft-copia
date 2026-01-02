/**
 * Tests unitarios para email-queue.ts
 * Valida cola de procesamiento de emails
 */

// Mock setImmediate antes de importar el módulo
global.setImmediate = jest.fn((callback: () => void) => {
  setTimeout(callback, 0);
  return {} as any;
}) as any;

import { emailQueue } from "../email-queue";
import { EmailService } from "@/services/emailService";

jest.mock("@/services/emailService", () => ({
  EmailService: {
    sendWelcomeWithQuotation: jest.fn(),
  },
}));

jest.mock("@/lib/logger", () => ({
  logger: {
    error: jest.fn(),
    warn: jest.fn(),
  },
}));

describe("EmailQueue", () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it("debe agregar trabajo a la cola", async () => {
    await emailQueue.add("welcome", {
      user: { id: "user-1", email: "test@example.com" },
      quotation: { id: "quot-1" },
    });

    // Esperar a que setImmediate procese la cola
    await new Promise((resolve) => setTimeout(resolve, 10));

    expect(EmailService.sendWelcomeWithQuotation).toHaveBeenCalled();
  });

  it("debe procesar trabajos de tipo welcome", async () => {
    await emailQueue.add("welcome", {
      user: { id: "user-1", email: "test@example.com" },
      quotation: { id: "quot-1" },
    });

    await new Promise((resolve) => setTimeout(resolve, 10));

    expect(EmailService.sendWelcomeWithQuotation).toHaveBeenCalledWith(
      { id: "user-1", email: "test@example.com" },
      { id: "quot-1" }
    );
  });

  it("debe manejar errores en procesamiento", async () => {
    const { logger } = require("@/lib/logger");
    (EmailService.sendWelcomeWithQuotation as jest.Mock).mockRejectedValue(
      new Error("Error de email")
    );

    await emailQueue.add("welcome", {
      user: { id: "user-1" },
      quotation: { id: "quot-1" },
    });

    await new Promise((resolve) => setTimeout(resolve, 10));

    expect(logger.error).toHaveBeenCalled();
  });
});
