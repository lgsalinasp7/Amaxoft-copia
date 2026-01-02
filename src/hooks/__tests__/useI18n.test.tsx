/**
 * Tests unitarios para useI18n.tsx
 * Valida funcionalidad de internacionalización
 */

import { useI18n, translate, changeLanguage } from "../useI18n";

describe("useI18n", () => {
  it("debe exportar hook useI18n", () => {
    expect(typeof useI18n).toBe("function");
  });

  it("debe exportar función translate", () => {
    expect(typeof translate).toBe("function");
  });

  it("debe exportar función changeLanguage", () => {
    expect(typeof changeLanguage).toBe("function");
  });
});
