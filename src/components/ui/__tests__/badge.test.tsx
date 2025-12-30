/**
 * Tests unitarios para Badge.tsx
 * Valida variantes, estilos y comportamiento
 */

import { render, screen } from "@testing-library/react";
import { Badge, badgeVariants } from "../badge";

describe("Badge", () => {
  describe("Renderizado basico", () => {
    it("debe renderizar con texto", () => {
      render(<Badge>New</Badge>);
      expect(screen.getByText("New")).toBeInTheDocument();
    });

    it("debe renderizar como div", () => {
      render(<Badge data-testid="badge">Test</Badge>);
      expect(screen.getByTestId("badge").tagName).toBe("DIV");
    });

    it("debe tener clases base", () => {
      render(<Badge data-testid="badge">Test</Badge>);
      const badge = screen.getByTestId("badge");
      expect(badge).toHaveClass("inline-flex");
      expect(badge).toHaveClass("items-center");
      expect(badge).toHaveClass("rounded-full");
      expect(badge).toHaveClass("text-xs");
      expect(badge).toHaveClass("font-semibold");
    });
  });

  describe("Variantes", () => {
    it("debe aplicar variante default por defecto", () => {
      render(<Badge data-testid="badge">Default</Badge>);
      const badge = screen.getByTestId("badge");
      expect(badge).toHaveClass("bg-primary");
      expect(badge).toHaveClass("text-primary-foreground");
    });

    it("debe aplicar variante secondary", () => {
      render(
        <Badge data-testid="badge" variant="secondary">
          Secondary
        </Badge>
      );
      const badge = screen.getByTestId("badge");
      expect(badge).toHaveClass("bg-secondary");
      expect(badge).toHaveClass("text-secondary-foreground");
    });

    it("debe aplicar variante destructive", () => {
      render(
        <Badge data-testid="badge" variant="destructive">
          Destructive
        </Badge>
      );
      const badge = screen.getByTestId("badge");
      expect(badge).toHaveClass("bg-destructive");
      expect(badge).toHaveClass("text-destructive-foreground");
    });

    it("debe aplicar variante outline", () => {
      render(
        <Badge data-testid="badge" variant="outline">
          Outline
        </Badge>
      );
      const badge = screen.getByTestId("badge");
      expect(badge).toHaveClass("text-foreground");
    });
  });

  describe("Clases personalizadas", () => {
    it("debe aceptar className adicional", () => {
      render(
        <Badge data-testid="badge" className="custom-class">
          Custom
        </Badge>
      );
      expect(screen.getByTestId("badge")).toHaveClass("custom-class");
    });

    it("debe combinar clases correctamente", () => {
      render(
        <Badge data-testid="badge" className="ml-2" variant="destructive">
          Combined
        </Badge>
      );
      const badge = screen.getByTestId("badge");
      expect(badge).toHaveClass("ml-2");
      expect(badge).toHaveClass("bg-destructive");
    });
  });

  describe("Atributos HTML", () => {
    it("debe pasar atributos HTML nativos", () => {
      render(
        <Badge data-testid="badge" id="my-badge" title="Badge title">
          Test
        </Badge>
      );
      const badge = screen.getByTestId("badge");
      expect(badge).toHaveAttribute("id", "my-badge");
      expect(badge).toHaveAttribute("title", "Badge title");
    });

    it("debe soportar onClick", () => {
      const handleClick = jest.fn();
      render(
        <Badge data-testid="badge" onClick={handleClick}>
          Clickable
        </Badge>
      );
      screen.getByTestId("badge").click();
      expect(handleClick).toHaveBeenCalled();
    });
  });

  describe("badgeVariants helper", () => {
    it("debe generar clases para variant default", () => {
      const classes = badgeVariants({ variant: "default" });
      expect(classes).toContain("bg-primary");
    });

    it("debe generar clases para variant secondary", () => {
      const classes = badgeVariants({ variant: "secondary" });
      expect(classes).toContain("bg-secondary");
    });

    it("debe generar clases para variant destructive", () => {
      const classes = badgeVariants({ variant: "destructive" });
      expect(classes).toContain("bg-destructive");
    });

    it("debe generar clases para variant outline", () => {
      const classes = badgeVariants({ variant: "outline" });
      expect(classes).toContain("text-foreground");
    });

    it("debe incluir clases base", () => {
      const classes = badgeVariants();
      expect(classes).toContain("inline-flex");
      expect(classes).toContain("rounded-full");
      expect(classes).toContain("font-semibold");
    });
  });

  describe("Casos de uso reales", () => {
    it("debe funcionar como etiqueta de estado", () => {
      render(
        <div>
          <Badge variant="default">Activo</Badge>
          <Badge variant="secondary">Pendiente</Badge>
          <Badge variant="destructive">Error</Badge>
        </div>
      );

      expect(screen.getByText("Activo")).toBeInTheDocument();
      expect(screen.getByText("Pendiente")).toBeInTheDocument();
      expect(screen.getByText("Error")).toBeInTheDocument();
    });

    it("debe funcionar con iconos", () => {
      render(
        <Badge data-testid="badge">
          <span data-testid="icon">*</span>
          New
        </Badge>
      );

      expect(screen.getByTestId("icon")).toBeInTheDocument();
      expect(screen.getByText("New")).toBeInTheDocument();
    });
  });
});

