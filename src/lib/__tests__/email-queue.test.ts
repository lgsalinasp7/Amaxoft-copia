/**
 * Tests unitarios para email-queue.ts
 * Valida cola de procesamiento de emails
 */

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
    jest.useFakeTimers();
  });

  afterEach(() => {
    jest.runOnlyPendingTimers();
    jest.useRealTimers();
  });

  it("debe agregar trabajo a la cola", async () => {
    await emailQueue.add("welcome", {
      user: { id: "user-1", email: "test@example.com" },
      quotation: { id: "quot-1" },
    });

    // Avanzar timers para procesar la cola
    jest.advanceTimersByTime(0);
    await Promise.resolve();

    expect(EmailService.sendWelcomeWithQuotation).toHaveBeenCalled();
  });

  it("debe procesar trabajos de tipo welcome", async () => {
    await emailQueue.add("welcome", {
      user: { id: "user-1", email: "test@example.com" },
      quotation: { id: "quot-1" },
    });

    jest.advanceTimersByTime(0);
    await Promise.resolve();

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

    jest.advanceTimersByTime(0);
    await Promise.resolve();

    expect(logger.error).toHaveBeenCalled();
  });
});
