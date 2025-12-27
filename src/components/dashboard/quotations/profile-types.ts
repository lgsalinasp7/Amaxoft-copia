/**
 * Tipos compartidos para la visualización y validación de perfiles de usuario
 * Reutilizados entre ProfileValidationModal y ClientProfileTab
 */

import {
  UserType,
  DocumentType,
  TaxRegime,
  CompanyTaxRegime,
  UserDocumentType,
} from "@prisma/client";

export interface ProfileData {
  id: string;
  userType: UserType;
  email: string;
  phone: string | null;
  address: string | null;
  city: string | null;
  department: string | null;
  country: string | null;
  documentType: DocumentType | null;
  documentNumber: string | null;
  taxRegime: TaxRegime | null;
  rutNumber: string | null;
  // Persona Natural
  firstName: string | null;
  lastName: string | null;
  fullName: string | null;
  // Persona Jurídica
  companyName: string | null;
  nit: string | null;
  nitDv: string | null;
  companyTaxRegime: CompanyTaxRegime | null;
  legalRepresentativeName: string | null;
  legalRepresentativeDocument: string | null;
  legalRepresentativeSuplenteName: string | null;
  legalRepresentativeSuplenteDocument: string | null;
  // Opcionales
  businessDevelopmentArea: string | null;
  ciiuCodes: string | null;
  obligationCodes: string | null;
  photoLogo: string | null;
  // Validación
  profileValidated: boolean;
  profileValidatedBy: string | null;
  profileValidatedAt: Date | null;
  profileRejectionReason: string | null;
}

export interface UserDocument {
  id: string;
  documentType: UserDocumentType;
  fileName: string;
  fileUrl: string;
  fileSize: number;
  mimeType: string;
  uploadedAt: Date;
}

// Labels para tipos de documentos del usuario (archivos subidos)
export const DOCUMENT_TYPE_LABELS: Record<UserDocumentType, string> = {
  CEDULA_COPIA: "Fotocopia de Cédula",
  RUT: "RUT",
  CAMARA_COMERCIO: "Cámara de Comercio",
  CONTRATO_ALCANCE: "Contrato-Alcance de Contratación",
  CARTA_AUTORIZACION_FACTURA: "Carta Autorizando Factura",
  OTHER: "Otro",
};

// Labels para tipos de persona
export const USER_TYPE_LABELS: Record<UserType, string> = {
  NATURAL: "Persona Natural",
  JURIDICA: "Persona Jurídica",
};

// Labels para tipos de documento de identificación
export const DOCUMENT_TYPE_LABELS_PROFILE: Record<DocumentType, string> = {
  CEDULA_CIUDADANIA: "Cédula de Ciudadanía",
  CEDULA_EXTRANJERIA: "Cédula de Extranjería",
  PASAPORTE: "Pasaporte",
  NIT: "NIT",
};

// Labels para régimen tributario (personas naturales)
export const TAX_REGIME_LABELS: Record<TaxRegime, string> = {
  SIMPLIFICADO: "Régimen Simplificado",
  COMUN: "Régimen Común",
  SIMPLE_TRIBUTARIO: "Régimen Simple Tributario",
};

// Labels para régimen tributario (empresas)
export const COMPANY_TAX_REGIME_LABELS: Record<CompanyTaxRegime, string> = {
  RESPONSABLE_IVA: "Responsable de IVA",
  NO_RESPONSABLE_IVA: "No Responsable de IVA",
  GRAN_CONTRIBUYENTE: "Gran Contribuyente",
};

// Documentos requeridos por tipo de usuario
export const getRequiredDocuments = (userType: UserType): UserDocumentType[] => {
  if (userType === UserType.NATURAL) {
    return [
      UserDocumentType.CEDULA_COPIA,
      UserDocumentType.RUT,
      UserDocumentType.CAMARA_COMERCIO,
    ];
  } else {
    return [UserDocumentType.RUT, UserDocumentType.CAMARA_COMERCIO];
  }
};

// Documentos opcionales
export const OPTIONAL_DOCUMENTS: UserDocumentType[] = [
  UserDocumentType.CONTRATO_ALCANCE,
  UserDocumentType.CARTA_AUTORIZACION_FACTURA,
  UserDocumentType.OTHER,
];

// Estados de validación del perfil
export type ProfileValidationStatus = "pending" | "validated" | "rejected";

export const getProfileValidationStatus = (profile: ProfileData): ProfileValidationStatus => {
  if (profile.profileValidated) {
    return "validated";
  }
  if (profile.profileRejectionReason) {
    return "rejected";
  }
  return "pending";
};

// Verificar si faltan documentos requeridos
export const getMissingRequiredDocuments = (
  documents: UserDocument[],
  userType: UserType
): UserDocumentType[] => {
  const requiredDocs = getRequiredDocuments(userType);
  const uploadedDocTypes = documents.map((doc) => doc.documentType);
  return requiredDocs.filter((type) => !uploadedDocTypes.includes(type));
};

