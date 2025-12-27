import { UserType, DocumentType, TaxRegime, CompanyTaxRegime } from "@prisma/client";

export interface ProfileData {
  userType: UserType;
  // Campos comunes
  email: string;
  phone: string;
  address: string;
  city?: string | null; // Legacy field - usar cityLegacy desde Prisma o "Válido" si hay cityId
  department?: string | null; // Legacy field - usar departmentLegacy desde Prisma o "Válido" si hay stateId
  country?: string | null; // Legacy field o "Válido" si hay countryId
  // Relaciones de ubicación (opcionales, para validación)
  cityId?: string | null;
  stateId?: string | null;
  countryId?: string | null;
  // Persona Natural
  firstName?: string | null;
  lastName?: string | null;
  fullName?: string | null;
  documentType?: DocumentType | null;
  documentNumber?: string | null;
  taxRegime?: TaxRegime | null;
  rutNumber?: string | null;
  // Persona Jurídica
  companyName?: string | null;
  nit?: string | null;
  nitDv?: string | null;
  companyTaxRegime?: CompanyTaxRegime | null;
  legalRepresentativeName?: string | null;
  legalRepresentativeDocument?: string | null;
  legalRepresentativeSuplenteName?: string | null;
  legalRepresentativeSuplenteDocument?: string | null;
  // Datos adicionales
  businessDevelopmentArea?: string | null;
  ciiuCodes?: string | null;
  obligationCodes?: string | null;
  photoLogo?: string | null;
}

export interface DocumentInfo {
  documentType: string;
  fileName: string;
  fileUrl: string;
}

/**
 * Valida que todos los campos obligatorios de una persona natural estén completos
 */
export function validateNaturalPersonProfile(profile: ProfileData): {
  isValid: boolean;
  missingFields: string[];
} {
  const missingFields: string[] = [];

  // Campos obligatorios para persona natural
  if (!profile.firstName && !profile.fullName) {
    missingFields.push("Nombres");
  }
  if (!profile.lastName && !profile.fullName) {
    missingFields.push("Apellidos");
  }
  if (!profile.documentType) {
    missingFields.push("Tipo de identificación");
  }
  if (!profile.documentNumber) {
    missingFields.push("Número de identificación");
  }
  if (!profile.taxRegime) {
    missingFields.push("Régimen tributario");
  }
  if (!profile.phone) {
    missingFields.push("Teléfono");
  }
  if (!profile.address) {
    missingFields.push("Dirección");
  }
  // Validar ciudad: puede ser campo legacy o relación
  // Excluir valores inválidos como "Por definir", "null", strings vacíos
  const hasValidCity =
    (profile.city &&
      profile.city.trim() !== "" &&
      profile.city.toLowerCase() !== "por definir" &&
      profile.city.toLowerCase() !== "null") ||
    profile.cityId;
  if (!hasValidCity) {
    missingFields.push("Ciudad");
  }
  // Validar departamento: puede ser campo legacy o relación
  const hasValidDepartment =
    (profile.department &&
      profile.department.trim() !== "" &&
      profile.department.toLowerCase() !== "por definir" &&
      profile.department.toLowerCase() !== "null") ||
    profile.stateId;
  if (!hasValidDepartment) {
    missingFields.push("Departamento");
  }
  // Validar país: puede ser campo legacy o relación
  const hasValidCountry =
    (profile.country &&
      profile.country.trim() !== "" &&
      profile.country.toLowerCase() !== "por definir" &&
      profile.country.toLowerCase() !== "null") ||
    profile.countryId;
  if (!hasValidCountry) {
    missingFields.push("País");
  }

  return {
    isValid: missingFields.length === 0,
    missingFields,
  };
}

/**
 * Valida que todos los campos obligatorios de una persona jurídica estén completos
 */
export function validateJuridicalPersonProfile(profile: ProfileData): {
  isValid: boolean;
  missingFields: string[];
} {
  const missingFields: string[] = [];

  // Campos obligatorios para persona jurídica
  if (!profile.companyName) {
    missingFields.push("Razón social");
  }
  if (!profile.nit) {
    missingFields.push("NIT");
  }
  if (!profile.companyTaxRegime) {
    missingFields.push("Régimen tributario");
  }
  if (!profile.legalRepresentativeName) {
    missingFields.push("Nombre del representante legal principal");
  }
  if (!profile.legalRepresentativeDocument) {
    missingFields.push("Documento del representante legal principal");
  }
  if (!profile.phone) {
    missingFields.push("Teléfono");
  }
  if (!profile.address) {
    missingFields.push("Dirección");
  }
  // Validar ciudad: puede ser campo legacy o relación
  // Excluir valores inválidos como "Por definir", "null", strings vacíos
  const hasValidCity =
    (profile.city &&
      profile.city.trim() !== "" &&
      profile.city.toLowerCase() !== "por definir" &&
      profile.city.toLowerCase() !== "null") ||
    profile.cityId;
  if (!hasValidCity) {
    missingFields.push("Ciudad");
  }
  // Validar departamento: puede ser campo legacy o relación
  const hasValidDepartment =
    (profile.department &&
      profile.department.trim() !== "" &&
      profile.department.toLowerCase() !== "por definir" &&
      profile.department.toLowerCase() !== "null") ||
    profile.stateId;
  if (!hasValidDepartment) {
    missingFields.push("Departamento");
  }
  // Validar país: puede ser campo legacy o relación
  const hasValidCountry =
    (profile.country &&
      profile.country.trim() !== "" &&
      profile.country.toLowerCase() !== "por definir" &&
      profile.country.toLowerCase() !== "null") ||
    profile.countryId;
  if (!hasValidCountry) {
    missingFields.push("País");
  }

  return {
    isValid: missingFields.length === 0,
    missingFields,
  };
}

/**
 * Valida que todos los documentos requeridos estén subidos según el tipo de usuario
 */
export function validateRequiredDocuments(
  documents: DocumentInfo[],
  userType: UserType
): {
  isValid: boolean;
  missingDocuments: string[];
} {
  const missingDocuments: string[] = [];

  // Documentos requeridos según tipo de usuario
  const requiredDocuments: string[] =
    userType === UserType.NATURAL
      ? [
          // Persona Natural: Cédula, RUT, Cámara de Comercio
          "CEDULA_COPIA",
          "RUT",
          "CAMARA_COMERCIO",
        ]
      : [
          // Persona Jurídica: RUT, Cámara de Comercio
          "RUT",
          "CAMARA_COMERCIO",
        ];

  const uploadedTypes = documents.map((doc) => doc.documentType);

  const docNames: Record<string, string> = {
    CEDULA_COPIA: "Fotocopia de cédula",
    RUT: "RUT",
    CAMARA_COMERCIO: "Cámara de comercio",
    CONTRATO_ALCANCE: "Contrato-Alcance de contratación",
    CARTA_AUTORIZACION_FACTURA: "Carta autorizando factura",
    OTHER: "Otro documento",
  };

  for (const docType of requiredDocuments) {
    if (!uploadedTypes.includes(docType)) {
      missingDocuments.push(docNames[docType] || docType);
    }
  }

  return {
    isValid: missingDocuments.length === 0,
    missingDocuments,
  };
}

/**
 * Calcula el porcentaje de completitud del perfil
 */
export function getProfileCompleteness(
  profile: ProfileData,
  documents: DocumentInfo[]
): {
  percentage: number;
  completedFields: number;
  totalFields: number;
} {
  let completedFields = 0;
  let totalFields = 0;

  // Campos comunes
  const commonFields = ["email", "phone", "address", "city", "department", "country"];
  totalFields += commonFields.length;
  commonFields.forEach((field) => {
    if (profile[field as keyof ProfileData]) completedFields++;
  });

  // Campos según tipo de usuario
  if (profile.userType === UserType.NATURAL) {
    const naturalFields = [
      "firstName",
      "lastName",
      "fullName",
      "documentType",
      "documentNumber",
      "taxRegime",
      "rutNumber",
    ];
    totalFields += naturalFields.length;
    naturalFields.forEach((field) => {
      if (profile[field as keyof ProfileData]) completedFields++;
    });
  } else {
    const juridicalFields = [
      "companyName",
      "nit",
      "nitDv",
      "companyTaxRegime",
      "legalRepresentativeName",
      "legalRepresentativeDocument",
      "legalRepresentativeSuplenteName",
      "legalRepresentativeSuplenteDocument",
    ];
    totalFields += juridicalFields.length;
    juridicalFields.forEach((field) => {
      if (profile[field as keyof ProfileData]) completedFields++;
    });
  }

  // Campos adicionales (opcionales pero cuentan)
  const additionalFields = ["ciiuCodes", "obligationCodes", "photoLogo"];
  totalFields += additionalFields.length;
  additionalFields.forEach((field) => {
    if (profile[field as keyof ProfileData]) completedFields++;
  });

  // Documentos (5 requeridos)
  totalFields += 5;
  completedFields += documents.length;

  const percentage = totalFields > 0 ? Math.round((completedFields / totalFields) * 100) : 0;

  return {
    percentage,
    completedFields,
    totalFields,
  };
}
