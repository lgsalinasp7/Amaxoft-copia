/**
 * Schemas de validación Zod para el módulo de Reservas ADM
 *
 * Sistema de gestión de reservas de mesas y eventos
 */

import { z } from "zod";

// ============================================
// ENUMS
// ============================================

export const TipoReservaEnum = z.enum(["MESA", "EVENTO"]);
export const EstadoReservaEnum = z.enum([
  "COTIZADO",
  "CONFIRMADO",
  "ANTICIPO_PAGADO",
  "CIERRE_TERMINACION",
  "CIERRE_CANCELACION",
]);
export const EstadoFinalHistoricoEnum = z.enum(["EJECUTADO", "CANCELADO"]);
export const OrigenCargaHistoricaEnum = z.enum(["MANUAL", "EXCEL"]);
export const TipoNovedadEnum = z.enum(["COMENTARIO", "AVANCE", "CAMBIO", "COMPROMISO"]);
export const TipoEvidenciaEnum = z.enum([
  "IMAGEN",
  "DOCUMENTO",
  "COMENTARIO_CLIENTE",
  "COMENTARIO_ADMIN",
  "COMENTARIO_GESTOR",
]);
export const OrigenEvidenciaEnum = z.enum(["CLIENTE", "ADMINISTRADOR", "GESTOR_COMERCIAL"]);
export const TipoComponentePlatoEnum = z.enum([
  "ENTRADA",
  "PLATO_FUERTE",
  "ENSALADA",
  "BEBIDA",
  "POSTRE",
]);
export const TipoMargenEnum = z.enum(["PORCENTAJE", "VALOR_FIJO"]);
export const CargoStaffEnum = z.enum([
  "MESERO",
  "ADMINISTRADOR",
  "AGENTE_COMERCIAL",
  "COORDINADOR_EVENTOS",
  "OTRO",
]);
export const RolTenantEnum = z.enum(["ADMIN", "GERENTE", "COLABORADOR", "VISUALIZADOR"]);
export const PeriodoAnalisisEnum = z.enum(["semanal", "mensual", "anual"]);

// ============================================
// COMMON SCHEMAS
// ============================================

const phoneRegex = /^[0-9]{7,15}$/;
const horaRegex = /^([01]?[0-9]|2[0-3]):[0-5][0-9]$/;

const telefonoSchema = z
  .string()
  .min(7, "El teléfono debe tener al menos 7 dígitos")
  .max(15, "El teléfono no debe exceder 15 dígitos")
  .regex(phoneRegex, "Formato de teléfono inválido");

const horaSchema = z.string().regex(horaRegex, "Formato de hora inválido (HH:MM)");

// ============================================
// RESERVA SCHEMAS
// ============================================

export const createReservaSchema = z.object({
  tipoReserva: TipoReservaEnum,
  nombreResponsable: z
    .string()
    .min(2, "El nombre debe tener al menos 2 caracteres")
    .max(100, "El nombre no debe exceder 100 caracteres"),
  telefonoResponsable: telefonoSchema,
  emailResponsable: z.string().email("Email inválido").optional().nullable(),
  nitEmpresa: z.string().max(20, "NIT no válido").optional().nullable(),
  nombreEmpresa: z.string().max(200, "Nombre de empresa muy largo").optional().nullable(),
  fecha: z.coerce.date({ message: "La fecha es obligatoria" }),
  horaInicio: horaSchema,
  horaFin: horaSchema.optional().nullable(),
  duracionMinutos: z.number().int().min(15).max(720).default(120),
  numeroPersonas: z
    .number()
    .int()
    .min(1, "Debe haber al menos 1 persona")
    .max(500, "Máximo 500 personas"),
  motivoId: z.string().cuid().optional().nullable(),
  musicaEnVivo: z.boolean().default(false),
  dj: z.boolean().default(false),
  decoracion: z.string().max(500).optional().nullable(),
  terceroDecoracion: z.string().max(200).optional().nullable(),
  notasCliente: z.string().max(2000).optional().nullable(),
  notasInternas: z.string().max(2000).optional().nullable(),
  menuEventoId: z.string().cuid().optional().nullable(),
  agenteComercialId: z.string().cuid().optional().nullable(),
});

export const updateReservaSchema = createReservaSchema.partial().omit({ tipoReserva: true });

export const updateEstadoReservaSchema = z.object({
  estado: EstadoReservaEnum,
  montoAnticipo: z.number().positive().optional(),
  motivoCancelacion: z.string().min(10, "El motivo debe tener al menos 10 caracteres").optional(),
  motivoCierre: z.string().max(500).optional(),
});

export const filterReservasSchema = z.object({
  tipoReserva: TipoReservaEnum.optional(),
  estado: EstadoReservaEnum.optional(),
  motivoId: z.string().cuid().optional(),
  fechaInicio: z.coerce.date().optional(),
  fechaFin: z.coerce.date().optional(),
  agenteComercialId: z.string().cuid().optional(),
  search: z.string().max(100).optional(),
  page: z.coerce.number().int().min(1).default(1),
  pageSize: z.coerce.number().int().min(1).max(100).default(20),
});

// ============================================
// RESERVA HISTORICA SCHEMAS
// ============================================

export const createReservaHistoricaSchema = z.object({
  tipoReserva: TipoReservaEnum,
  nombreResponsable: z.string().min(2).max(100),
  telefonoResponsable: telefonoSchema,
  emailResponsable: z.string().email().optional().nullable(),
  nitEmpresa: z.string().max(20).optional().nullable(),
  nombreEmpresa: z.string().max(200).optional().nullable(),
  fecha: z.coerce.date(),
  hora: horaSchema,
  numeroPersonas: z.number().int().min(1).max(500),
  motivoId: z.string().cuid().optional().nullable(),
  motivoTexto: z.string().max(200).optional().nullable(),
  estadoFinal: EstadoFinalHistoricoEnum,
  musicaEnVivo: z.boolean().default(false),
  dj: z.boolean().default(false),
  decoracion: z.string().max(500).optional().nullable(),
  comentarios: z.string().max(2000).optional().nullable(),
});

export const filterReservasHistoricasSchema = z.object({
  tipoReserva: TipoReservaEnum.optional(),
  estadoFinal: EstadoFinalHistoricoEnum.optional(),
  motivoId: z.string().cuid().optional(),
  fechaInicio: z.coerce.date().optional(),
  fechaFin: z.coerce.date().optional(),
  origenCarga: OrigenCargaHistoricaEnum.optional(),
  page: z.coerce.number().int().min(1).default(1),
  pageSize: z.coerce.number().int().min(1).max(100).default(20),
});

// ============================================
// IMPORTACION EXCEL SCHEMAS
// ============================================

export const excelRowSchema = z.object({
  tipoReserva: z.string().transform((val) => {
    const upper = val.toUpperCase().trim();
    return upper === "MESA" || upper === "EVENTO" ? upper : "MESA";
  }),
  fecha: z.string().or(z.date()),
  hora: z.string(),
  nombreResponsable: z.string().min(1),
  email: z.string().email().optional().nullable(),
  celular: z.string().min(7),
  empresaNit: z.string().optional().nullable(),
  empresaNombre: z.string().optional().nullable(),
  motivo: z.string(),
  numeroPersonas: z.coerce.number().int().min(1),
  musicaEnVivo: z
    .string()
    .optional()
    .transform((val) => val?.toLowerCase() === "si" || val?.toLowerCase() === "sí"),
  dj: z
    .string()
    .optional()
    .transform((val) => val?.toLowerCase() === "si" || val?.toLowerCase() === "sí"),
  decoracion: z.string().optional().nullable(),
  estadoFinal: z.string().transform((val) => {
    const upper = val.toUpperCase().trim();
    return upper === "EJECUTADO" || upper === "CANCELADO" ? upper : "EJECUTADO";
  }),
  comentarios: z.string().optional().nullable(),
});

export const importacionExcelSchema = z.object({
  nombreArchivo: z.string().min(1),
  registros: z.array(excelRowSchema).min(1, "Debe haber al menos un registro"),
});

// ============================================
// MOTIVO RESERVA SCHEMAS
// ============================================

export const createMotivoReservaSchema = z.object({
  nombre: z
    .string()
    .min(2, "El nombre debe tener al menos 2 caracteres")
    .max(100, "El nombre no debe exceder 100 caracteres"),
  descripcion: z.string().max(500).optional().nullable(),
  orden: z.number().int().min(0).default(0),
});

export const updateMotivoReservaSchema = z.object({
  nombre: z.string().min(2).max(100).optional(),
  descripcion: z.string().max(500).optional().nullable(),
  activo: z.boolean().optional(),
  orden: z.number().int().min(0).optional(),
});

// ============================================
// NOVEDAD SCHEMAS
// ============================================

export const createNovedadSchema = z.object({
  reservaId: z.string().cuid(),
  tipo: TipoNovedadEnum,
  contenido: z
    .string()
    .min(5, "El contenido debe tener al menos 5 caracteres")
    .max(2000, "El contenido no debe exceder 2000 caracteres"),
  fechaCompromiso: z.coerce.date().optional().nullable(),
});

// ============================================
// EVIDENCIA SCHEMAS
// ============================================

export const createEvidenciaSchema = z.object({
  reservaId: z.string().cuid(),
  tipo: TipoEvidenciaEnum,
  url: z.string().url("URL inválida"),
  nombre: z.string().max(200).optional().nullable(),
  descripcion: z.string().max(1000).optional().nullable(),
  origen: OrigenEvidenciaEnum,
});

// ============================================
// CALCULADORA DE PLATOS SCHEMAS
// ============================================

export const componenteCalculadoraSchema = z.object({
  tipoComponente: TipoComponentePlatoEnum,
  productoId: z.string().cuid().optional().nullable(),
  nombreProducto: z.string().min(1).max(200),
  costoUnitario: z.number().positive("El costo debe ser positivo"),
  cantidad: z.number().int().min(1).default(1),
});

export const calcularPlatoSchema = z.object({
  nombrePlato: z.string().min(2).max(200),
  descripcion: z.string().max(1000).optional().nullable(),
  componentes: z.array(componenteCalculadoraSchema).min(1, "Debe tener al menos un componente"),
  tipoMargen: TipoMargenEnum,
  valorMargen: z.number().min(0, "El margen debe ser positivo"),
  reservaId: z.string().cuid().optional().nullable(),
});

export const guardarPlatoMenuSchema = z.object({
  platoCalculadoId: z.string().cuid(),
  nombre: z.string().min(2).max(200),
  descripcion: z.string().max(1000).optional().nullable(),
});

// ============================================
// PRODUCTO EVENTO SCHEMAS
// ============================================

export const createProductoEventoSchema = z.object({
  nombre: z.string().min(2).max(200),
  descripcion: z.string().max(500).optional().nullable(),
  tipoComponente: TipoComponentePlatoEnum,
  costoUnitario: z.number().positive("El costo debe ser positivo"),
  unidad: z.string().max(50).default("unidad"),
});

export const updateProductoEventoSchema = z.object({
  nombre: z.string().min(2).max(200).optional(),
  descripcion: z.string().max(500).optional().nullable(),
  tipoComponente: TipoComponentePlatoEnum.optional(),
  costoUnitario: z.number().positive().optional(),
  unidad: z.string().max(50).optional(),
  activo: z.boolean().optional(),
});

// ============================================
// MENU EVENTO SCHEMAS
// ============================================

export const createMenuEventoSchema = z.object({
  nombre: z.string().min(2).max(200),
  descripcion: z.string().max(1000).optional().nullable(),
  componentesJson: z.string().min(2), // JSON string de componentes
  costoBase: z.number().positive(),
  margenAplicado: z.number().min(0),
  precioVentaSugerido: z.number().positive(),
});

export const updateMenuEventoSchema = z.object({
  nombre: z.string().min(2).max(200).optional(),
  descripcion: z.string().max(1000).optional().nullable(),
  componentesJson: z.string().optional(),
  costoBase: z.number().positive().optional(),
  margenAplicado: z.number().min(0).optional(),
  precioVentaSugerido: z.number().positive().optional(),
  activo: z.boolean().optional(),
});

// ============================================
// STAFF SCHEMAS
// ============================================

export const createStaffMemberSchema = z.object({
  email: z.string().email("Email inválido"),
  nombre: z.string().min(2).max(100),
  password: z.string().min(6).optional().nullable(),
  rol: RolTenantEnum.default("COLABORADOR"),
  telefono: z.string().max(20).optional().nullable(),
  cargo: CargoStaffEnum.optional().nullable(),
});

export const updateStaffMemberSchema = z.object({
  nombre: z.string().min(2).max(100).optional(),
  rol: RolTenantEnum.optional(),
  telefono: z.string().max(20).optional().nullable(),
  cargo: CargoStaffEnum.optional().nullable(),
  activo: z.boolean().optional(),
});

export const filterStaffSchema = z.object({
  cargo: CargoStaffEnum.optional(),
  rol: RolTenantEnum.optional(),
  activo: z.boolean().optional(),
  search: z.string().max(100).optional(),
});

// ============================================
// ANALITICA SCHEMAS
// ============================================

export const filterAnaliticaSchema = z.object({
  fechaInicio: z.coerce.date().optional(),
  fechaFin: z.coerce.date().optional(),
  periodo: PeriodoAnalisisEnum.default("mensual"),
  tipoReserva: TipoReservaEnum.optional(),
  motivoId: z.string().cuid().optional(),
  incluirHistoricas: z.boolean().default(true),
});

export const filterReporteSchema = z.object({
  tipo: z.enum([
    "reservas_por_mes",
    "eventos_por_tipo",
    "clientes_recurrentes",
    "reservas_canceladas",
    "ocupacion_semanal",
    "estadisticas_staff",
  ]),
  fechaInicio: z.coerce.date(),
  fechaFin: z.coerce.date(),
  tipoReserva: TipoReservaEnum.optional(),
  motivoId: z.string().cuid().optional(),
  staffId: z.string().cuid().optional(),
  formato: z.enum(["pdf", "excel"]).default("pdf"),
});

// ============================================
// TYPE EXPORTS
// ============================================

export type CreateReservaInput = z.infer<typeof createReservaSchema>;
export type UpdateReservaInput = z.infer<typeof updateReservaSchema>;
export type UpdateEstadoReservaInput = z.infer<typeof updateEstadoReservaSchema>;
export type FilterReservasInput = z.infer<typeof filterReservasSchema>;
export type CreateReservaHistoricaInput = z.infer<typeof createReservaHistoricaSchema>;
export type FilterReservasHistoricasInput = z.infer<typeof filterReservasHistoricasSchema>;
export type ExcelRowInput = z.infer<typeof excelRowSchema>;
export type ImportacionExcelInput = z.infer<typeof importacionExcelSchema>;
export type CreateMotivoReservaInput = z.infer<typeof createMotivoReservaSchema>;
export type UpdateMotivoReservaInput = z.infer<typeof updateMotivoReservaSchema>;
export type CreateNovedadInput = z.infer<typeof createNovedadSchema>;
export type CreateEvidenciaInput = z.infer<typeof createEvidenciaSchema>;
export type CalcularPlatoInput = z.infer<typeof calcularPlatoSchema>;
export type GuardarPlatoMenuInput = z.infer<typeof guardarPlatoMenuSchema>;
export type CreateProductoEventoInput = z.infer<typeof createProductoEventoSchema>;
export type UpdateProductoEventoInput = z.infer<typeof updateProductoEventoSchema>;
export type CreateMenuEventoInput = z.infer<typeof createMenuEventoSchema>;
export type UpdateMenuEventoInput = z.infer<typeof updateMenuEventoSchema>;
export type CreateStaffMemberInput = z.infer<typeof createStaffMemberSchema>;
export type UpdateStaffMemberInput = z.infer<typeof updateStaffMemberSchema>;
export type FilterStaffInput = z.infer<typeof filterStaffSchema>;
export type FilterAnaliticaInput = z.infer<typeof filterAnaliticaSchema>;
export type FilterReporteInput = z.infer<typeof filterReporteSchema>;
