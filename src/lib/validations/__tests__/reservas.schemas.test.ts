/**
 * Tests para los schemas de validación de Reservas
 */
import {
  createReservaSchema,
  updateReservaSchema,
  updateEstadoReservaSchema,
  createReservaHistoricaSchema,
  createNovedadSchema,
  calcularPlatoSchema,
  createMotivoReservaSchema,
} from "../reservas.schemas";

describe("Reservas Validation Schemas", () => {
  describe("createReservaSchema", () => {
    it("should validate a valid mesa reservation", () => {
      const validData = {
        tipoReserva: "MESA",
        nombreResponsable: "Juan Pérez",
        telefonoResponsable: "3001234567",
        fecha: new Date("2024-02-15"),
        horaInicio: "19:30",
        numeroPersonas: 4,
      };

      const result = createReservaSchema.safeParse(validData);
      expect(result.success).toBe(true);
    });

    it("should validate a valid evento reservation", () => {
      const validData = {
        tipoReserva: "EVENTO",
        nombreResponsable: "Empresa ABC",
        telefonoResponsable: "6017654321",
        emailResponsable: "empresa@abc.com",
        nitEmpresa: "900123456-7",
        nombreEmpresa: "Empresa ABC S.A.S",
        fecha: new Date("2024-03-01"),
        horaInicio: "20:00",
        duracionMinutos: 180,
        numeroPersonas: 50,
        motivoId: "clxxx123456789",
        musicaEnVivo: true,
        dj: false,
        decoracion: "Globos y serpentinas",
      };

      const result = createReservaSchema.safeParse(validData);
      expect(result.success).toBe(true);
    });

    it("should fail with invalid phone number", () => {
      const invalidData = {
        tipoReserva: "MESA",
        nombreResponsable: "Juan",
        telefonoResponsable: "123", // Very short
        fecha: new Date(),
        horaInicio: "19:30",
        numeroPersonas: 2,
      };

      const result = createReservaSchema.safeParse(invalidData);
      expect(result.success).toBe(false);
      if (!result.success) {
        expect(result.error.issues[0].path).toContain("telefonoResponsable");
      }
    });

    it("should fail with invalid time format", () => {
      const invalidData = {
        tipoReserva: "MESA",
        nombreResponsable: "Juan Pérez",
        telefonoResponsable: "3001234567",
        fecha: new Date(),
        horaInicio: "25:00", // Invalid hour
        numeroPersonas: 2,
      };

      const result = createReservaSchema.safeParse(invalidData);
      expect(result.success).toBe(false);
    });

    it("should fail with zero persons", () => {
      const invalidData = {
        tipoReserva: "MESA",
        nombreResponsable: "Juan Pérez",
        telefonoResponsable: "3001234567",
        fecha: new Date(),
        horaInicio: "19:30",
        numeroPersonas: 0, // Must be at least 1
      };

      const result = createReservaSchema.safeParse(invalidData);
      expect(result.success).toBe(false);
    });
  });

  describe("updateEstadoReservaSchema", () => {
    it("should validate valid state change", () => {
      const validData = {
        estado: "CONFIRMADO",
      };

      const result = updateEstadoReservaSchema.safeParse(validData);
      expect(result.success).toBe(true);
    });

    it("should validate state change with anticipo", () => {
      const validData = {
        estado: "ANTICIPO_PAGADO",
        montoAnticipo: 500000,
      };

      const result = updateEstadoReservaSchema.safeParse(validData);
      expect(result.success).toBe(true);
    });

    it("should validate cancellation with reason", () => {
      const validData = {
        estado: "CIERRE_CANCELACION",
        motivoCancelacion: "El cliente canceló por motivos personales",
      };

      const result = updateEstadoReservaSchema.safeParse(validData);
      expect(result.success).toBe(true);
    });

    it("should fail with invalid state", () => {
      const invalidData = {
        estado: "INVALID_STATE",
      };

      const result = updateEstadoReservaSchema.safeParse(invalidData);
      expect(result.success).toBe(false);
    });
  });

  describe("createReservaHistoricaSchema", () => {
    it("should validate a valid historical reservation", () => {
      const validData = {
        tipoReserva: "EVENTO",
        nombreResponsable: "María García",
        telefonoResponsable: "3109876543",
        fecha: new Date("2023-12-15"),
        hora: "20:00",
        numeroPersonas: 30,
        estadoFinal: "EJECUTADO",
        motivoTexto: "Cena de fin de año",
        comentarios: "Evento exitoso con buena asistencia",
      };

      const result = createReservaHistoricaSchema.safeParse(validData);
      expect(result.success).toBe(true);
    });

    it("should validate historical cancelled reservation", () => {
      const validData = {
        tipoReserva: "MESA",
        nombreResponsable: "Pedro López",
        telefonoResponsable: "3205551234",
        fecha: new Date("2023-11-20"),
        hora: "19:00",
        numeroPersonas: 4,
        estadoFinal: "CANCELADO",
      };

      const result = createReservaHistoricaSchema.safeParse(validData);
      expect(result.success).toBe(true);
    });
  });

  describe("createNovedadSchema", () => {
    it("should validate a valid novedad", () => {
      const validData = {
        reservaId: "clxxx123456789",
        tipo: "COMENTARIO",
        contenido: "Cliente solicita cambio de hora",
      };

      const result = createNovedadSchema.safeParse(validData);
      expect(result.success).toBe(true);
    });

    it("should validate novedad with commitment date", () => {
      const validData = {
        reservaId: "clxxx123456789",
        tipo: "COMPROMISO",
        contenido: "Confirmar decoración con proveedor",
        fechaCompromiso: new Date("2024-02-10"),
      };

      const result = createNovedadSchema.safeParse(validData);
      expect(result.success).toBe(true);
    });

    it("should fail with short content", () => {
      const invalidData = {
        reservaId: "clxxx123456789",
        tipo: "COMENTARIO",
        contenido: "Hi", // Too short
      };

      const result = createNovedadSchema.safeParse(invalidData);
      expect(result.success).toBe(false);
    });
  });

  describe("calcularPlatoSchema", () => {
    it("should validate a valid dish calculation", () => {
      const validData = {
        nombrePlato: "Menú Ejecutivo",
        componentes: [
          {
            tipoComponente: "ENTRADA",
            nombreProducto: "Carpaccio",
            costoUnitario: 15000,
            cantidad: 1,
          },
          {
            tipoComponente: "PLATO_FUERTE",
            nombreProducto: "Lomo",
            costoUnitario: 35000,
            cantidad: 1,
          },
          {
            tipoComponente: "BEBIDA",
            nombreProducto: "Limonada",
            costoUnitario: 5000,
            cantidad: 1,
          },
        ],
        tipoMargen: "PORCENTAJE",
        valorMargen: 30,
      };

      const result = calcularPlatoSchema.safeParse(validData);
      expect(result.success).toBe(true);
    });

    it("should validate dish with fixed margin", () => {
      const validData = {
        nombrePlato: "Plato Especial",
        componentes: [
          {
            tipoComponente: "PLATO_FUERTE",
            nombreProducto: "Salmón",
            costoUnitario: 40000,
            cantidad: 1,
          },
        ],
        tipoMargen: "VALOR_FIJO",
        valorMargen: 15000,
      };

      const result = calcularPlatoSchema.safeParse(validData);
      expect(result.success).toBe(true);
    });

    it("should fail with empty components", () => {
      const invalidData = {
        nombrePlato: "Plato Vacío",
        componentes: [],
        tipoMargen: "PORCENTAJE",
        valorMargen: 30,
      };

      const result = calcularPlatoSchema.safeParse(invalidData);
      expect(result.success).toBe(false);
    });

    it("should fail with negative cost", () => {
      const invalidData = {
        nombrePlato: "Plato Inválido",
        componentes: [
          { tipoComponente: "ENTRADA", nombreProducto: "Test", costoUnitario: -1000, cantidad: 1 },
        ],
        tipoMargen: "PORCENTAJE",
        valorMargen: 30,
      };

      const result = calcularPlatoSchema.safeParse(invalidData);
      expect(result.success).toBe(false);
    });
  });

  describe("createMotivoReservaSchema", () => {
    it("should validate a valid motivo", () => {
      const validData = {
        nombre: "Cumpleaños",
        descripcion: "Celebración de cumpleaños",
        orden: 1,
      };

      const result = createMotivoReservaSchema.safeParse(validData);
      expect(result.success).toBe(true);
    });

    it("should validate motivo without description", () => {
      const validData = {
        nombre: "Otro",
      };

      const result = createMotivoReservaSchema.safeParse(validData);
      expect(result.success).toBe(true);
    });

    it("should fail with short name", () => {
      const invalidData = {
        nombre: "A", // Too short
      };

      const result = createMotivoReservaSchema.safeParse(invalidData);
      expect(result.success).toBe(false);
    });
  });
});
