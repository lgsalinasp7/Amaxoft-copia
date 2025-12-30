/**
 * Smoke Tests - Verificacion basica de renderizado
 *
 * Estos tests verifican que:
 * 1. La configuracion de Jest funciona correctamente
 * 2. React Testing Library puede renderizar componentes
 * 3. Los mocks basicos estan funcionando
 */
import { render, screen } from "@testing-library/react";
import React from "react";

describe("Smoke Tests - Configuracion Basica", () => {
  it("debe renderizar un elemento simple", () => {
    render(<div data-testid="smoke-test">Test Basico</div>);

    expect(screen.getByTestId("smoke-test")).toBeInTheDocument();
    expect(screen.getByText("Test Basico")).toBeInTheDocument();
  });

  it("debe poder usar matchers de jest-dom", () => {
    render(
      <button disabled className="btn-primary">
        Boton Deshabilitado
      </button>
    );

    const button = screen.getByRole("button");
    expect(button).toBeDisabled();
    expect(button).toHaveClass("btn-primary");
    expect(button).toHaveTextContent("Boton Deshabilitado");
  });

  it("debe renderizar componentes con children", () => {
    const TestComponent = ({ children }: { children: React.ReactNode }) => (
      <div data-testid="parent">
        <span data-testid="child">{children}</span>
      </div>
    );

    render(<TestComponent>Contenido del hijo</TestComponent>);

    expect(screen.getByTestId("parent")).toBeInTheDocument();
    expect(screen.getByTestId("child")).toHaveTextContent("Contenido del hijo");
  });

  it("debe manejar eventos de usuario", async () => {
    const handleClick = jest.fn();

    render(<button onClick={handleClick}>Click me</button>);

    const button = screen.getByRole("button");
    button.click();

    expect(handleClick).toHaveBeenCalledTimes(1);
  });

  it("debe poder acceder a window y document", () => {
    expect(window).toBeDefined();
    expect(document).toBeDefined();
    expect(document.body).toBeInTheDocument();
  });

  it("debe tener localStorage mockeado", () => {
    localStorage.setItem("test-key", "test-value");
    expect(localStorage.getItem("test-key")).toBe("test-value");
    localStorage.removeItem("test-key");
    expect(localStorage.getItem("test-key")).toBeNull();
  });
});

describe("Smoke Tests - Mocks de Dependencias", () => {
  it("debe tener framer-motion mockeado", async () => {
    const { motion } = await import("framer-motion");

    render(
      <motion.div data-testid="motion-div" animate={{ opacity: 1 }}>
        Animado
      </motion.div>
    );

    expect(screen.getByTestId("motion-div")).toBeInTheDocument();
    expect(screen.getByText("Animado")).toBeInTheDocument();
  });

  it("debe tener lucide-react mockeado", () => {
    // El mock de lucide-react retorna SVGs con data-testid="icon-{name}"
    // Este test verifica que el mock existe y funciona
    const mockIcon = jest.requireMock("lucide-react").Home;
    expect(mockIcon).toBeDefined();
    expect(typeof mockIcon).toBe("function");

    // Renderizar un icono mockeado
    render(React.createElement(mockIcon, { "data-testid": "home-icon" }));
    expect(screen.getByTestId("icon-Home")).toBeInTheDocument();
  });

  it("debe tener next/navigation mockeado", async () => {
    const { useRouter, usePathname, useSearchParams } = await import(
      "next/navigation"
    );

    const router = useRouter();
    const pathname = usePathname();
    const searchParams = useSearchParams();

    expect(router.push).toBeDefined();
    expect(router.replace).toBeDefined();
    expect(pathname).toBe("/");
    expect(searchParams).toBeInstanceOf(URLSearchParams);
  });

  it("debe tener next/image mockeado", async () => {
    const Image = (await import("next/image")).default;

    render(<Image src="/test.jpg" alt="Test image" width={100} height={100} />);

    const img = screen.getByAltText("Test image");
    expect(img).toBeInTheDocument();
    expect(img).toHaveAttribute("src", "/test.jpg");
  });

  it("debe tener next/link mockeado", async () => {
    const Link = (await import("next/link")).default;

    render(<Link href="/about">Ir a About</Link>);

    const link = screen.getByRole("link");
    expect(link).toBeInTheDocument();
    expect(link).toHaveAttribute("href", "/about");
  });

  it("debe tener sonner toast mockeado", async () => {
    const { toast } = await import("sonner");

    toast.success("Exito");
    toast.error("Error");

    expect(toast.success).toHaveBeenCalledWith("Exito");
    expect(toast.error).toHaveBeenCalledWith("Error");
  });
});

