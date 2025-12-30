/**
 * Tests unitarios para Card.tsx
 * Valida estructura, composicion y estilos
 */

import { render, screen } from "@testing-library/react";
import {
  Card,
  CardHeader,
  CardFooter,
  CardTitle,
  CardAction,
  CardDescription,
  CardContent,
} from "../card";

describe("Card", () => {
  describe("Card (contenedor principal)", () => {
    it("debe renderizar el contenedor", () => {
      render(<Card data-testid="card">Content</Card>);
      expect(screen.getByTestId("card")).toBeInTheDocument();
    });

    it("debe tener data-slot card", () => {
      render(<Card data-testid="card">Content</Card>);
      expect(screen.getByTestId("card")).toHaveAttribute("data-slot", "card");
    });

    it("debe tener clases base", () => {
      render(<Card data-testid="card">Content</Card>);
      const card = screen.getByTestId("card");
      expect(card).toHaveClass("bg-card");
      expect(card).toHaveClass("rounded-xl");
      expect(card).toHaveClass("border");
      expect(card).toHaveClass("shadow-sm");
    });

    it("debe renderizar children", () => {
      render(
        <Card>
          <span>Child content</span>
        </Card>
      );
      expect(screen.getByText("Child content")).toBeInTheDocument();
    });

    it("debe aceptar className adicional", () => {
      render(
        <Card data-testid="card" className="custom-class">
          Content
        </Card>
      );
      expect(screen.getByTestId("card")).toHaveClass("custom-class");
    });
  });

  describe("CardHeader", () => {
    it("debe renderizar el header", () => {
      render(<CardHeader data-testid="header">Header</CardHeader>);
      expect(screen.getByTestId("header")).toBeInTheDocument();
    });

    it("debe tener data-slot card-header", () => {
      render(<CardHeader data-testid="header">Header</CardHeader>);
      expect(screen.getByTestId("header")).toHaveAttribute("data-slot", "card-header");
    });

    it("debe tener padding horizontal", () => {
      render(<CardHeader data-testid="header">Header</CardHeader>);
      expect(screen.getByTestId("header")).toHaveClass("px-6");
    });

    it("debe aceptar className adicional", () => {
      render(
        <CardHeader data-testid="header" className="border-b">
          Header
        </CardHeader>
      );
      expect(screen.getByTestId("header")).toHaveClass("border-b");
    });
  });

  describe("CardTitle", () => {
    it("debe renderizar el titulo", () => {
      render(<CardTitle>Title Text</CardTitle>);
      expect(screen.getByText("Title Text")).toBeInTheDocument();
    });

    it("debe tener data-slot card-title", () => {
      render(<CardTitle data-testid="title">Title</CardTitle>);
      expect(screen.getByTestId("title")).toHaveAttribute("data-slot", "card-title");
    });

    it("debe tener font-semibold", () => {
      render(<CardTitle data-testid="title">Title</CardTitle>);
      expect(screen.getByTestId("title")).toHaveClass("font-semibold");
    });

    it("debe aceptar className adicional", () => {
      render(
        <CardTitle data-testid="title" className="text-xl">
          Title
        </CardTitle>
      );
      expect(screen.getByTestId("title")).toHaveClass("text-xl");
    });
  });

  describe("CardDescription", () => {
    it("debe renderizar la descripcion", () => {
      render(<CardDescription>Description text</CardDescription>);
      expect(screen.getByText("Description text")).toBeInTheDocument();
    });

    it("debe tener data-slot card-description", () => {
      render(<CardDescription data-testid="desc">Desc</CardDescription>);
      expect(screen.getByTestId("desc")).toHaveAttribute("data-slot", "card-description");
    });

    it("debe tener texto muted", () => {
      render(<CardDescription data-testid="desc">Desc</CardDescription>);
      expect(screen.getByTestId("desc")).toHaveClass("text-muted-foreground");
    });

    it("debe tener texto pequeno", () => {
      render(<CardDescription data-testid="desc">Desc</CardDescription>);
      expect(screen.getByTestId("desc")).toHaveClass("text-sm");
    });
  });

  describe("CardAction", () => {
    it("debe renderizar la accion", () => {
      render(
        <CardAction data-testid="action">
          <button>Action</button>
        </CardAction>
      );
      expect(screen.getByTestId("action")).toBeInTheDocument();
    });

    it("debe tener data-slot card-action", () => {
      render(<CardAction data-testid="action">Action</CardAction>);
      expect(screen.getByTestId("action")).toHaveAttribute("data-slot", "card-action");
    });

    it("debe posicionarse en la esquina", () => {
      render(<CardAction data-testid="action">Action</CardAction>);
      expect(screen.getByTestId("action")).toHaveClass("col-start-2");
      expect(screen.getByTestId("action")).toHaveClass("justify-self-end");
    });
  });

  describe("CardContent", () => {
    it("debe renderizar el contenido", () => {
      render(<CardContent data-testid="content">Content here</CardContent>);
      expect(screen.getByTestId("content")).toBeInTheDocument();
      expect(screen.getByText("Content here")).toBeInTheDocument();
    });

    it("debe tener data-slot card-content", () => {
      render(<CardContent data-testid="content">Content</CardContent>);
      expect(screen.getByTestId("content")).toHaveAttribute("data-slot", "card-content");
    });

    it("debe tener padding horizontal", () => {
      render(<CardContent data-testid="content">Content</CardContent>);
      expect(screen.getByTestId("content")).toHaveClass("px-6");
    });
  });

  describe("CardFooter", () => {
    it("debe renderizar el footer", () => {
      render(<CardFooter data-testid="footer">Footer</CardFooter>);
      expect(screen.getByTestId("footer")).toBeInTheDocument();
    });

    it("debe tener data-slot card-footer", () => {
      render(<CardFooter data-testid="footer">Footer</CardFooter>);
      expect(screen.getByTestId("footer")).toHaveAttribute("data-slot", "card-footer");
    });

    it("debe tener flex y items-center", () => {
      render(<CardFooter data-testid="footer">Footer</CardFooter>);
      expect(screen.getByTestId("footer")).toHaveClass("flex");
      expect(screen.getByTestId("footer")).toHaveClass("items-center");
    });

    it("debe tener padding horizontal", () => {
      render(<CardFooter data-testid="footer">Footer</CardFooter>);
      expect(screen.getByTestId("footer")).toHaveClass("px-6");
    });
  });

  describe("Composicion completa", () => {
    it("debe renderizar Card completa con todos los subcomponentes", () => {
      render(
        <Card data-testid="card">
          <CardHeader>
            <CardTitle data-testid="title">Card Title</CardTitle>
            <CardDescription data-testid="desc">Card description</CardDescription>
            <CardAction data-testid="action">
              <button>Action</button>
            </CardAction>
          </CardHeader>
          <CardContent data-testid="content">
            <p>Main content goes here</p>
          </CardContent>
          <CardFooter data-testid="footer">
            <button>Footer action</button>
          </CardFooter>
        </Card>
      );

      expect(screen.getByTestId("card")).toBeInTheDocument();
      expect(screen.getByTestId("title")).toHaveTextContent("Card Title");
      expect(screen.getByTestId("desc")).toHaveTextContent("Card description");
      expect(screen.getByTestId("action")).toBeInTheDocument();
      expect(screen.getByTestId("content")).toHaveTextContent("Main content goes here");
      expect(screen.getByTestId("footer")).toBeInTheDocument();
    });

    it("debe permitir multiples Card en la misma pagina", () => {
      render(
        <div>
          <Card data-testid="card-1">
            <CardContent>Card 1</CardContent>
          </Card>
          <Card data-testid="card-2">
            <CardContent>Card 2</CardContent>
          </Card>
        </div>
      );

      expect(screen.getByTestId("card-1")).toBeInTheDocument();
      expect(screen.getByTestId("card-2")).toBeInTheDocument();
    });
  });

  describe("Atributos HTML", () => {
    it("debe pasar atributos HTML a Card", () => {
      render(
        <Card id="my-card" role="article">
          Content
        </Card>
      );
      const card = screen.getByRole("article");
      expect(card).toHaveAttribute("id", "my-card");
    });

    it("debe pasar onClick a CardAction", () => {
      const handleClick = jest.fn();
      render(
        <CardAction data-testid="action" onClick={handleClick}>
          <span>Click me</span>
        </CardAction>
      );
      screen.getByTestId("action").click();
      expect(handleClick).toHaveBeenCalled();
    });
  });
});

