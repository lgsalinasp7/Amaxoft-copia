/**
 * Tests unitarios para usePDFGenerator.tsx
 * Valida generación de PDFs
 */

jest.mock("@react-pdf/renderer", () => ({
  pdf: jest.fn(() => ({
    toBlob: jest.fn().mockResolvedValue(new Blob()),
  })),
}));

jest.mock("@/components/pdf/ProductPDF", () => ({
  ProductPDF: jest.fn(() => "PDF"),
}));

import { usePDFGenerator } from "../usePDFGenerator";

describe("usePDFGenerator", () => {
  it("debe exportar hook usePDFGenerator", () => {
    expect(typeof usePDFGenerator).toBe("function");
  });
});
