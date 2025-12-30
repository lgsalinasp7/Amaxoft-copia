/**
 * Tests unitarios para Input.tsx
 * Valida tipos, estados, validacion y comportamiento
 */

import { render, screen, fireEvent } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { Input } from "../input";

describe("Input", () => {
  describe("Renderizado basico", () => {
    it("debe renderizar un input", () => {
      render(<Input />);
      expect(screen.getByRole("textbox")).toBeInTheDocument();
    });

    it("debe tener data-slot input", () => {
      render(<Input />);
      expect(screen.getByRole("textbox")).toHaveAttribute("data-slot", "input");
    });

    it("debe aceptar placeholder", () => {
      render(<Input placeholder="Enter text" />);
      expect(screen.getByPlaceholderText("Enter text")).toBeInTheDocument();
    });

    it("debe aceptar value controlado", () => {
      render(<Input value="controlled value" onChange={() => {}} />);
      expect(screen.getByRole("textbox")).toHaveValue("controlled value");
    });

    it("debe aceptar defaultValue", () => {
      render(<Input defaultValue="default text" />);
      expect(screen.getByRole("textbox")).toHaveValue("default text");
    });
  });

  describe("Tipos de input", () => {
    it("debe renderizar tipo text por defecto", () => {
      render(<Input type="text" />);
      expect(screen.getByRole("textbox")).toHaveAttribute("type", "text");
    });

    it("debe renderizar tipo email", () => {
      render(<Input type="email" />);
      const input = document.querySelector('input[type="email"]');
      expect(input).toBeInTheDocument();
    });

    it("debe renderizar tipo password", () => {
      render(<Input type="password" />);
      const input = document.querySelector('input[type="password"]');
      expect(input).toBeInTheDocument();
    });

    it("debe renderizar tipo number", () => {
      render(<Input type="number" />);
      expect(screen.getByRole("spinbutton")).toBeInTheDocument();
    });

    it("debe renderizar tipo tel", () => {
      render(<Input type="tel" />);
      expect(screen.getByRole("textbox")).toHaveAttribute("type", "tel");
    });

    it("debe renderizar tipo search", () => {
      render(<Input type="search" />);
      expect(screen.getByRole("searchbox")).toBeInTheDocument();
    });
  });

  describe("Estados", () => {
    it("debe soportar estado disabled", () => {
      render(<Input disabled />);
      const input = screen.getByRole("textbox");
      expect(input).toBeDisabled();
      expect(input).toHaveClass("disabled:opacity-50");
    });

    it("debe soportar estado readOnly", () => {
      render(<Input readOnly value="read only" />);
      const input = screen.getByRole("textbox");
      expect(input).toHaveAttribute("readonly");
    });

    it("debe soportar estado required", () => {
      render(<Input required />);
      expect(screen.getByRole("textbox")).toBeRequired();
    });

    it("debe soportar aria-invalid para errores", () => {
      render(<Input aria-invalid="true" />);
      const input = screen.getByRole("textbox");
      expect(input).toHaveAttribute("aria-invalid", "true");
    });
  });

  describe("Eventos", () => {
    it("debe llamar onChange cuando el usuario escribe", async () => {
      const handleChange = jest.fn();
      render(<Input onChange={handleChange} />);

      await userEvent.type(screen.getByRole("textbox"), "hello");

      expect(handleChange).toHaveBeenCalled();
    });

    it("debe llamar onFocus cuando recibe foco", () => {
      const handleFocus = jest.fn();
      render(<Input onFocus={handleFocus} />);

      fireEvent.focus(screen.getByRole("textbox"));

      expect(handleFocus).toHaveBeenCalled();
    });

    it("debe llamar onBlur cuando pierde foco", () => {
      const handleBlur = jest.fn();
      render(<Input onBlur={handleBlur} />);

      const input = screen.getByRole("textbox");
      fireEvent.focus(input);
      fireEvent.blur(input);

      expect(handleBlur).toHaveBeenCalled();
    });

    it("debe llamar onKeyDown en teclas", async () => {
      const handleKeyDown = jest.fn();
      render(<Input onKeyDown={handleKeyDown} />);

      await userEvent.type(screen.getByRole("textbox"), "{Enter}");

      expect(handleKeyDown).toHaveBeenCalled();
    });
  });

  describe("Clases y estilos", () => {
    it("debe aceptar className adicional", () => {
      render(<Input className="custom-class" />);
      expect(screen.getByRole("textbox")).toHaveClass("custom-class");
    });

    it("debe tener clases base de estilos", () => {
      render(<Input />);
      const input = screen.getByRole("textbox");
      expect(input).toHaveClass("flex");
      expect(input).toHaveClass("h-9");
      expect(input).toHaveClass("w-full");
      expect(input).toHaveClass("rounded-md");
      expect(input).toHaveClass("border");
    });

    it("debe tener clases de focus", () => {
      render(<Input />);
      const input = screen.getByRole("textbox");
      expect(input).toHaveClass("focus-visible:border-ring");
    });
  });

  describe("Atributos HTML", () => {
    it("debe soportar id", () => {
      render(<Input id="my-input" />);
      expect(screen.getByRole("textbox")).toHaveAttribute("id", "my-input");
    });

    it("debe soportar name", () => {
      render(<Input name="email" />);
      expect(screen.getByRole("textbox")).toHaveAttribute("name", "email");
    });

    it("debe soportar minLength y maxLength", () => {
      render(<Input minLength={3} maxLength={10} />);
      const input = screen.getByRole("textbox");
      expect(input).toHaveAttribute("minlength", "3");
      expect(input).toHaveAttribute("maxlength", "10");
    });

    it("debe soportar pattern", () => {
      render(<Input pattern="[0-9]+" />);
      expect(screen.getByRole("textbox")).toHaveAttribute("pattern", "[0-9]+");
    });

    it("debe soportar autocomplete", () => {
      render(<Input autoComplete="email" />);
      expect(screen.getByRole("textbox")).toHaveAttribute("autocomplete", "email");
    });

    it("debe soportar data attributes", () => {
      render(<Input data-testid="custom-input" />);
      expect(screen.getByTestId("custom-input")).toBeInTheDocument();
    });
  });

  describe("Accesibilidad", () => {
    it("debe soportar aria-label", () => {
      render(<Input aria-label="Email input" />);
      expect(screen.getByRole("textbox")).toHaveAttribute("aria-label", "Email input");
    });

    it("debe soportar aria-describedby", () => {
      render(<Input aria-describedby="help-text" />);
      expect(screen.getByRole("textbox")).toHaveAttribute("aria-describedby", "help-text");
    });

    it("debe ser focusable", () => {
      render(<Input />);
      const input = screen.getByRole("textbox");
      input.focus();
      expect(document.activeElement).toBe(input);
    });
  });

  describe("Integracion con formularios", () => {
    it("debe poder ser usado en un formulario", () => {
      const handleSubmit = jest.fn((e) => e.preventDefault());

      render(
        <form onSubmit={handleSubmit}>
          <Input name="test" defaultValue="value" />
          <button type="submit">Submit</button>
        </form>
      );

      fireEvent.submit(screen.getByRole("button"));
      expect(handleSubmit).toHaveBeenCalled();
    });
  });
});

