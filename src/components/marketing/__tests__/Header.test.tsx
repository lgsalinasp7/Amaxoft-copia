/**
 * Tests del componente Header
 *
 * Verifica:
 * - Renderizado correcto del logo y navegacion
 * - Items de navegacion visibles
 * - Boton de idioma funcional
 * - Menu mobile funcional
 * - Interaccion con auth store
 */
import { render, screen, fireEvent } from "@testing-library/react";
import Header from "../Header";

// Mock de los stores y hooks
jest.mock("@/stores/auth-store", () => ({
  useAuthStore: (selector?: (state: Record<string, unknown>) => unknown) => {
    const state = {
      isAuthenticated: false,
      user: null,
      checkAuth: jest.fn(),
      logout: jest.fn(),
    };
    return selector ? selector(state) : state;
  },
}));

jest.mock("@/hooks/useI18n", () => ({
  useI18n: () => ({
    t: (key: string) => {
      const translations: Record<string, string> = {
        "header.navigation.home": "Inicio",
        "header.navigation.about": "Nosotros",
        "header.navigation.history": "Historia",
        "header.navigation.membership": "Membresia",
        "header.navigation.products": "Productos",
        "header.navigation.services": "Servicios",
        "header.navigation.contact": "Contacto",
        "header.buttons.login": "Iniciar Sesion",
        "header.language.switch": "Cambiar idioma",
      };
      return translations[key] || key;
    },
    changeLanguage: jest.fn(),
    currentLanguage: "es",
  }),
}));

describe("Header Component", () => {
  const mockOnLoginClick = jest.fn();
  const mockOnNavigate = jest.fn();

  beforeEach(() => {
    jest.clearAllMocks();
  });

  const renderHeader = (props = {}) => {
    return render(
      <Header
        onLoginClick={mockOnLoginClick}
        onNavigate={mockOnNavigate}
        activeSection="inicio"
        {...props}
      />
    );
  };

  describe("Renderizado inicial", () => {
    it("debe renderizar el header con role banner", () => {
      renderHeader();

      const header = screen.getByRole("banner");
      expect(header).toBeInTheDocument();
    });

    it("debe renderizar el logo de AMAXOFT", () => {
      renderHeader();

      const logo = screen.getByAltText("AMAXOFT IT SOLUTIONS - Inicio");
      expect(logo).toBeInTheDocument();
    });

    it("debe renderizar la navegacion principal", () => {
      renderHeader();

      // aria-label tiene acentos: "Menú de navegación principal"
      const nav = screen.getByRole("navigation", {
        name: /men.*navegaci.*principal/i,
      });
      expect(nav).toBeInTheDocument();
    });
  });

  describe("Items de navegacion", () => {
    it("debe mostrar todos los items de navegacion", () => {
      renderHeader();

      const navItems = [
        "Inicio",
        "Nosotros",
        "Historia",
        "Membresia",
        "Productos",
        "Servicios",
        "Contacto",
      ];

      navItems.forEach((item) => {
        // Puede haber multiples botones con el mismo texto (desktop y mobile)
        const buttons = screen.getAllByText(item);
        expect(buttons.length).toBeGreaterThanOrEqual(1);
      });
    });

    it("debe llamar a onNavigate cuando se hace click en un item", () => {
      renderHeader();

      // Click en el boton de navegacion de Inicio (desktop)
      const inicioButton = screen.getByTestId("nav-button-inicio");
      fireEvent.click(inicioButton);

      expect(mockOnNavigate).toHaveBeenCalledWith("inicio");
    });

    it("debe marcar la seccion activa correctamente", () => {
      renderHeader({ activeSection: "productos" });

      const productosButton = screen.getByTestId("nav-button-productos");
      expect(productosButton).toHaveClass("text-amaxoft-blue");
    });
  });

  describe("Selector de idioma", () => {
    it("debe mostrar el boton de cambio de idioma", () => {
      renderHeader();

      const languageButton = screen.getByTestId("language-toggle");
      expect(languageButton).toBeInTheDocument();
    });

    it("debe mostrar ES cuando el idioma es espanol", () => {
      renderHeader();

      expect(screen.getByText("ES")).toBeInTheDocument();
    });
  });

  describe("Menu mobile", () => {
    it("debe mostrar el boton del menu mobile", () => {
      renderHeader();

      const mobileMenuButton = screen.getByTestId("mobile-menu-button");
      expect(mobileMenuButton).toBeInTheDocument();
    });

    it("debe tener aria-expanded false inicialmente", () => {
      renderHeader();

      const mobileMenuButton = screen.getByTestId("mobile-menu-button");
      expect(mobileMenuButton).toHaveAttribute("aria-expanded", "false");
    });

    it("debe cambiar aria-expanded cuando se hace click", () => {
      renderHeader();

      const mobileMenuButton = screen.getByTestId("mobile-menu-button");
      fireEvent.click(mobileMenuButton);

      expect(mobileMenuButton).toHaveAttribute("aria-expanded", "true");
    });
  });

  describe("Accesibilidad", () => {
    it("debe tener aria-label en los botones de navegacion", () => {
      renderHeader();

      const buttons = screen.getAllByRole("button");
      buttons.forEach((button) => {
        // Verificar que botones interactivos tienen aria-label o texto visible
        const hasAccessibleName =
          button.getAttribute("aria-label") || button.textContent?.trim().length;
        expect(hasAccessibleName).toBeTruthy();
      });
    });

    it("debe tener aria-current en la seccion activa", () => {
      renderHeader({ activeSection: "inicio" });

      const inicioButton = screen.getByTestId("nav-button-inicio");
      expect(inicioButton).toHaveAttribute("aria-current", "page");
    });
  });
});

describe("Header Component - Usuario autenticado", () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it("debe renderizar el header cuando el usuario esta autenticado", () => {
    // Mock para usuario autenticado
    jest.doMock("@/stores/auth-store", () => ({
      useAuthStore: (selector: (state: Record<string, unknown>) => unknown) => {
        const state = {
          isAuthenticated: true,
          user: {
            id: "1",
            name: "Test User",
            email: "test@test.com",
            role: "ADM1",
            hasCompletedPurchase: true,
          },
          checkAuth: jest.fn(),
          logout: jest.fn(),
        };
        return selector(state);
      },
    }));

    render(<Header onLoginClick={jest.fn()} onNavigate={jest.fn()} activeSection="inicio" />);

    expect(screen.getByRole("banner")).toBeInTheDocument();
  });
});
