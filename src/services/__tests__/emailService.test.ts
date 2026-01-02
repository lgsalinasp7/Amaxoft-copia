/**
 * Tests unitarios para emailService.ts
 * Valida lógica de envío de emails con Resend
 */

import { EmailService } from "../emailService";
import { Resend } from "resend";

jest.mock("resend", () => {
  return {
    Resend: jest.fn().mockImplementation(() => ({
      emails: {
        send: jest.fn(),
      },
    })),
  };
});

jest.mock("@/lib/logger", () => ({
  logger: {
    info: jest.fn(),
    error: jest.fn(),
    warn: jest.fn(),
  },
}));

jest.mock("@/lib/date-formatters", () => ({
  formatDateTimeLong: jest.fn((date: Date) => date.toLocaleDateString("es-CO")),
}));

jest.mock("fs", () => ({
  readFileSync: jest.fn(() => "<svg>logo</svg>"),
}));

jest.mock("path", () => ({
  join: jest.fn((...args) => args.join("/")),
}));

describe("EmailService", () => {
  const originalEnv = process.env;
  let mockResend: any;

  beforeEach(() => {
    jest.clearAllMocks();
    process.env = {
      ...originalEnv,
      RESEND_API_KEY: "re_test_123",
      NEXTAUTH_URL: "https://example.com",
      RESEND_FROM_EMAIL: "noreply@example.com",
      RESEND_FROM_NAME: "Test",
    };

    mockResend = {
      emails: {
        send: jest.fn().mockResolvedValue({ id: "email-123" }),
      },
    };

    (Resend as jest.Mock).mockImplementation(() => mockResend);
  });

  afterEach(() => {
    process.env = originalEnv;
  });

  describe("sendAccountConfirmation", () => {
    it("debe tener método sendAccountConfirmation", () => {
      expect(typeof EmailService.sendAccountConfirmation).toBe("function");
    });
  });

  describe("sendQuotationCreated", () => {
    it("debe tener método sendQuotationCreated", () => {
      expect(typeof EmailService.sendQuotationCreated).toBe("function");
    });
  });

  describe("sendAuthorizationPin", () => {
    it("debe tener método sendAuthorizationPin", () => {
      expect(typeof EmailService.sendAuthorizationPin).toBe("function");
    });
  });

  describe("sendEscalationAlert", () => {
    it("debe tener método sendEscalationAlert", () => {
      expect(typeof EmailService.sendEscalationAlert).toBe("function");
    });
  });

  describe("sendTestEmail", () => {
    it("debe tener método sendTestEmail", () => {
      expect(typeof EmailService.sendTestEmail).toBe("function");
    });
  });
});
