/**
 * Tests unitarios para errors.ts
 * Valida clases de error personalizadas y helper createError
 */

import {
  AppError,
  ValidationError,
  UnauthorizedError,
  ForbiddenError,
  NotFoundError,
  ConflictError,
  RateLimitError,
  InternalServerError,
  ErrorCode,
  createError,
} from "../errors";

describe("errors", () => {
  describe("ErrorCode enum", () => {
    it("debe tener codigos de validacion", () => {
      expect(ErrorCode.VALIDATION_ERROR).toBe("VALIDATION_ERROR");
      expect(ErrorCode.INVALID_INPUT).toBe("INVALID_INPUT");
      expect(ErrorCode.MISSING_REQUIRED_FIELD).toBe("MISSING_REQUIRED_FIELD");
    });

    it("debe tener codigos de autenticacion", () => {
      expect(ErrorCode.UNAUTHORIZED).toBe("UNAUTHORIZED");
      expect(ErrorCode.INVALID_CREDENTIALS).toBe("INVALID_CREDENTIALS");
      expect(ErrorCode.TOKEN_EXPIRED).toBe("TOKEN_EXPIRED");
    });

    it("debe tener codigos de autorizacion", () => {
      expect(ErrorCode.FORBIDDEN).toBe("FORBIDDEN");
      expect(ErrorCode.INSUFFICIENT_PERMISSIONS).toBe("INSUFFICIENT_PERMISSIONS");
    });

    it("debe tener codigos de no encontrado", () => {
      expect(ErrorCode.NOT_FOUND).toBe("NOT_FOUND");
      expect(ErrorCode.USER_NOT_FOUND).toBe("USER_NOT_FOUND");
      expect(ErrorCode.QUOTATION_NOT_FOUND).toBe("QUOTATION_NOT_FOUND");
    });

    it("debe tener codigos de conflicto", () => {
      expect(ErrorCode.DUPLICATE_ENTRY).toBe("DUPLICATE_ENTRY");
      expect(ErrorCode.EMAIL_EXISTS).toBe("EMAIL_EXISTS");
      expect(ErrorCode.SKU_EXISTS).toBe("SKU_EXISTS");
    });

    it("debe tener codigos de servidor", () => {
      expect(ErrorCode.INTERNAL_ERROR).toBe("INTERNAL_ERROR");
      expect(ErrorCode.DATABASE_ERROR).toBe("DATABASE_ERROR");
      expect(ErrorCode.EMAIL_SERVICE_ERROR).toBe("EMAIL_SERVICE_ERROR");
    });
  });

  describe("AppError (clase base)", () => {
    it("debe crear instancia con todos los campos", () => {
      const error = new AppError("Test error", 400, ErrorCode.VALIDATION_ERROR, {
        field: "test",
      });

      expect(error.message).toBe("Test error");
      expect(error.statusCode).toBe(400);
      expect(error.errorCode).toBe(ErrorCode.VALIDATION_ERROR);
      expect(error.details).toEqual({ field: "test" });
    });

    it("debe extender Error", () => {
      const error = new AppError("Test", 500, ErrorCode.INTERNAL_ERROR);
      expect(error instanceof Error).toBe(true);
    });

    it("debe tener nombre correcto", () => {
      const error = new AppError("Test", 500, ErrorCode.INTERNAL_ERROR);
      expect(error.name).toBe("AppError");
    });

    it("debe tener stack trace", () => {
      const error = new AppError("Test", 500, ErrorCode.INTERNAL_ERROR);
      expect(error.stack).toBeDefined();
    });
  });

  describe("ValidationError", () => {
    it("debe crear error con status 400", () => {
      const error = new ValidationError("Datos invalidos");
      expect(error.statusCode).toBe(400);
    });

    it("debe usar codigo VALIDATION_ERROR por defecto", () => {
      const error = new ValidationError("Test");
      expect(error.errorCode).toBe(ErrorCode.VALIDATION_ERROR);
    });

    it("debe aceptar detalles opcionales", () => {
      const details = { field: "email", message: "formato invalido" };
      const error = new ValidationError("Error de validacion", details);
      expect(error.details).toEqual(details);
    });

    it("debe tener nombre correcto", () => {
      const error = new ValidationError("Test");
      expect(error.name).toBe("ValidationError");
    });
  });

  describe("UnauthorizedError", () => {
    it("debe crear error con status 401", () => {
      const error = new UnauthorizedError();
      expect(error.statusCode).toBe(401);
    });

    it("debe usar mensaje por defecto 'No autorizado'", () => {
      const error = new UnauthorizedError();
      expect(error.message).toBe("No autorizado");
    });

    it("debe aceptar mensaje personalizado", () => {
      const error = new UnauthorizedError("Credenciales invalidas");
      expect(error.message).toBe("Credenciales invalidas");
    });

    it("debe aceptar codigo de error personalizado", () => {
      const error = new UnauthorizedError("Token expirado", ErrorCode.TOKEN_EXPIRED);
      expect(error.errorCode).toBe(ErrorCode.TOKEN_EXPIRED);
    });

    it("debe tener nombre correcto", () => {
      const error = new UnauthorizedError();
      expect(error.name).toBe("UnauthorizedError");
    });
  });

  describe("ForbiddenError", () => {
    it("debe crear error con status 403", () => {
      const error = new ForbiddenError();
      expect(error.statusCode).toBe(403);
    });

    it("debe usar mensaje por defecto 'Acceso denegado'", () => {
      const error = new ForbiddenError();
      expect(error.message).toBe("Acceso denegado");
    });

    it("debe aceptar codigo de error personalizado", () => {
      const error = new ForbiddenError("Sin permisos", ErrorCode.INSUFFICIENT_PERMISSIONS);
      expect(error.errorCode).toBe(ErrorCode.INSUFFICIENT_PERMISSIONS);
    });

    it("debe tener nombre correcto", () => {
      const error = new ForbiddenError();
      expect(error.name).toBe("ForbiddenError");
    });
  });

  describe("NotFoundError", () => {
    it("debe crear error con status 404", () => {
      const error = new NotFoundError();
      expect(error.statusCode).toBe(404);
    });

    it("debe usar mensaje por defecto 'Recurso no encontrado'", () => {
      const error = new NotFoundError();
      expect(error.message).toBe("Recurso no encontrado");
    });

    it("debe generar mensaje con nombre del recurso", () => {
      const error = new NotFoundError("Usuario");
      expect(error.message).toBe("Usuario no encontrado");
    });

    it("debe aceptar codigo de error personalizado", () => {
      const error = new NotFoundError("Usuario", ErrorCode.USER_NOT_FOUND);
      expect(error.errorCode).toBe(ErrorCode.USER_NOT_FOUND);
    });

    it("debe tener nombre correcto", () => {
      const error = new NotFoundError();
      expect(error.name).toBe("NotFoundError");
    });
  });

  describe("ConflictError", () => {
    it("debe crear error con status 409", () => {
      const error = new ConflictError("Email duplicado");
      expect(error.statusCode).toBe(409);
    });

    it("debe usar codigo DUPLICATE_ENTRY por defecto", () => {
      const error = new ConflictError("Test");
      expect(error.errorCode).toBe(ErrorCode.DUPLICATE_ENTRY);
    });

    it("debe aceptar codigo de error personalizado", () => {
      const error = new ConflictError("Email ya existe", ErrorCode.EMAIL_EXISTS);
      expect(error.errorCode).toBe(ErrorCode.EMAIL_EXISTS);
    });

    it("debe tener nombre correcto", () => {
      const error = new ConflictError("Test");
      expect(error.name).toBe("ConflictError");
    });
  });

  describe("RateLimitError", () => {
    it("debe crear error con status 429", () => {
      const error = new RateLimitError();
      expect(error.statusCode).toBe(429);
    });

    it("debe usar mensaje por defecto 'Demasiadas solicitudes'", () => {
      const error = new RateLimitError();
      expect(error.message).toBe("Demasiadas solicitudes");
    });

    it("debe usar codigo RATE_LIMIT_EXCEEDED", () => {
      const error = new RateLimitError();
      expect(error.errorCode).toBe(ErrorCode.RATE_LIMIT_EXCEEDED);
    });

    it("debe tener nombre correcto", () => {
      const error = new RateLimitError();
      expect(error.name).toBe("RateLimitError");
    });
  });

  describe("InternalServerError", () => {
    it("debe crear error con status 500", () => {
      const error = new InternalServerError();
      expect(error.statusCode).toBe(500);
    });

    it("debe usar mensaje por defecto 'Error interno del servidor'", () => {
      const error = new InternalServerError();
      expect(error.message).toBe("Error interno del servidor");
    });

    it("debe aceptar codigo de error personalizado", () => {
      const error = new InternalServerError("Error de BD", ErrorCode.DATABASE_ERROR);
      expect(error.errorCode).toBe(ErrorCode.DATABASE_ERROR);
    });

    it("debe tener nombre correcto", () => {
      const error = new InternalServerError();
      expect(error.name).toBe("InternalServerError");
    });
  });

  describe("createError helper", () => {
    describe("createError.validation", () => {
      it("debe crear ValidationError", () => {
        const error = createError.validation("Campo requerido");
        expect(error instanceof ValidationError).toBe(true);
        expect(error.statusCode).toBe(400);
      });

      it("debe aceptar detalles", () => {
        const error = createError.validation("Error", { fields: ["email"] });
        expect(error.details).toEqual({ fields: ["email"] });
      });
    });

    describe("createError.unauthorized", () => {
      it("debe crear UnauthorizedError", () => {
        const error = createError.unauthorized();
        expect(error instanceof UnauthorizedError).toBe(true);
        expect(error.statusCode).toBe(401);
      });

      it("debe aceptar mensaje y codigo", () => {
        const error = createError.unauthorized("Token invalido", ErrorCode.TOKEN_INVALID);
        expect(error.message).toBe("Token invalido");
        expect(error.errorCode).toBe(ErrorCode.TOKEN_INVALID);
      });
    });

    describe("createError.forbidden", () => {
      it("debe crear ForbiddenError", () => {
        const error = createError.forbidden();
        expect(error instanceof ForbiddenError).toBe(true);
        expect(error.statusCode).toBe(403);
      });

      it("debe aceptar mensaje y codigo", () => {
        const error = createError.forbidden("Sin acceso", ErrorCode.ROLE_NOT_ALLOWED);
        expect(error.message).toBe("Sin acceso");
        expect(error.errorCode).toBe(ErrorCode.ROLE_NOT_ALLOWED);
      });
    });

    describe("createError.notFound", () => {
      it("debe crear NotFoundError", () => {
        const error = createError.notFound();
        expect(error instanceof NotFoundError).toBe(true);
        expect(error.statusCode).toBe(404);
      });

      it("debe generar mensaje con recurso", () => {
        const error = createError.notFound("Producto");
        expect(error.message).toBe("Producto no encontrado");
      });

      it("debe aceptar codigo personalizado", () => {
        const error = createError.notFound("Producto", ErrorCode.PRODUCT_NOT_FOUND);
        expect(error.errorCode).toBe(ErrorCode.PRODUCT_NOT_FOUND);
      });
    });

    describe("createError.conflict", () => {
      it("debe crear ConflictError", () => {
        const error = createError.conflict("Duplicado");
        expect(error instanceof ConflictError).toBe(true);
        expect(error.statusCode).toBe(409);
      });

      it("debe aceptar codigo personalizado", () => {
        const error = createError.conflict("SKU existe", ErrorCode.SKU_EXISTS);
        expect(error.errorCode).toBe(ErrorCode.SKU_EXISTS);
      });
    });

    describe("createError.rateLimit", () => {
      it("debe crear RateLimitError", () => {
        const error = createError.rateLimit();
        expect(error instanceof RateLimitError).toBe(true);
        expect(error.statusCode).toBe(429);
      });
    });

    describe("createError.internal", () => {
      it("debe crear InternalServerError", () => {
        const error = createError.internal();
        expect(error instanceof InternalServerError).toBe(true);
        expect(error.statusCode).toBe(500);
      });

      it("debe aceptar mensaje y codigo", () => {
        const error = createError.internal("Error de DB", ErrorCode.DATABASE_ERROR);
        expect(error.message).toBe("Error de DB");
        expect(error.errorCode).toBe(ErrorCode.DATABASE_ERROR);
      });
    });
  });

  describe("Herencia y polimorfismo", () => {
    it("todos los errores deben extender AppError", () => {
      const errors = [
        new ValidationError("test"),
        new UnauthorizedError(),
        new ForbiddenError(),
        new NotFoundError(),
        new ConflictError("test"),
        new RateLimitError(),
        new InternalServerError(),
      ];

      errors.forEach((error) => {
        expect(error instanceof AppError).toBe(true);
        expect(error instanceof Error).toBe(true);
      });
    });

    it("errores pueden ser atrapados como AppError", () => {
      const throwValidation = () => {
        throw new ValidationError("test");
      };

      expect(throwValidation).toThrow(AppError);
    });
  });
});

