"use client";

import React, { useState, useEffect, useCallback } from "react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  Loader2,
  CheckCircle,
  XCircle,
  FileText,
  Download,
  ExternalLink,
  User,
  Building,
  Mail,
  Phone,
  MapPin,
  Calendar,
  AlertCircle,
} from "lucide-react";
import { useErrorHandler } from "@/hooks/useErrorHandler";
import { toast } from "sonner";
import {
  UserType,
  DocumentType,
  TaxRegime,
  CompanyTaxRegime,
  UserDocumentType,
} from "@prisma/client";
import { format } from "date-fns";
import { es } from "date-fns/locale";

interface ProfileValidationModalProps {
  isOpen: boolean;
  onClose: () => void;
  userId: string;
  onValidationComplete: () => void;
}

interface ProfileData {
  id: string;
  userType: UserType;
  email: string;
  phone: string | null;
  cellphone: string | null;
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

interface UserDocument {
  id: string;
  documentType: UserDocumentType;
  fileName: string;
  fileUrl: string;
  fileSize: number;
  mimeType: string;
  uploadedAt: Date;
}

const DOCUMENT_TYPE_LABELS: Record<UserDocumentType, string> = {
  CEDULA_COPIA: "Fotocopia de Cédula",
  RUT: "RUT",
  CAMARA_COMERCIO: "Cámara de Comercio",
  CONTRATO_ALCANCE: "Contrato-Alcance de Contratación",
  CARTA_AUTORIZACION_FACTURA: "Carta Autorizando Factura",
  OTHER: "Otro",
};

const USER_TYPE_LABELS: Record<UserType, string> = {
  NATURAL: "Persona Natural",
  JURIDICA: "Persona Jurídica",
};

const DOCUMENT_TYPE_LABELS_PROFILE: Record<DocumentType, string> = {
  CEDULA_CIUDADANIA: "Cédula de Ciudadanía",
  CEDULA_EXTRANJERIA: "Cédula de Extranjería",
  PASAPORTE: "Pasaporte",
  NIT: "NIT",
};

const TAX_REGIME_LABELS: Record<TaxRegime, string> = {
  SIMPLIFICADO: "Régimen Simplificado",
  COMUN: "Régimen Común",
  SIMPLE_TRIBUTARIO: "Régimen Simple Tributario",
};

const COMPANY_TAX_REGIME_LABELS: Record<CompanyTaxRegime, string> = {
  RESPONSABLE_IVA: "Responsable de IVA",
  NO_RESPONSABLE_IVA: "No Responsable de IVA",
  GRAN_CONTRIBUYENTE: "Gran Contribuyente",
};

export default function ProfileValidationModal({
  isOpen,
  onClose,
  userId,
  onValidationComplete,
}: ProfileValidationModalProps) {
  const { showError } = useErrorHandler();
  const [loading, setLoading] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [profile, setProfile] = useState<ProfileData | null>(null);
  const [documents, setDocuments] = useState<UserDocument[]>([]);
  const [rejectionReason, setRejectionReason] = useState("");
  const [showRejectionInput, setShowRejectionInput] = useState(false);

  const loadProfileData = useCallback(async () => {
    if (!userId) return;
    setLoading(true);
    try {
      const response = await fetch(`/api/users/${userId}`, {
        credentials: "include",
      });
      if (!response.ok) {
        throw new Error("Error al cargar el perfil");
      }
      const data = await response.json();
      const userData = data.data || data;
      if (userData.profile) {
        setProfile({
          ...userData.profile,
          profileValidatedAt: userData.profile.profileValidatedAt
            ? new Date(userData.profile.profileValidatedAt)
            : null,
        });
      }

      const documentsResponse = await fetch(`/api/users/documents?userId=${userId}`, {
        credentials: "include",
      });
      if (documentsResponse.ok) {
        const docsData = await documentsResponse.json();
        const documentsList = docsData.documents || docsData.data || [];
        if (documentsList.length > 0) {
          setDocuments(
            documentsList.map((doc: any) => ({
              ...doc,
              uploadedAt: new Date(doc.uploadedAt),
            }))
          );
        }
      }
    } catch (error) {
      showError(error as Error, { customMessage: "Error al cargar el perfil" });
    } finally {
      setLoading(false);
    }
  }, [userId, showError]);

  useEffect(() => {
    if (isOpen) {
      loadProfileData();
      setRejectionReason("");
      setShowRejectionInput(false);
    }
  }, [isOpen, loadProfileData]);

  const handleValidate = async (validated: boolean) => {
    if (!validated && !rejectionReason.trim()) {
      toast.error("Motivo requerido", {
        description: "Debe proporcionar un motivo de rechazo",
      });
      return;
    }

    setIsSubmitting(true);
    try {
      const response = await fetch(`/api/users/${userId}/validate-profile`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({
          validated,
          rejectionReason: validated ? undefined : rejectionReason,
        }),
      });

      const result = await response.json();

      if (response.ok) {
        toast.success("Perfil validado", {
          description: result.message,
        });
        onValidationComplete();
        onClose();
      } else {
        showError(new Error(result.error || "Error al validar el perfil"), {
          customMessage: result.error || "Hubo un problema al validar el perfil.",
        });
      }
    } catch (error) {
      showError(error as Error, { customMessage: "Error de red o del servidor." });
    } finally {
      setIsSubmitting(false);
    }
  };

  if (loading) {
    return (
      <Dialog open={isOpen} onOpenChange={onClose}>
        <DialogContent className="max-w-4xl">
          <DialogHeader>
            <DialogTitle>Validar Perfil de Usuario</DialogTitle>
            <DialogDescription>Cargando información del perfil...</DialogDescription>
          </DialogHeader>
          <div className="flex justify-center items-center h-40">
            <Loader2 className="h-8 w-8 animate-spin text-blue-600" />
          </div>
        </DialogContent>
      </Dialog>
    );
  }

  if (!profile) {
    return (
      <Dialog open={isOpen} onOpenChange={onClose}>
        <DialogContent className="max-w-4xl">
          <DialogHeader>
            <DialogTitle>Validar Perfil de Usuario</DialogTitle>
            <DialogDescription>El usuario no tiene un perfil para validar.</DialogDescription>
          </DialogHeader>
          <div className="flex justify-end">
            <Button onClick={onClose}>Cerrar</Button>
          </div>
        </DialogContent>
      </Dialog>
    );
  }

  const isNatural = profile.userType === UserType.NATURAL;
  const isJuridica = profile.userType === UserType.JURIDICA;

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-5xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            Validar Perfil de Usuario
            {profile.profileValidated ? (
              <Badge className="bg-green-100 text-green-800">
                <CheckCircle className="w-4 h-4 mr-1" />
                Validado
              </Badge>
            ) : (
              <Badge className="bg-yellow-100 text-yellow-800">
                <AlertCircle className="w-4 h-4 mr-1" />
                Pendiente
              </Badge>
            )}
          </DialogTitle>
          <DialogDescription>
            Revisa la información del perfil y los documentos antes de validar o rechazar.
          </DialogDescription>
        </DialogHeader>

        <Tabs defaultValue="profile" className="w-full">
          <TabsList className="grid w-full grid-cols-3">
            <TabsTrigger value="profile">Información del Perfil</TabsTrigger>
            <TabsTrigger value="documents">Documentos</TabsTrigger>
            <TabsTrigger value="validation">Validación</TabsTrigger>
          </TabsList>

          <TabsContent value="profile" className="space-y-4 mt-4">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  {isNatural ? <User className="w-5 h-5" /> : <Building className="w-5 h-5" />}
                  Tipo de Persona: {USER_TYPE_LABELS[profile.userType]}
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                {/* Información de Contacto */}
                <div>
                  <h3 className="font-semibold mb-2 flex items-center gap-2">
                    <Mail className="w-4 h-4" />
                    Información de Contacto
                  </h3>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <Label>Correo Electrónico</Label>
                      <p className="text-sm text-gray-700">{profile.email}</p>
                    </div>
                    <div>
                      <Label>Teléfono</Label>
                      <p className="text-sm text-gray-700">{profile.phone || "N/A"}</p>
                    </div>
                    <div>
                      <Label>Celular</Label>
                      <p className="text-sm text-gray-700">{profile.cellphone || "N/A"}</p>
                    </div>
                    <div>
                      <Label>Dirección</Label>
                      <p className="text-sm text-gray-700">{profile.address || "N/A"}</p>
                    </div>
                    <div>
                      <Label>Ciudad</Label>
                      <p className="text-sm text-gray-700">{profile.city || "N/A"}</p>
                    </div>
                    <div>
                      <Label>Departamento</Label>
                      <p className="text-sm text-gray-700">{profile.department || "N/A"}</p>
                    </div>
                    <div>
                      <Label>País</Label>
                      <p className="text-sm text-gray-700">{profile.country || "N/A"}</p>
                    </div>
                  </div>
                </div>

                {/* Información Tributaria */}
                <div>
                  <h3 className="font-semibold mb-2">Información Tributaria</h3>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <Label>Tipo de Régimen</Label>
                      <p className="text-sm text-gray-700">
                        {profile.taxRegime ? TAX_REGIME_LABELS[profile.taxRegime] : "N/A"}
                      </p>
                    </div>
                    <div>
                      <Label>Número RUT</Label>
                      <p className="text-sm text-gray-700">{profile.rutNumber || "N/A"}</p>
                    </div>
                  </div>
                </div>

                {/* Información según tipo de persona */}
                {isNatural && (
                  <div>
                    <h3 className="font-semibold mb-2">Información Personal</h3>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div>
                        <Label>Nombres</Label>
                        <p className="text-sm text-gray-700">{profile.firstName || "N/A"}</p>
                      </div>
                      <div>
                        <Label>Apellidos</Label>
                        <p className="text-sm text-gray-700">{profile.lastName || "N/A"}</p>
                      </div>
                      <div>
                        <Label>Nombre Completo</Label>
                        <p className="text-sm text-gray-700">{profile.fullName || "N/A"}</p>
                      </div>
                      <div>
                        <Label>Tipo de Identificación</Label>
                        <p className="text-sm text-gray-700">
                          {profile.documentType
                            ? DOCUMENT_TYPE_LABELS_PROFILE[profile.documentType]
                            : "N/A"}
                        </p>
                      </div>
                      <div>
                        <Label>Número de Identificación</Label>
                        <p className="text-sm text-gray-700">{profile.documentNumber || "N/A"}</p>
                      </div>
                    </div>
                  </div>
                )}

                {isJuridica && (
                  <div>
                    <h3 className="font-semibold mb-2">Información Empresarial</h3>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div>
                        <Label>Razón Social</Label>
                        <p className="text-sm text-gray-700">{profile.companyName || "N/A"}</p>
                      </div>
                      <div>
                        <Label>NIT</Label>
                        <p className="text-sm text-gray-700">
                          {profile.nit ? `${profile.nit}-${profile.nitDv || ""}` : "N/A"}
                        </p>
                      </div>
                      <div>
                        <Label>Régimen Tributario Empresa</Label>
                        <p className="text-sm text-gray-700">
                          {profile.companyTaxRegime
                            ? COMPANY_TAX_REGIME_LABELS[profile.companyTaxRegime]
                            : "N/A"}
                        </p>
                      </div>
                      <div>
                        <Label>Representante Legal</Label>
                        <p className="text-sm text-gray-700">
                          {profile.legalRepresentativeName || "N/A"}
                        </p>
                      </div>
                      <div>
                        <Label>Documento Representante Legal</Label>
                        <p className="text-sm text-gray-700">
                          {profile.legalRepresentativeDocument || "N/A"}
                        </p>
                      </div>
                      {profile.legalRepresentativeSuplenteName && (
                        <>
                          <div>
                            <Label>Representante Legal Suplente</Label>
                            <p className="text-sm text-gray-700">
                              {profile.legalRepresentativeSuplenteName}
                            </p>
                          </div>
                          <div>
                            <Label>Documento Representante Suplente</Label>
                            <p className="text-sm text-gray-700">
                              {profile.legalRepresentativeSuplenteDocument || "N/A"}
                            </p>
                          </div>
                        </>
                      )}
                    </div>
                  </div>
                )}

                {/* Campos Opcionales */}
                {(profile.businessDevelopmentArea ||
                  profile.ciiuCodes ||
                  profile.obligationCodes ||
                  profile.photoLogo) && (
                  <div>
                    <h3 className="font-semibold mb-2">Información Adicional</h3>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      {profile.businessDevelopmentArea && (
                        <div>
                          <Label>Área de Desarrollo Empresarial</Label>
                          <p className="text-sm text-gray-700">{profile.businessDevelopmentArea}</p>
                        </div>
                      )}
                      {profile.ciiuCodes && (
                        <div>
                          <Label>Códigos CIIU</Label>
                          <p className="text-sm text-gray-700">{profile.ciiuCodes}</p>
                        </div>
                      )}
                      {profile.obligationCodes && (
                        <div>
                          <Label>Códigos de Obligaciones</Label>
                          <p className="text-sm text-gray-700">{profile.obligationCodes}</p>
                        </div>
                      )}
                      {profile.photoLogo && (
                        <div>
                          <Label>Foto/Logo</Label>
                          <a
                            href={profile.photoLogo}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="text-blue-600 hover:underline flex items-center gap-1"
                          >
                            <ExternalLink className="w-4 h-4" />
                            Ver imagen
                          </a>
                        </div>
                      )}
                    </div>
                  </div>
                )}
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="documents" className="space-y-4 mt-4">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <FileText className="w-5 h-5" />
                  Documentos Subidos
                </CardTitle>
              </CardHeader>
              <CardContent>
                {(() => {
                  // Determinar documentos requeridos según tipo de usuario
                  const requiredDocTypes: UserDocumentType[] =
                    profile.userType === UserType.NATURAL
                      ? [
                          UserDocumentType.CEDULA_COPIA,
                          UserDocumentType.RUT,
                          UserDocumentType.CAMARA_COMERCIO,
                        ]
                      : [UserDocumentType.RUT, UserDocumentType.CAMARA_COMERCIO];

                  const optionalDocTypes: UserDocumentType[] = [
                    UserDocumentType.CONTRATO_ALCANCE,
                    UserDocumentType.CARTA_AUTORIZACION_FACTURA,
                    UserDocumentType.OTHER,
                  ];

                  const uploadedDocTypes = documents.map((doc) => doc.documentType);
                  const missingRequired = requiredDocTypes.filter(
                    (type) => !uploadedDocTypes.includes(type)
                  );
                  const uploadedRequired = documents.filter((doc) =>
                    requiredDocTypes.includes(doc.documentType)
                  );
                  const uploadedOptional = documents.filter((doc) =>
                    optionalDocTypes.includes(doc.documentType)
                  );

                  return (
                    <div className="space-y-6">
                      {/* Documentos Requeridos */}
                      <div>
                        <h3 className="font-semibold mb-3 flex items-center gap-2">
                          Documentos Obligatorios
                          {missingRequired.length === 0 ? (
                            <Badge className="bg-green-100 text-green-800">
                              <CheckCircle className="w-3 h-3 mr-1" />
                              Completos
                            </Badge>
                          ) : (
                            <Badge className="bg-red-100 text-red-800">
                              <AlertCircle className="w-3 h-3 mr-1" />
                              Faltan {missingRequired.length}
                            </Badge>
                          )}
                        </h3>
                        {uploadedRequired.length > 0 ? (
                          <div className="space-y-3">
                            {uploadedRequired.map((doc) => (
                              <div
                                key={doc.id}
                                className="flex items-center justify-between p-4 border rounded-lg bg-green-50 border-green-200"
                              >
                                <div className="flex items-center gap-3">
                                  <CheckCircle className="w-5 h-5 text-green-600" />
                                  <div>
                                    <p className="font-medium flex items-center gap-2">
                                      {DOCUMENT_TYPE_LABELS[doc.documentType]}
                                      <span className="text-xs text-green-600 font-normal">
                                        ✓ Requerido
                                      </span>
                                    </p>
                                    <p className="text-sm text-gray-500">{doc.fileName}</p>
                                    <p className="text-xs text-gray-400">
                                      Subido: {format(doc.uploadedAt, "PPpp", { locale: es })}
                                    </p>
                                  </div>
                                </div>
                                <Button
                                  variant="outline"
                                  size="sm"
                                  onClick={() => window.open(doc.fileUrl, "_blank")}
                                >
                                  <Download className="w-4 h-4 mr-1" />
                                  Ver
                                </Button>
                              </div>
                            ))}
                          </div>
                        ) : (
                          <p className="text-gray-500 text-sm py-2">
                            No hay documentos requeridos subidos
                          </p>
                        )}
                        {missingRequired.length > 0 && (
                          <div className="mt-3 space-y-2">
                            <p className="text-sm font-medium text-red-600">
                              Documentos faltantes:
                            </p>
                            {missingRequired.map((docType) => (
                              <div
                                key={docType}
                                className="flex items-center gap-2 p-3 border border-red-200 rounded-lg bg-red-50"
                              >
                                <XCircle className="w-4 h-4 text-red-600" />
                                <span className="text-sm text-red-700">
                                  {DOCUMENT_TYPE_LABELS[docType]}{" "}
                                  <span className="font-semibold">*</span>
                                </span>
                              </div>
                            ))}
                          </div>
                        )}
                      </div>

                      {/* Documentos Opcionales */}
                      {uploadedOptional.length > 0 && (
                        <div>
                          <h3 className="font-semibold mb-3">Documentos Opcionales</h3>
                          <div className="space-y-3">
                            {uploadedOptional.map((doc) => (
                              <div
                                key={doc.id}
                                className="flex items-center justify-between p-4 border rounded-lg"
                              >
                                <div className="flex items-center gap-3">
                                  <FileText className="w-5 h-5 text-blue-600" />
                                  <div>
                                    <p className="font-medium">
                                      {DOCUMENT_TYPE_LABELS[doc.documentType]}
                                    </p>
                                    <p className="text-sm text-gray-500">{doc.fileName}</p>
                                    <p className="text-xs text-gray-400">
                                      Subido: {format(doc.uploadedAt, "PPpp", { locale: es })}
                                    </p>
                                  </div>
                                </div>
                                <Button
                                  variant="outline"
                                  size="sm"
                                  onClick={() => window.open(doc.fileUrl, "_blank")}
                                >
                                  <Download className="w-4 h-4 mr-1" />
                                  Ver
                                </Button>
                              </div>
                            ))}
                          </div>
                        </div>
                      )}

                      {documents.length === 0 && (
                        <p className="text-gray-500 text-center py-8">No hay documentos subidos</p>
                      )}
                    </div>
                  );
                })()}
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="validation" className="space-y-4 mt-4">
            <Card>
              <CardHeader>
                <CardTitle>Estado de Validación</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                {profile.profileValidated ? (
                  <div className="space-y-2">
                    <div className="flex items-center gap-2 text-green-600">
                      <CheckCircle className="w-5 h-5" />
                      <span className="font-semibold">Perfil Validado</span>
                    </div>
                    {profile.profileValidatedAt && (
                      <p className="text-sm text-gray-600">
                        Validado el: {format(profile.profileValidatedAt, "PPpp", { locale: es })}
                      </p>
                    )}
                  </div>
                ) : profile.profileRejectionReason ? (
                  <div className="space-y-2">
                    <div className="flex items-center gap-2 text-red-600">
                      <XCircle className="w-5 h-5" />
                      <span className="font-semibold">Perfil Rechazado</span>
                    </div>
                    <div>
                      <Label>Motivo de Rechazo</Label>
                      <p className="text-sm text-gray-700 bg-red-50 p-3 rounded border border-red-200">
                        {profile.profileRejectionReason}
                      </p>
                    </div>
                  </div>
                ) : (
                  <div className="space-y-4">
                    <div className="flex items-center gap-2 text-yellow-600">
                      <AlertCircle className="w-5 h-5" />
                      <span className="font-semibold">Pendiente de Validación</span>
                    </div>

                    {!showRejectionInput ? (
                      <div className="flex gap-2">
                        <Button
                          onClick={() => handleValidate(true)}
                          disabled={isSubmitting}
                          className="bg-green-600 hover:bg-green-700"
                        >
                          {isSubmitting ? (
                            <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                          ) : (
                            <CheckCircle className="mr-2 h-4 w-4" />
                          )}
                          Validar Perfil
                        </Button>
                        <Button
                          onClick={() => setShowRejectionInput(true)}
                          disabled={isSubmitting}
                          variant="destructive"
                        >
                          <XCircle className="mr-2 h-4 w-4" />
                          Rechazar Perfil
                        </Button>
                      </div>
                    ) : (
                      <div className="space-y-4">
                        <div>
                          <Label htmlFor="rejectionReason">Motivo de Rechazo *</Label>
                          <Textarea
                            id="rejectionReason"
                            value={rejectionReason}
                            onChange={(e) => setRejectionReason(e.target.value)}
                            placeholder="Describe el motivo del rechazo..."
                            rows={4}
                            disabled={isSubmitting}
                          />
                        </div>
                        <div className="flex gap-2">
                          <Button
                            onClick={() => handleValidate(false)}
                            disabled={isSubmitting || !rejectionReason.trim()}
                            variant="destructive"
                          >
                            {isSubmitting ? (
                              <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                            ) : (
                              <XCircle className="mr-2 h-4 w-4" />
                            )}
                            Confirmar Rechazo
                          </Button>
                          <Button
                            onClick={() => {
                              setShowRejectionInput(false);
                              setRejectionReason("");
                            }}
                            disabled={isSubmitting}
                            variant="outline"
                          >
                            Cancelar
                          </Button>
                        </div>
                      </div>
                    )}
                  </div>
                )}
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>

        <div className="flex justify-end gap-2 mt-4">
          <Button onClick={onClose} variant="outline" disabled={isSubmitting}>
            Cerrar
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
