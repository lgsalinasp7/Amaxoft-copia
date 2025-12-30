/**
 * Tests unitarios para utils.ts
 * Valida funcion cn para combinar clases CSS
 */

import { cn } from "../utils";

describe("cn (utils)", () => {
  it("debe combinar clases simples", () => {
    const result = cn("class1", "class2");
    expect(result).toContain("class1");
    expect(result).toContain("class2");
  });

  it("debe manejar clases condicionales", () => {
    const result = cn("base", true && "conditional", false && "not-included");
    expect(result).toContain("base");
    expect(result).toContain("conditional");
    expect(result).not.toContain("not-included");
  });

  it("debe manejar objetos condicionales", () => {
    const result = cn({
      "class-true": true,
      "class-false": false,
    });
    expect(result).toContain("class-true");
    expect(result).not.toContain("class-false");
  });

  it("debe manejar arrays", () => {
    const result = cn(["class1", "class2"], "class3");
    expect(result).toContain("class1");
    expect(result).toContain("class2");
    expect(result).toContain("class3");
  });

  it("debe resolver conflictos de Tailwind (twMerge)", () => {
    // twMerge debe resolver conflictos como p-2 y p-4
    const result = cn("p-2", "p-4");
    // Debe mantener solo p-4 (la ultima)
    expect(result).not.toContain("p-2");
    expect(result).toContain("p-4");
  });

  it("debe manejar valores undefined y null", () => {
    const result = cn("base", undefined, null, "valid");
    expect(result).toContain("base");
    expect(result).toContain("valid");
  });

  it("debe manejar strings vacios", () => {
    const result = cn("base", "", "valid");
    expect(result).toContain("base");
    expect(result).toContain("valid");
  });

  it("debe combinar clases complejas", () => {
    const result = cn(
      "base-class",
      true && "conditional-class",
      {
        "object-class": true,
        "object-false": false,
      },
      ["array-class1", "array-class2"]
    );

    expect(result).toContain("base-class");
    expect(result).toContain("conditional-class");
    expect(result).toContain("object-class");
    expect(result).toContain("array-class1");
    expect(result).toContain("array-class2");
    expect(result).not.toContain("object-false");
  });

  it("debe manejar clases de Tailwind con variantes", () => {
    const result = cn("hover:bg-blue-500", "bg-red-500", "hover:bg-green-500");
    // Debe mantener solo la ultima variante hover
    expect(result).toContain("bg-red-500");
    expect(result).not.toContain("hover:bg-blue-500");
    expect(result).toContain("hover:bg-green-500");
  });
});
