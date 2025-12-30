/**
 * Tests del componente HeroSection
 *
 * Verifica:
 * - Renderizado correcto del titulo y subtitulo
 * - Botones CTA visibles y funcionales
 * - Indicadores de confianza
 * - Estadisticas (HeroStats)
 */
import { render, screen } from "@testing-library/react";
import { HeroSection, HeroStats } from "../hero-section";

// Mock del hook useI18n
jest.mock("@/hooks/useI18n", () => ({
  useI18n: () => ({
    t: (key: string) => {
      const translations: Record<string, string> = {
        "hero.badge": "Soluciones Empresariales",
        "hero.title.part1": "Transformamos tu",
        "hero.title.highlight": "Negocio",
        "hero.title.part2": "con Tecnologia",
        "hero.subtitle":
          "Soluciones de software empresarial que impulsan el crecimiento de tu empresa",
        "common.buttons.getStarted": "Comenzar Ahora",
        "common.buttons.seeDemo": "Ver Demo",
        "common.messages.trustedBy": "Confian en nosotros",
        "hero.stats.companies.label": "Empresas",
        "hero.stats.companies.value": "500+",
        "hero.stats.transactions.label": "Transacciones",
        "hero.stats.transactions.value": "1M+",
        "hero.stats.uptime.label": "Uptime",
        "hero.stats.uptime.value": "99.9%",
        "hero.stats.support.label": "Soporte",
        "hero.stats.support.value": "24/7",
      };
      return translations[key] || key;
    },
  }),
}));

// Mock de constantes
jest.mock("@/constants", () => ({
  ANIMATION_CONFIG: {
    variants: {
      fadeIn: { initial: { opacity: 0 }, animate: { opacity: 1 } },
      slideUp: { initial: { opacity: 0, y: 20 }, animate: { opacity: 1, y: 0 } },
    },
    durations: { normal: 0.3 },
  },
}));

describe("HeroSection Component", () => {
  describe("Renderizado inicial", () => {
    it("debe renderizar la seccion hero", () => {
      render(<HeroSection />);

      const section = document.querySelector("section");
      expect(section).toBeInTheDocument();
    });

    it("debe mostrar el badge", () => {
      render(<HeroSection />);

      expect(screen.getByText("Soluciones Empresariales")).toBeInTheDocument();
    });

    it("debe mostrar el titulo principal con partes destacadas", () => {
      render(<HeroSection />);

      // El titulo se divide en multiples elementos, usar regex o funciones
      const heading = screen.getByRole("heading", { level: 1 });
      expect(heading).toBeInTheDocument();
      expect(heading).toHaveTextContent(/Transformamos tu/);
      expect(heading).toHaveTextContent(/Negocio/);
      expect(heading).toHaveTextContent(/con Tecnologia/);
    });

    it("debe mostrar el subtitulo", () => {
      render(<HeroSection />);

      expect(
        screen.getByText(
          /Soluciones de software empresarial que impulsan el crecimiento/i
        )
      ).toBeInTheDocument();
    });
  });

  describe("Botones CTA", () => {
    it("debe mostrar el boton de Comenzar Ahora", () => {
      render(<HeroSection />);

      const startButton = screen.getByRole("button", { name: /comenzar ahora/i });
      expect(startButton).toBeInTheDocument();
    });

    it("debe mostrar el boton de Ver Demo", () => {
      render(<HeroSection />);

      const demoButton = screen.getByRole("button", { name: /ver demo/i });
      expect(demoButton).toBeInTheDocument();
    });
  });

  describe("Indicadores de confianza", () => {
    it("debe mostrar el texto de confianza", () => {
      render(<HeroSection />);

      expect(screen.getByText("Confian en nosotros")).toBeInTheDocument();
    });

    it("debe mostrar los placeholders de logos", () => {
      render(<HeroSection />);

      // Verificar que hay 5 logos placeholder
      expect(screen.getByText("Logo 1")).toBeInTheDocument();
      expect(screen.getByText("Logo 2")).toBeInTheDocument();
      expect(screen.getByText("Logo 3")).toBeInTheDocument();
      expect(screen.getByText("Logo 4")).toBeInTheDocument();
      expect(screen.getByText("Logo 5")).toBeInTheDocument();
    });
  });

  describe("Clases CSS personalizadas", () => {
    it("debe aplicar className personalizado", () => {
      render(<HeroSection className="custom-class" />);

      const section = document.querySelector("section");
      expect(section).toHaveClass("custom-class");
    });

    it("debe mantener las clases por defecto", () => {
      render(<HeroSection className="custom-class" />);

      const section = document.querySelector("section");
      expect(section).toHaveClass("relative");
      expect(section).toHaveClass("min-h-screen");
    });
  });
});

describe("HeroStats Component", () => {
  it("debe renderizar las estadisticas", () => {
    render(<HeroStats />);

    // Verificar valores
    expect(screen.getByText("500+")).toBeInTheDocument();
    expect(screen.getByText("1M+")).toBeInTheDocument();
    expect(screen.getByText("99.9%")).toBeInTheDocument();
    expect(screen.getByText("24/7")).toBeInTheDocument();
  });

  it("debe renderizar las etiquetas de estadisticas", () => {
    render(<HeroStats />);

    expect(screen.getByText("Empresas")).toBeInTheDocument();
    expect(screen.getByText("Transacciones")).toBeInTheDocument();
    expect(screen.getByText("Uptime")).toBeInTheDocument();
    expect(screen.getByText("Soporte")).toBeInTheDocument();
  });

  it("debe tener 4 columnas en la grid", () => {
    render(<HeroStats />);

    // Verificar que hay 4 elementos de estadisticas
    const statValues = screen.getAllByText(/500\+|1M\+|99\.9%|24\/7/);
    expect(statValues).toHaveLength(4);
  });
});

