/**
 * Tests unitarios para generate-quotation-pdf.ts
 * Valida generación de PDFs de cotización
 */

import { generateQuotationPDF } from "../generate-quotation-pdf";

jest.mock("@react-pdf/renderer", () => ({
  pdf: jest.fn(() => ({
    toBlob: jest.fn().mockResolvedValue(new Blob()),
  })),
}));

jest.mock("@/components/pdf/QuotationPDF", () => ({
  QuotationPDF: jest.fn(() => "PDF"),
}));

// Mock DOM methods
global.URL.createObjectURL = jest.fn(() => "blob:url");
global.URL.revokeObjectURL = jest.fn();
global.document.createElement = jest.fn(
  () =>
    ({
      href: "",
      download: "",
      click: jest.fn(),
    }) as any
);
global.document.body.appendChild = jest.fn();
global.document.body.removeChild = jest.fn();

describe("generateQuotationPDF", () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it("debe tener función generateQuotationPDF", () => {
    expect(typeof generateQuotationPDF).toBe("function");
  });

  it("debe generar PDF con datos válidos", async () => {
    const quotation = {
      number: "COT-001",
      date: "2024-01-01",
      membership: "Básica",
      membershipPrice: 100000,
      plan: "12 meses",
      products: [],
      productsSubtotal: 0,
      totalDiscount: 0,
      total: 100000,
      status: "PENDING",
    };

    await expect(generateQuotationPDF(quotation)).resolves.not.toThrow();
  });
});
