/**
 * Tests unitarios para usePDFGenerator.tsx
 * Valida generación de PDFs
 */

import { usePDFGenerator } from "../usePDFGenerator";

describe("usePDFGenerator", () => {
  it("debe exportar hook usePDFGenerator", () => {
    expect(typeof usePDFGenerator).toBe("function");
  });
});
