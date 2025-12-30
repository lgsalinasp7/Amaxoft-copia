/**
 * Tests unitarios para image-utils.ts
 * Valida funciones de optimizacion de imagenes
 */

import { getOptimizedImageSize, getOptimizedImagePath } from "../image-utils";

describe("image-utils", () => {
  describe("getOptimizedImageSize", () => {
    it("debe retornar sm para anchos <= 200", () => {
      expect(getOptimizedImageSize(200)).toBe("sm");
      expect(getOptimizedImageSize(100)).toBe("sm");
      expect(getOptimizedImageSize(1)).toBe("sm");
    });

    it("debe retornar md para anchos entre 201 y 400", () => {
      expect(getOptimizedImageSize(201)).toBe("md");
      expect(getOptimizedImageSize(300)).toBe("md");
      expect(getOptimizedImageSize(400)).toBe("md");
    });

    it("debe retornar lg para anchos entre 401 y 800", () => {
      expect(getOptimizedImageSize(401)).toBe("lg");
      expect(getOptimizedImageSize(600)).toBe("lg");
      expect(getOptimizedImageSize(800)).toBe("lg");
    });

    it("debe retornar xl para anchos > 800", () => {
      expect(getOptimizedImageSize(801)).toBe("xl");
      expect(getOptimizedImageSize(1200)).toBe("xl");
      expect(getOptimizedImageSize(2000)).toBe("xl");
    });

    it("debe retornar md por defecto si width es undefined", () => {
      expect(getOptimizedImageSize(undefined)).toBe("md");
    });
  });

  describe("getOptimizedImagePath", () => {
    it("debe convertir ruta original a optimizada", () => {
      const result = getOptimizedImagePath("/pieza01.png", 300);
      expect(result).toBe("/optimized/pieza01_md.webp");
    });

    it("debe usar formato webp por defecto", () => {
      const result = getOptimizedImagePath("/image.jpg", 300);
      expect(result).toContain(".webp");
    });

    it("debe respetar formato especificado", () => {
      expect(getOptimizedImagePath("/image.png", 300, "avif")).toContain(".avif");
      expect(getOptimizedImagePath("/image.png", 300, "jpg")).toContain(".jpg");
      expect(getOptimizedImagePath("/image.png", 300, "png")).toContain(".png");
    });

    it("debe usar tamaño correcto segun width", () => {
      expect(getOptimizedImagePath("/image.png", 100)).toContain("_sm.");
      expect(getOptimizedImagePath("/image.png", 300)).toContain("_md.");
      expect(getOptimizedImagePath("/image.png", 600)).toContain("_lg.");
      expect(getOptimizedImagePath("/image.png", 1200)).toContain("_xl.");
    });

    it("debe manejar diferentes extensiones", () => {
      expect(getOptimizedImagePath("/image.jpg", 300)).toBe("/optimized/image_md.webp");
      expect(getOptimizedImagePath("/image.jpeg", 300)).toBe("/optimized/image_md.webp");
      expect(getOptimizedImagePath("/image.png", 300)).toBe("/optimized/image_md.webp");
      expect(getOptimizedImagePath("/image.webp", 300)).toBe("/optimized/image_md.webp");
    });

    it("debe retornar ruta original si ya es optimizada", () => {
      const optimizedPath = "/optimized/image_sm.webp";
      const result = getOptimizedImagePath(optimizedPath, 300);
      expect(result).toBe(optimizedPath);
    });

    it("debe manejar rutas sin extension", () => {
      const result = getOptimizedImagePath("/image", 300);
      expect(result).toBe("/optimized/image_md.webp");
    });

    it("debe manejar rutas con multiples puntos", () => {
      const result = getOptimizedImagePath("/image.name.png", 300);
      expect(result).toBe("/optimized/image.name_md.webp");
    });

    it("debe manejar rutas sin barra inicial", () => {
      const result = getOptimizedImagePath("image.png", 300);
      expect(result).toBe("/optimized/image_md.webp");
    });
  });
});

