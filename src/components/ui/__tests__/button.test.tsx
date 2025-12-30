/**
 * Tests unitarios para Button.tsx
 * Valida variantes, tamanos, estados y comportamiento
 */

import { render, screen, fireEvent } from "@testing-library/react";
import { Button, buttonVariants } from "../button";

describe("Button", () => {
  describe("Renderizado basico", () => {
    it("debe renderizar con texto", () => {
      render(<Button>Click me</Button>);
      expect(screen.getByRole("button")).toHaveTextContent("Click me");
    });

    it("debe tener data-slot button", () => {
      render(<Button>Test</Button>);
      expect(screen.getByRole("button")).toHaveAttribute("data-slot", "button");
    });

    it("debe renderizar como boton por defecto", () => {
      render(<Button>Test</Button>);
      expect(screen.getByRole("button").tagName).toBe("BUTTON");
    });

    it("debe aceptar children complejos", () => {
      render(
        <Button>
          <span data-testid="icon">Icon</span>
          Text
        </Button>
      );
      expect(screen.getByTestId("icon")).toBeInTheDocument();
      expect(screen.getByRole("button")).toHaveTextContent("Text");
    });
  });

  describe("Variantes", () => {
    it("debe aplicar variante default por defecto", () => {
      render(<Button>Default</Button>);
      const button = screen.getByRole("button");
      expect(button).toHaveClass("bg-primary");
    });

    it("debe aplicar variante destructive", () => {
      render(<Button variant="destructive">Delete</Button>);
      const button = screen.getByRole("button");
      expect(button).toHaveClass("bg-destructive");
    });

    it("debe aplicar variante outline", () => {
      render(<Button variant="outline">Outline</Button>);
      const button = screen.getByRole("button");
      expect(button).toHaveClass("border");
      expect(button).toHaveClass("bg-background");
    });

    it("debe aplicar variante secondary", () => {
      render(<Button variant="secondary">Secondary</Button>);
      const button = screen.getByRole("button");
      expect(button).toHaveClass("bg-secondary");
    });

    it("debe aplicar variante ghost", () => {
      render(<Button variant="ghost">Ghost</Button>);
      const button = screen.getByRole("button");
      expect(button).toHaveClass("hover:bg-accent");
    });

    it("debe aplicar variante link", () => {
      render(<Button variant="link">Link</Button>);
      const button = screen.getByRole("button");
      expect(button).toHaveClass("underline-offset-4");
    });
  });

  describe("Tamanos", () => {
    it("debe aplicar tamano default por defecto", () => {
      render(<Button>Default</Button>);
      const button = screen.getByRole("button");
      expect(button).toHaveClass("h-9");
    });

    it("debe aplicar tamano sm", () => {
      render(<Button size="sm">Small</Button>);
      const button = screen.getByRole("button");
      expect(button).toHaveClass("h-8");
    });

    it("debe aplicar tamano lg", () => {
      render(<Button size="lg">Large</Button>);
      const button = screen.getByRole("button");
      expect(button).toHaveClass("h-10");
    });

    it("debe aplicar tamano icon", () => {
      render(<Button size="icon">X</Button>);
      const button = screen.getByRole("button");
      expect(button).toHaveClass("size-9");
    });
  });

  describe("Estados", () => {
    it("debe soportar estado disabled", () => {
      render(<Button disabled>Disabled</Button>);
      const button = screen.getByRole("button");
      expect(button).toBeDisabled();
      expect(button).toHaveClass("disabled:opacity-50");
    });

    it("no debe ejecutar onClick cuando esta disabled", () => {
      const handleClick = jest.fn();
      render(
        <Button disabled onClick={handleClick}>
          Disabled
        </Button>
      );
      fireEvent.click(screen.getByRole("button"));
      expect(handleClick).not.toHaveBeenCalled();
    });

    it("debe ejecutar onClick cuando no esta disabled", () => {
      const handleClick = jest.fn();
      render(<Button onClick={handleClick}>Click</Button>);
      fireEvent.click(screen.getByRole("button"));
      expect(handleClick).toHaveBeenCalledTimes(1);
    });
  });

  describe("Clases personalizadas", () => {
    it("debe aceptar className adicional", () => {
      render(<Button className="custom-class">Custom</Button>);
      const button = screen.getByRole("button");
      expect(button).toHaveClass("custom-class");
    });

    it("debe combinar clases correctamente", () => {
      render(
        <Button className="mt-4" variant="destructive">
          Combined
        </Button>
      );
      const button = screen.getByRole("button");
      expect(button).toHaveClass("mt-4");
      expect(button).toHaveClass("bg-destructive");
    });
  });

  describe("asChild prop", () => {
    it("debe renderizar children como es con asChild=true", () => {
      render(
        <Button asChild>
          <a href="/test">Link Button</a>
        </Button>
      );
      const link = screen.getByRole("link");
      expect(link).toBeInTheDocument();
      expect(link).toHaveAttribute("href", "/test");
    });
  });

  describe("Atributos HTML", () => {
    it("debe pasar atributos HTML nativos", () => {
      render(
        <Button type="submit" name="submit-btn">
          Submit
        </Button>
      );
      const button = screen.getByRole("button");
      expect(button).toHaveAttribute("type", "submit");
      expect(button).toHaveAttribute("name", "submit-btn");
    });

    it("debe soportar aria-label", () => {
      render(<Button aria-label="Close dialog">X</Button>);
      const button = screen.getByRole("button");
      expect(button).toHaveAttribute("aria-label", "Close dialog");
    });

    it("debe soportar data attributes", () => {
      render(<Button data-testid="custom-button">Test</Button>);
      expect(screen.getByTestId("custom-button")).toBeInTheDocument();
    });
  });

  describe("buttonVariants helper", () => {
    it("debe generar clases para variant default", () => {
      const classes = buttonVariants({ variant: "default" });
      expect(classes).toContain("bg-primary");
    });

    it("debe generar clases para size sm", () => {
      const classes = buttonVariants({ size: "sm" });
      expect(classes).toContain("h-8");
    });

    it("debe combinar variant y size", () => {
      const classes = buttonVariants({ variant: "destructive", size: "lg" });
      expect(classes).toContain("bg-destructive");
      expect(classes).toContain("h-10");
    });

    it("debe incluir clases base", () => {
      const classes = buttonVariants();
      expect(classes).toContain("inline-flex");
      expect(classes).toContain("items-center");
      expect(classes).toContain("justify-center");
    });
  });
});

