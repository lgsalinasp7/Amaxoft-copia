/**
 * Tests unitarios para tenant.schemas.ts
 * Valida schemas de tenant para operaciones CRUD
 */

import {
  tenantNameSchema,
  tenantSlugSchema,
  tenantNitSchema,
  createTenantSchema,
  updateTenantSchema,
  tenantFiltersSchema,
  tenantProvisioningSchema,
  tenantStatusChangeSchema,
  impersonateTenantSchema,
  TENANT_PLANS,
  TENANT_STATUSES,
} from "../tenant.schemas";

describe("tenant.schemas", () => {
  describe("tenantNameSchema", () => {
    it("debe validar nombre correcto", () => {
      expect(tenantNameSchema.parse("Mi Empresa SAS")).toBe("Mi Empresa SAS");
    });

    it("debe rechazar nombre muy corto", () => {
      expect(() => tenantNameSchema.parse("AB")).toThrow(
        "El nombre debe tener al menos 3 caracteres"
      );
    });

    it("debe rechazar nombre muy largo", () => {
      const longName = "a".repeat(101);
      expect(() => tenantNameSchema.parse(longName)).toThrow(
        "El nombre no puede exceder 100 caracteres"
      );
    });

    it("debe aceptar caracteres especiales permitidos", () => {
      expect(tenantNameSchema.parse("Empresa_1-Test.com")).toBe("Empresa_1-Test.com");
      expect(tenantNameSchema.parse("Compania Espanola")).toBe("Compania Espanola");
    });

    it("debe rechazar caracteres no permitidos", () => {
      expect(() => tenantNameSchema.parse("Empresa@Invalid")).toThrow();
      expect(() => tenantNameSchema.parse("Empresa#Test")).toThrow();
    });
  });

  describe("tenantSlugSchema", () => {
    it("debe validar slug correcto", () => {
      expect(tenantSlugSchema.parse("mi-empresa")).toBe("mi-empresa");
      expect(tenantSlugSchema.parse("empresa123")).toBe("empresa123");
    });

    it("debe rechazar slug muy corto", () => {
      expect(() => tenantSlugSchema.parse("ab")).toThrow(
        "El slug debe tener al menos 3 caracteres"
      );
    });

    it("debe rechazar slug muy largo", () => {
      const longSlug = "a".repeat(51);
      expect(() => tenantSlugSchema.parse(longSlug)).toThrow(
        "El slug no puede exceder 50 caracteres"
      );
    });

    it("debe rechazar mayusculas", () => {
      expect(() => tenantSlugSchema.parse("MiEmpresa")).toThrow();
    });

    it("debe rechazar espacios", () => {
      expect(() => tenantSlugSchema.parse("mi empresa")).toThrow();
    });

    it("debe rechazar guiones al inicio o final", () => {
      expect(() => tenantSlugSchema.parse("-empresa")).toThrow();
      expect(() => tenantSlugSchema.parse("empresa-")).toThrow();
    });
  });

  describe("tenantNitSchema", () => {
    it("debe validar NIT correcto", () => {
      expect(tenantNitSchema.parse("900123456-1")).toBe("900123456-1");
      expect(tenantNitSchema.parse("123456789")).toBe("123456789");
    });

    it("debe permitir undefined (opcional)", () => {
      expect(tenantNitSchema.parse(undefined)).toBeUndefined();
    });

    it("debe rechazar NIT muy corto", () => {
      expect(() => tenantNitSchema.parse("12345678")).toThrow(
        "El NIT debe tener al menos 9 caracteres"
      );
    });

    it("debe rechazar NIT muy largo", () => {
      expect(() => tenantNitSchema.parse("1234567890123")).toThrow(
        "El NIT no puede exceder 12 caracteres"
      );
    });

    it("debe rechazar letras", () => {
      expect(() => tenantNitSchema.parse("90012345A-1")).toThrow();
    });
  });

  describe("createTenantSchema", () => {
    const validInput = {
      userId: "clh1234567890abcdef12345",
      name: "Nueva Empresa",
      email: "empresa@test.com",
    };

    it("debe validar datos correctos minimos", () => {
      const result = createTenantSchema.parse(validInput);
      expect(result.name).toBe(validInput.name);
      expect(result.email).toBe(validInput.email);
      expect(result.plan).toBe("BASIC"); // default
    });

    it("debe validar datos completos", () => {
      const fullInput = {
        ...validInput,
        quotationId: "clh1234567890abcdef12346",
        orderId: "clh1234567890abcdef12347",
        nit: "900123456-1",
        phone: "3001234567",
        address: "Calle 123 #45-67",
        city: "Bogota",
        plan: "PRO" as const,
      };

      const result = createTenantSchema.parse(fullInput);
      expect(result.plan).toBe("PRO");
      expect(result.nit).toBe(fullInput.nit);
    });

    it("debe rechazar userId invalido", () => {
      expect(() =>
        createTenantSchema.parse({
          ...validInput,
          userId: "invalid",
        })
      ).toThrow("ID de usuario inválido");
    });

    it("debe rechazar email invalido", () => {
      expect(() =>
        createTenantSchema.parse({
          ...validInput,
          email: "invalid-email",
        })
      ).toThrow();
    });

    it("debe rechazar plan invalido", () => {
      expect(() =>
        createTenantSchema.parse({
          ...validInput,
          plan: "INVALID",
        })
      ).toThrow();
    });
  });

  describe("updateTenantSchema", () => {
    it("debe permitir actualizacion parcial", () => {
      const result = updateTenantSchema.parse({ name: "Nuevo Nombre" });
      expect(result.name).toBe("Nuevo Nombre");
    });

    it("debe validar maxUsers positivo", () => {
      const result = updateTenantSchema.parse({ maxUsers: 10 });
      expect(result.maxUsers).toBe(10);
    });

    it("debe rechazar maxUsers negativo", () => {
      expect(() => updateTenantSchema.parse({ maxUsers: -1 })).toThrow(
        "Máximo de usuarios debe ser positivo"
      );
    });

    it("debe validar maxOrdenes positivo", () => {
      const result = updateTenantSchema.parse({ maxOrdenes: 100 });
      expect(result.maxOrdenes).toBe(100);
    });

    it("debe validar status correcto", () => {
      expect(updateTenantSchema.parse({ status: "ACTIVE" }).status).toBe("ACTIVE");
      expect(updateTenantSchema.parse({ status: "SUSPENDED" }).status).toBe("SUSPENDED");
    });

    it("debe rechazar status invalido", () => {
      expect(() => updateTenantSchema.parse({ status: "INVALID" })).toThrow();
    });
  });

  describe("tenantFiltersSchema", () => {
    it("debe usar valores por defecto", () => {
      const result = tenantFiltersSchema.parse({});
      expect(result.page).toBe(1);
      expect(result.limit).toBe(10);
    });

    it("debe validar filtros correctos", () => {
      const result = tenantFiltersSchema.parse({
        status: "ACTIVE",
        plan: "PRO",
        search: "busqueda",
        page: 2,
        limit: 50,
      });

      expect(result.status).toBe("ACTIVE");
      expect(result.plan).toBe("PRO");
      expect(result.search).toBe("busqueda");
      expect(result.page).toBe(2);
      expect(result.limit).toBe(50);
    });

    it("debe rechazar limit mayor a 100", () => {
      expect(() => tenantFiltersSchema.parse({ limit: 101 })).toThrow();
    });

    it("debe coercionar strings a numeros", () => {
      const result = tenantFiltersSchema.parse({ page: "5", limit: "20" });
      expect(result.page).toBe(5);
      expect(result.limit).toBe(20);
    });
  });

  describe("tenantProvisioningSchema", () => {
    it("debe validar datos correctos", () => {
      const result = tenantProvisioningSchema.parse({
        branchId: "branch-123",
        connectionUrl: "https://db.example.com/tenant",
      });

      expect(result.branchId).toBe("branch-123");
      expect(result.connectionUrl).toBe("https://db.example.com/tenant");
    });

    it("debe rechazar branchId vacio", () => {
      expect(() =>
        tenantProvisioningSchema.parse({
          branchId: "",
          connectionUrl: "https://db.example.com",
        })
      ).toThrow("Branch ID es requerido");
    });

    it("debe rechazar URL invalida", () => {
      expect(() =>
        tenantProvisioningSchema.parse({
          branchId: "branch-123",
          connectionUrl: "not-a-url",
        })
      ).toThrow("URL de conexión inválida");
    });
  });

  describe("tenantStatusChangeSchema", () => {
    it("debe validar cambio a ACTIVE", () => {
      const result = tenantStatusChangeSchema.parse({ status: "ACTIVE" });
      expect(result.status).toBe("ACTIVE");
    });

    it("debe validar cambio a SUSPENDED con razon", () => {
      const result = tenantStatusChangeSchema.parse({
        status: "SUSPENDED",
        reason: "Falta de pago",
      });

      expect(result.status).toBe("SUSPENDED");
      expect(result.reason).toBe("Falta de pago");
    });

    it("debe rechazar razon muy larga", () => {
      expect(() =>
        tenantStatusChangeSchema.parse({
          status: "SUSPENDED",
          reason: "a".repeat(501),
        })
      ).toThrow("La razón no puede exceder 500 caracteres");
    });

    it("debe rechazar status invalidos", () => {
      expect(() => tenantStatusChangeSchema.parse({ status: "PENDING" })).toThrow();
      expect(() => tenantStatusChangeSchema.parse({ status: "CANCELLED" })).toThrow();
    });
  });

  describe("impersonateTenantSchema", () => {
    it("debe validar con valores por defecto", () => {
      const result = impersonateTenantSchema.parse({
        tenantId: "clh1234567890abcdef12345",
      });

      expect(result.duration).toBe(60); // default
    });

    it("debe validar duracion personalizada", () => {
      const result = impersonateTenantSchema.parse({
        tenantId: "clh1234567890abcdef12345",
        duration: 120,
      });

      expect(result.duration).toBe(120);
    });

    it("debe rechazar tenantId invalido", () => {
      expect(() => impersonateTenantSchema.parse({ tenantId: "invalid" })).toThrow(
        "ID de tenant inválido"
      );
    });

    it("debe rechazar duracion mayor a 24 horas", () => {
      expect(() =>
        impersonateTenantSchema.parse({
          tenantId: "clh1234567890abcdef12345",
          duration: 24 * 60 + 1, // 1441 minutos
        })
      ).toThrow("Duración máxima es 24 horas");
    });

    it("debe coercionar string a numero para duracion", () => {
      const result = impersonateTenantSchema.parse({
        tenantId: "clh1234567890abcdef12345",
        duration: "30",
      });

      expect(result.duration).toBe(30);
    });
  });

  describe("Constantes", () => {
    it("TENANT_PLANS debe tener los planes correctos", () => {
      expect(TENANT_PLANS).toContain("BASIC");
      expect(TENANT_PLANS).toContain("PRO");
      expect(TENANT_PLANS).toContain("ENTERPRISE");
      expect(TENANT_PLANS.length).toBe(3);
    });

    it("TENANT_STATUSES debe tener los estados correctos", () => {
      expect(TENANT_STATUSES).toContain("PENDING");
      expect(TENANT_STATUSES).toContain("ACTIVE");
      expect(TENANT_STATUSES).toContain("SUSPENDED");
      expect(TENANT_STATUSES).toContain("CANCELLED");
      expect(TENANT_STATUSES.length).toBe(4);
    });
  });
});

