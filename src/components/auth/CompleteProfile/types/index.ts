import { UserType, UserDocumentType } from "@prisma/client";

export interface CompleteProfileModalProps {
  isOpen: boolean;
  onClose: () => void;
  onComplete: () => void;
  initialData?: {
    userType?: UserType;
    email?: string;
    phone?: string;
  };
  quotationData?: {
    clientName?: string;
    clientEmail?: string;
    clientPhone?: string;
  };
  quotationId?: string;
}

export interface DocumentUpload {
  type: UserDocumentType;
  file: File | null;
  url: string | null;
  uploading: boolean;
}

export interface Country {
  id: string;
  code: string;
  name: string;
  nameEs: string | null;
}

export interface State {
  id: string;
  code: string;
  name: string;
  nameEs: string | null;
}

export interface City {
  id: string;
  name: string;
  nameEs: string | null;
}

export interface CiiuSection {
  id: string;
  code: string;
  name: string;
  nameEs: string | null;
}

export interface CiiuCode {
  id: string;
  code: string;
  name: string;
  nameEs: string | null;
  description: string | null;
}

export interface TaxObligation {
  id: string;
  code: string;
  name: string;
  nameEs: string | null;
  description: string | null;
}
