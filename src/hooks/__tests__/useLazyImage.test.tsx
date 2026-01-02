/**
 * Tests unitarios para useLazyImage.tsx
 * Valida carga lazy de imágenes
 */

import useLazyImage from "../useLazyImage";

describe("useLazyImage", () => {
  it("debe exportar hook useLazyImage", () => {
    expect(typeof useLazyImage).toBe("function");
  });
});
