/**
 * Tests unitarios para error-handler.ts
 * Valida el handler centralizado de errores para APIs
 */

import { ZodError, z } from "zod";

// Mock de NextResponse ANTES de importar el modulo
jest.mock("next/server", () => ({
  NextResponse: {
    json: jest.fn((data, init) => ({
      status: init?.status || 200,
      json: async () => data,
    })),
  },
}));

// Mock de Prisma errors
jest.mock("@prisma/client", () => ({
  Prisma: {
    PrismaClientKnownRequestError: class extends Error {
      code: string;
      meta?: object;
      clientVersion: string;
      constructor(message: string, opts: { code: string; meta?: object; clientVersion?: string }) {
        super(message);
        this.code = opts.code;
        this.meta = opts.meta;
        this.clientVersion = opts.clientVersion || "5.0.0";
        this.name = "PrismaClientKnownRequestError";
      }
    },
    PrismaClientUnknownRequestError: class extends Error {
      clientVersion: string;
      constructor(message: string, opts?: { clientVersion?: string }) {
        super(message);
        this.clientVersion = opts?.clientVersion || "5.0.0";
        this.name = "PrismaClientUnknownRequestError";
      }
    },
    PrismaClientValidationError: class extends Error {
      clientVersion: string;
      constructor(message: string, opts?: { clientVersion?: string }) {
        super(message);
        this.clientVersion = opts?.clientVersion || "5.0.0";
        this.name = "PrismaClientValidationError";
      }
    },
  },
}));

// Mock del logger para evitar logs en tests
jest.mock("../logger", () => ({
  logger: {
    error: jest.fn(),
    warn: jest.fn(),
    info: jest.fn(),
    debug: jest.fn(),
  },
}));

import { handleApiError, isCriticalError, ApiErrorResponse } from "../error-handler";
import {
  ValidationError,
  UnauthorizedError,
  ForbiddenError,
  NotFoundError,
  ConflictError,
  InternalServerError,
  ErrorCode,
  createError,
} from "../errors";
import { Prisma } from "@prisma/client";

describe("error-handler", () => {
  describe("handleApiError", () => {
    describe("Errores de aplicacion (AppError)", () => {
      it("debe manejar ValidationError", async () => {
        const error = new ValidationError("Campo requerido", { field: "email" });
        const response = handleApiError(error);
        const body = (await response.json()) as ApiErrorResponse;

        expect(response.status).toBe(400);
        expect(body.success).toBe(false);
        expect(body.error).toBe("Campo requerido");
        expect(body.errorCode).toBe(ErrorCode.VALIDATION_ERROR);
      });

      it("debe manejar UnauthorizedError", async () => {
        const error = new UnauthorizedError("Token invalido");
        const response = handleApiError(error);
        const body = (await response.json()) as ApiErrorResponse;

        expect(response.status).toBe(401);
        expect(body.error).toBe("Token invalido");
      });

      it("debe manejar ForbiddenError", async () => {
        const error = new ForbiddenError("Sin permisos");
        const response = handleApiError(error);
        const body = (await response.json()) as ApiErrorResponse;

        expect(response.status).toBe(403);
        expect(body.error).toBe("Sin permisos");
      });

      it("debe manejar NotFoundError", async () => {
        const error = new NotFoundError("Usuario");
        const response = handleApiError(error);
        const body = (await response.json()) as ApiErrorResponse;

        expect(response.status).toBe(404);
        expect(body.error).toBe("Usuario no encontrado");
      });

      it("debe manejar ConflictError", async () => {
        const error = new ConflictError("Email duplicado", ErrorCode.EMAIL_EXISTS);
        const response = handleApiError(error);
        const body = (await response.json()) as ApiErrorResponse;

        expect(response.status).toBe(409);
        expect(body.errorCode).toBe(ErrorCode.EMAIL_EXISTS);
      });

      it("debe manejar InternalServerError", async () => {
        const error = new InternalServerError("Error de base de datos");
        const response = handleApiError(error);
        const body = (await response.json()) as ApiErrorResponse;

        expect(response.status).toBe(500);
        expect(body.error).toBe("Error de base de datos");
      });
    });

    describe("Errores de Zod", () => {
      it("debe manejar ZodError simple", async () => {
        const schema = z.object({
          email: z.string().email(),
        });

        let zodError: ZodError | null = null;
        try {
          schema.parse({ email: "invalid" });
        } catch (e) {
          zodError = e as ZodError;
        }

        expect(zodError).not.toBeNull();

        const response = handleApiError(zodError!);
        const body = (await response.json()) as ApiErrorResponse;

        expect(response.status).toBe(400);
        expect(body.errorCode).toBe(ErrorCode.VALIDATION_ERROR);
        expect(body.error).toContain("email");
      });

      it("debe manejar ZodError con multiples campos", async () => {
        const schema = z.object({
          email: z.string().email(),
          name: z.string().min(2),
        });

        let zodError: ZodError | null = null;
        try {
          schema.parse({ email: "x", name: "" });
        } catch (e) {
          zodError = e as ZodError;
        }

        const response = handleApiError(zodError!);
        const body = (await response.json()) as ApiErrorResponse;

        expect(response.status).toBe(400);
        expect(body.error).toContain("email");
        expect(body.error).toContain("name");
      });

      it("debe incluir detalles de validacion", async () => {
        const schema = z.object({
          email: z.string().email("Email invalido"),
        });

        let zodError: ZodError | null = null;
        try {
          schema.parse({ email: "bad" });
        } catch (e) {
          zodError = e as ZodError;
        }

        const response = handleApiError(zodError!);
        const body = (await response.json()) as ApiErrorResponse;

        expect(body.details).toBeDefined();
        expect(Array.isArray(body.details)).toBe(true);
      });
    });

    describe("Errores de Prisma", () => {
      it("debe manejar P2002 (unique constraint) con campo email", async () => {
        const error = new Prisma.PrismaClientKnownRequestError("Unique constraint failed", {
          code: "P2002",
          meta: { target: ["email"] },
          clientVersion: "5.0.0",
        });

        const response = handleApiError(error);
        const body = (await response.json()) as ApiErrorResponse;

        expect(response.status).toBe(409);
        expect(body.errorCode).toBe(ErrorCode.EMAIL_EXISTS);
        expect(body.error).toContain("email");
      });

      it("debe manejar P2002 (unique constraint) con campo sku", async () => {
        const error = new Prisma.PrismaClientKnownRequestError("Unique constraint failed", {
          code: "P2002",
          meta: { target: ["sku"] },
          clientVersion: "5.0.0",
        });

        const response = handleApiError(error);
        const body = (await response.json()) as ApiErrorResponse;

        expect(response.status).toBe(409);
        expect(body.errorCode).toBe(ErrorCode.SKU_EXISTS);
      });

      it("debe manejar P2002 (unique constraint) con campo generico", async () => {
        const error = new Prisma.PrismaClientKnownRequestError("Unique constraint failed", {
          code: "P2002",
          meta: { target: ["customField"] },
          clientVersion: "5.0.0",
        });

        const response = handleApiError(error);
        const body = (await response.json()) as ApiErrorResponse;

        expect(response.status).toBe(409);
        expect(body.errorCode).toBe(ErrorCode.DUPLICATE_ENTRY);
      });

      it("debe manejar P2025 (record not found)", async () => {
        const error = new Prisma.PrismaClientKnownRequestError("Record not found", {
          code: "P2025",
          clientVersion: "5.0.0",
        });

        const response = handleApiError(error);
        const body = (await response.json()) as ApiErrorResponse;

        expect(response.status).toBe(404);
        expect(body.error).toContain("no encontrado");
      });

      it("debe manejar P2003 (foreign key constraint)", async () => {
        const error = new Prisma.PrismaClientKnownRequestError("Foreign key constraint failed", {
          code: "P2003",
          clientVersion: "5.0.0",
        });

        const response = handleApiError(error);
        const body = (await response.json()) as ApiErrorResponse;

        expect(response.status).toBe(400);
        expect(body.error).toContain("relacionado");
      });

      it("debe manejar PrismaClientUnknownRequestError", async () => {
        const error = new Prisma.PrismaClientUnknownRequestError("Unknown error", {
          clientVersion: "5.0.0",
        });

        const response = handleApiError(error);
        const body = (await response.json()) as ApiErrorResponse;

        expect(response.status).toBe(500);
        expect(body.errorCode).toBe(ErrorCode.DATABASE_ERROR);
      });

      it("debe manejar PrismaClientValidationError", async () => {
        const error = new Prisma.PrismaClientValidationError("Validation error", {
          clientVersion: "5.0.0",
        });

        const response = handleApiError(error);
        const body = (await response.json()) as ApiErrorResponse;

        expect(response.status).toBe(400);
        expect(body.error).toContain("validación"); // Con tilde
      });
    });

    describe("Errores genericos de JavaScript", () => {
      it("debe manejar Error generico", async () => {
        const error = new Error("Algo salio mal");
        const response = handleApiError(error);
        const body = (await response.json()) as ApiErrorResponse;

        expect(response.status).toBe(500);
        expect(body.error).toBe("Algo salio mal");
      });

      it("debe detectar errores de autenticacion por mensaje", async () => {
        const error = new Error("Unauthorized access");
        const response = handleApiError(error);
        const body = (await response.json()) as ApiErrorResponse;

        expect(response.status).toBe(401);
      });

      it("debe detectar errores de no encontrado por mensaje", async () => {
        // El handler detecta "Not found" o "no encontrado" en el mensaje
        const error = new Error("Not found");
        const response = handleApiError(error);
        const body = (await response.json()) as ApiErrorResponse;

        expect(response.status).toBe(404);
      });

      it("debe detectar errores de duplicado por mensaje", async () => {
        const error = new Error("Duplicate entry found");
        const response = handleApiError(error);
        const body = (await response.json()) as ApiErrorResponse;

        expect(response.status).toBe(409);
      });

      it("debe manejar error sin mensaje", async () => {
        const error = new Error();
        const response = handleApiError(error);
        const body = (await response.json()) as ApiErrorResponse;

        expect(response.status).toBe(500);
        expect(body.error).toContain("Error interno");
      });
    });

    describe("Errores desconocidos", () => {
      it("debe manejar null", async () => {
        const response = handleApiError(null);
        const body = (await response.json()) as ApiErrorResponse;

        expect(response.status).toBe(500);
        expect(body.errorCode).toBe(ErrorCode.INTERNAL_ERROR);
      });

      it("debe manejar undefined", async () => {
        const response = handleApiError(undefined);
        const body = (await response.json()) as ApiErrorResponse;

        expect(response.status).toBe(500);
      });

      it("debe manejar string", async () => {
        const response = handleApiError("Error string");
        const body = (await response.json()) as ApiErrorResponse;

        expect(response.status).toBe(500);
      });

      it("debe manejar numero", async () => {
        const response = handleApiError(500);
        const body = (await response.json()) as ApiErrorResponse;

        expect(response.status).toBe(500);
      });

      it("debe manejar objeto", async () => {
        const response = handleApiError({ code: "CUSTOM", message: "test" });
        const body = (await response.json()) as ApiErrorResponse;

        expect(response.status).toBe(500);
      });
    });

    describe("Formato de respuesta", () => {
      it("debe tener estructura estandarizada", async () => {
        const error = new ValidationError("Test");
        const response = handleApiError(error);
        const body = (await response.json()) as ApiErrorResponse;

        expect(body).toHaveProperty("success", false);
        expect(body).toHaveProperty("error");
        expect(body).toHaveProperty("errorCode");
        expect(body).toHaveProperty("statusCode");
      });

      it("debe incluir statusCode en el body", async () => {
        const error = new NotFoundError("Test");
        const response = handleApiError(error);
        const body = (await response.json()) as ApiErrorResponse;

        expect(body.statusCode).toBe(404);
        expect(response.status).toBe(404);
      });
    });
  });

  describe("isCriticalError", () => {
    it("debe retornar true para errores 500+", () => {
      expect(isCriticalError(500, ErrorCode.INTERNAL_ERROR)).toBe(true);
      expect(isCriticalError(502, ErrorCode.INTERNAL_ERROR)).toBe(true);
      expect(isCriticalError(503, ErrorCode.INTERNAL_ERROR)).toBe(true);
    });

    it("debe retornar true para errores de servicio externo", () => {
      expect(isCriticalError(400, ErrorCode.EXTERNAL_SERVICE_ERROR)).toBe(true);
    });

    it("debe retornar true para errores de base de datos", () => {
      expect(isCriticalError(400, ErrorCode.DATABASE_ERROR)).toBe(true);
    });

    it("debe retornar true para errores de servicio de email", () => {
      expect(isCriticalError(400, ErrorCode.EMAIL_SERVICE_ERROR)).toBe(true);
    });

    it("debe retornar true para errores de servicio de pago", () => {
      expect(isCriticalError(400, ErrorCode.PAYMENT_SERVICE_ERROR)).toBe(true);
    });

    it("debe retornar false para errores de validacion simples", () => {
      expect(isCriticalError(400, ErrorCode.VALIDATION_ERROR)).toBe(false);
    });

    it("debe retornar false para errores de autenticacion", () => {
      expect(isCriticalError(401, ErrorCode.UNAUTHORIZED)).toBe(false);
    });

    it("debe retornar false para errores de no encontrado", () => {
      expect(isCriticalError(404, ErrorCode.NOT_FOUND)).toBe(false);
    });

    it("debe retornar false para errores de conflicto", () => {
      expect(isCriticalError(409, ErrorCode.DUPLICATE_ENTRY)).toBe(false);
    });
  });

  describe("Integracion con createError", () => {
    it("createError.validation debe ser manejado correctamente", async () => {
      const error = createError.validation("Campo invalido");
      const response = handleApiError(error);
      const body = (await response.json()) as ApiErrorResponse;

      expect(response.status).toBe(400);
      expect(body.errorCode).toBe(ErrorCode.VALIDATION_ERROR);
    });

    it("createError.notFound debe ser manejado correctamente", async () => {
      const error = createError.notFound("Producto", ErrorCode.PRODUCT_NOT_FOUND);
      const response = handleApiError(error);
      const body = (await response.json()) as ApiErrorResponse;

      expect(response.status).toBe(404);
      expect(body.errorCode).toBe(ErrorCode.PRODUCT_NOT_FOUND);
    });

    it("createError.conflict debe ser manejado correctamente", async () => {
      const error = createError.conflict("Email duplicado", ErrorCode.EMAIL_EXISTS);
      const response = handleApiError(error);
      const body = (await response.json()) as ApiErrorResponse;

      expect(response.status).toBe(409);
      expect(body.errorCode).toBe(ErrorCode.EMAIL_EXISTS);
    });
  });
});
