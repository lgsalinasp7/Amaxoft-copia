/**
 * Tests unitarios para Avatar.tsx
 * Valida composicion, imagen y fallback
 */

import { render, screen } from "@testing-library/react";
import { Avatar, AvatarImage, AvatarFallback } from "../avatar";

describe("Avatar", () => {
  describe("Avatar (contenedor)", () => {
    it("debe renderizar el contenedor", () => {
      render(<Avatar data-testid="avatar" />);
      expect(screen.getByTestId("avatar")).toBeInTheDocument();
    });

    it("debe tener clases base", () => {
      render(<Avatar data-testid="avatar" />);
      const avatar = screen.getByTestId("avatar");
      expect(avatar).toHaveClass("relative");
      expect(avatar).toHaveClass("flex");
      expect(avatar).toHaveClass("h-10");
      expect(avatar).toHaveClass("w-10");
      expect(avatar).toHaveClass("rounded-full");
      expect(avatar).toHaveClass("overflow-hidden");
    });

    it("debe aceptar className adicional", () => {
      render(<Avatar data-testid="avatar" className="h-20 w-20" />);
      const avatar = screen.getByTestId("avatar");
      expect(avatar).toHaveClass("h-20");
      expect(avatar).toHaveClass("w-20");
    });
  });

  describe("AvatarFallback", () => {
    it("debe renderizar el fallback", () => {
      render(
        <Avatar>
          <AvatarFallback data-testid="fallback">JD</AvatarFallback>
        </Avatar>
      );
      expect(screen.getByTestId("fallback")).toBeInTheDocument();
      expect(screen.getByText("JD")).toBeInTheDocument();
    });

    it("debe tener clases de fallback", () => {
      render(
        <Avatar>
          <AvatarFallback data-testid="fallback">AB</AvatarFallback>
        </Avatar>
      );
      const fallback = screen.getByTestId("fallback");
      expect(fallback).toHaveClass("flex");
      expect(fallback).toHaveClass("items-center");
      expect(fallback).toHaveClass("justify-center");
      expect(fallback).toHaveClass("rounded-full");
      expect(fallback).toHaveClass("bg-muted");
    });

    it("debe aceptar className adicional", () => {
      render(
        <Avatar>
          <AvatarFallback data-testid="fallback" className="bg-blue-500 text-white">
            US
          </AvatarFallback>
        </Avatar>
      );
      const fallback = screen.getByTestId("fallback");
      expect(fallback).toHaveClass("bg-blue-500");
      expect(fallback).toHaveClass("text-white");
    });
  });

  describe("AvatarImage", () => {
    // AvatarImage de Radix UI solo renderiza la imagen si carga exitosamente
    // Por eso testamos que el componente pueda instanciarse correctamente
    it("debe aceptar props de imagen", () => {
      // AvatarImage no renderiza hasta que la imagen carga
      // Solo verificamos que no arroja errores al renderizar
      expect(() =>
        render(
          <Avatar>
            <AvatarImage src="/avatar.jpg" alt="User avatar" />
          </Avatar>
        )
      ).not.toThrow();
    });
  });

  describe("Composicion completa", () => {
    it("debe renderizar con fallback (imagen no carga en test)", () => {
      render(
        <Avatar data-testid="avatar">
          <AvatarImage src="/user.jpg" alt="User photo" />
          <AvatarFallback data-testid="fallback">US</AvatarFallback>
        </Avatar>
      );

      // Avatar container siempre renderiza
      expect(screen.getByTestId("avatar")).toBeInTheDocument();
      // Fallback se muestra cuando imagen no carga (comportamiento esperado en tests)
      expect(screen.getByTestId("fallback")).toBeInTheDocument();
    });

    it("debe permitir solo fallback sin imagen", () => {
      render(
        <Avatar data-testid="avatar">
          <AvatarFallback>NO</AvatarFallback>
        </Avatar>
      );

      expect(screen.getByTestId("avatar")).toBeInTheDocument();
      expect(screen.getByText("NO")).toBeInTheDocument();
    });
  });

  describe("Atributos HTML", () => {
    it("debe pasar atributos a Avatar", () => {
      render(<Avatar data-testid="avatar" id="main-avatar" />);
      expect(screen.getByTestId("avatar")).toHaveAttribute("id", "main-avatar");
    });

    it("debe pasar atributos a AvatarFallback", () => {
      render(
        <Avatar>
          <AvatarFallback data-testid="fb" title="Initials">
            AB
          </AvatarFallback>
        </Avatar>
      );
      expect(screen.getByTestId("fb")).toHaveAttribute("title", "Initials");
    });
  });

  describe("Casos de uso reales", () => {
    it("debe funcionar para lista de usuarios", () => {
      render(
        <div data-testid="user-list">
          <Avatar>
            <AvatarFallback>JD</AvatarFallback>
          </Avatar>
          <Avatar>
            <AvatarFallback>AS</AvatarFallback>
          </Avatar>
        </div>
      );

      expect(screen.getByText("JD")).toBeInTheDocument();
      expect(screen.getByText("AS")).toBeInTheDocument();
    });

    it("debe soportar diferentes tamanos", () => {
      render(
        <div>
          <Avatar className="h-8 w-8" data-testid="small">
            <AvatarFallback>SM</AvatarFallback>
          </Avatar>
          <Avatar className="h-16 w-16" data-testid="large">
            <AvatarFallback>LG</AvatarFallback>
          </Avatar>
        </div>
      );

      expect(screen.getByTestId("small")).toHaveClass("h-8");
      expect(screen.getByTestId("large")).toHaveClass("h-16");
    });
  });
});

