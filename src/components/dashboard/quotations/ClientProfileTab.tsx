"use client";

import React, { useState, useEffect, useCallback } from "react";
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
  MapPin,
  AlertCircle,
  Shield,
  RefreshCw,
  ShoppingCart,
  Package,
  Wrench,
  CreditCard,
  Calendar,
} from "lucide-react";
import { DocumentViewer } from "@/components/ui/DocumentViewer";
import ActivePINCard from "./ActivePINCard";
import { useErrorHandler } from "@/hooks/useErrorHandler";
import { toast } from "sonner";
import { UserType, UserDocumentType } from "@prisma/client";
import { format } from "date-fns";
import { es } from "date-fns/locale";
import {
  ProfileData,
  UserDocument,
  DOCUMENT_TYPE_LABELS,
  USER_TYPE_LABELS,
  DOCUMENT_TYPE_LABELS_PROFILE,
  TAX_REGIME_LABELS,
  COMPANY_TAX_REGIME_LABELS,
  getRequiredDocuments,
  OPTIONAL_DOCUMENTS,
  getMissingRequiredDocuments,
  getProfileValidationStatus,
} from "./profile-types";

interface ClientProfileTabProps {
  quotationId: string;
  userId: string | null;
  isAssignedAdvisor: boolean;
  onProfileValidated?: () => void;
}

// Interfaces para los productos y servicios de la cotización
interface QuotationProduct {
  id: string;
  quantity: number;
  unitPrice: number;
  subtotal: number;
  product: {
    id: string;
    name: string;
    basePrice: number;
  };
}

interface QuotationService {
  id: string;
  quantity: number;
  unitPrice: number;
  subtotal: number;
  service: {
    id: string;
    name: string;
    price: number;
    pricingType: string;
  };
}

interface QuotationData {
  id: string;
  status: string;
  totalAmount: number;
  createdAt: string;
  membership: {
    id: string;
    name: string;
    price: number;
  } | null;
  contractPlan: {
    id: string;
    name: string;
    duration: number;
    discount: number;
  } | null;
  quotationItems: QuotationProduct[];
  quotationServiceItems: QuotationService[];
}

export default function ClientProfileTab({
  quotationId,
  userId,
  isAssignedAdvisor,
  onProfileValidated,
}: ClientProfileTabProps) {
  const { showError } = useErrorHandler();
  const [loading, setLoading] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [profile, setProfile] = useState<ProfileData | null>(null);
  const [documents, setDocuments] = useState<UserDocument[]>([]);
  const [rejectionReason, setRejectionReason] = useState("");
  const [showRejectionInput, setShowRejectionInput] = useState(false);
  const [activeTab, setActiveTab] = useState("profile");
  const [viewingDocument, setViewingDocument] = useState<{
    fileUrl: string;
    fileName: string;
    documentType: string;
  } | null>(null);
  const [userCode, setUserCode] = useState<string | null>(null);
  const [quotationData, setQuotationData] = useState<QuotationData | null>(null);

  const loadProfileData = useCallback(async () => {
    setLoading(true);
    try {
      // Cargar datos de la cotización (productos/servicios)
      const quotationResponse = await fetch(`/api/quotations/${quotationId}`, {
        credentials: "include",
      });

      if (quotationResponse.ok) {
        const quotationResult = await quotationResponse.json();
        if (quotationResult.data) {
          const data = quotationResult.data;
          // Mapear los datos al formato esperado por el componente
          setQuotationData({
            id: data.id,
            status: data.status,
            totalAmount: Number(data.grandTotal ?? data.finalTotal ?? 0),
            createdAt: data.createdAt,
            membership: data.membership,
            contractPlan: data.contractPlan,
            quotationItems: (data.quotationItems || []).map((item: any) => ({
              id: item.id,
              quantity: item.quantity,
              unitPrice: Number(item.unitPrice ?? 0),
              subtotal: Number(item.totalPrice ?? 0),
              product: item.product,
            })),
            quotationServiceItems: (data.quotationServiceItems || []).map((item: any) => ({
              id: item.id,
              quantity: item.quantity,
              unitPrice: Number(item.unitPrice ?? 0),
              subtotal: Number(item.totalPrice ?? 0),
              service: item.service,
            })),
          });
        }
      }

      // Solo cargar perfil si hay userId
      if (!userId) {
        setLoading(false);
        return;
      }

      const response = await fetch(`/api/users/${userId}`, {
        credentials: "include",
      });

      if (!response.ok) {
        throw new Error("Error al cargar el perfil");
      }

      const data = await response.json();
      const userData = data.data || data;

      // Guardar el código del usuario
      if (userData.customId) {
        setUserCode(userData.customId);
      }

      if (userData.profile) {
        setProfile({
          ...userData.profile,
          profileValidatedAt: userData.profile.profileValidatedAt
            ? new Date(userData.profile.profileValidatedAt)
            : null,
        });
      }

      // Cargar documentos del usuario
      const documentsResponse = await fetch(`/api/users/documents?userId=${userId}`, {
        credentials: "include",
      });

      if (documentsResponse.ok) {
        const docsData = await documentsResponse.json();
        const documentsList = docsData.documents || docsData.data || [];
        if (documentsList.length > 0) {
          setDocuments(
            documentsList.map((doc: UserDocument) => ({
              ...doc,
              uploadedAt: new Date(doc.uploadedAt),
            }))
          );
        }
      }
    } catch (error) {
      showError(error as Error, { customMessage: "Error al cargar el perfil del cliente" });
    } finally {
      setLoading(false);
    }
  }, [userId, quotationId, showError]);

  useEffect(() => {
    loadProfileData();
  }, [loadProfileData]);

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
        toast.success(validated ? "Perfil validado" : "Perfil rechazado", {
          description: result.message,
        });
        // Recargar datos del perfil
        await loadProfileData();
        // Notificar al padre que se validó el perfil
        if (onProfileValidated) {
          onProfileValidated();
        }
        setShowRejectionInput(false);
        setRejectionReason("");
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

  // Estado de carga
  if (loading) {
    return (
      <div className="flex justify-center items-center h-64">
        <Loader2 className="h-8 w-8 animate-spin text-blue-600" />
        <span className="ml-2 text-gray-600">Cargando perfil del cliente...</span>
      </div>
    );
  }

  // Sin usuario asociado
  if (!userId) {
    return (
      <div className="flex flex-col items-center justify-center h-64 text-center">
        <User className="h-12 w-12 text-gray-400 mb-4" />
        <h3 className="text-lg font-medium text-gray-900">Sin cliente asociado</h3>
        <p className="text-gray-500 mt-2">
          Esta cotización aún no tiene un usuario asociado.
          <br />
          El cliente debe completar su perfil tributario primero.
        </p>
      </div>
    );
  }

  // Sin perfil
  if (!profile) {
    return (
      <div className="flex flex-col items-center justify-center h-64 text-center">
        <AlertCircle className="h-12 w-12 text-yellow-500 mb-4" />
        <h3 className="text-lg font-medium text-gray-900">Perfil no completado</h3>
        <p className="text-gray-500 mt-2">
          El cliente aún no ha completado su perfil tributario.
          <br />
          Una vez que lo complete, podrás validarlo aquí.
        </p>
        <Button variant="outline" className="mt-4" onClick={loadProfileData}>
          <RefreshCw className="w-4 h-4 mr-2" />
          Verificar nuevamente
        </Button>
      </div>
    );
  }

  const isNatural = profile.userType === UserType.NATURAL;
  const isJuridica = profile.userType === UserType.JURIDICA;
  const validationStatus = getProfileValidationStatus(profile);
  const missingDocs = getMissingRequiredDocuments(documents, profile.userType);
  const hasAllRequiredDocs = missingDocs.length === 0;
  const canValidate = isAssignedAdvisor && validationStatus === "pending";

  return (
    <div className="space-y-4">
      {/* Badge de estado */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          {validationStatus === "validated" ? (
            <Badge className="bg-green-100 text-green-800 px-3 py-1">
              <CheckCircle className="w-4 h-4 mr-1" />
              Perfil Validado
            </Badge>
          ) : validationStatus === "rejected" ? (
            <Badge className="bg-red-100 text-red-800 px-3 py-1">
              <XCircle className="w-4 h-4 mr-1" />
              Perfil Rechazado
            </Badge>
          ) : (
            <Badge className="bg-yellow-100 text-yellow-800 px-3 py-1">
              <AlertCircle className="w-4 h-4 mr-1" />
              Pendiente de Validación
            </Badge>
          )}

          {!hasAllRequiredDocs && (
            <Badge className="bg-red-50 text-red-700 px-3 py-1">
              <FileText className="w-4 h-4 mr-1" />
              Faltan {missingDocs.length} documentos
            </Badge>
          )}
        </div>

        <Button variant="outline" size="sm" onClick={loadProfileData}>
          <RefreshCw className="w-4 h-4 mr-1" />
          Actualizar
        </Button>
      </div>

      <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
        <TabsList className="grid w-full grid-cols-3">
          <TabsTrigger value="profile">Información</TabsTrigger>
          <TabsTrigger value="documents" className="relative">
            Documentos
            {!hasAllRequiredDocs && (
              <span className="absolute -top-1 -right-1 w-2 h-2 bg-red-500 rounded-full" />
            )}
          </TabsTrigger>
          <TabsTrigger value="validation">
            <Shield className="w-4 h-4 mr-1" />
            Validación
          </TabsTrigger>
        </TabsList>

        {/* Pestaña de Información del Perfil */}
        <TabsContent value="profile" className="space-y-4 mt-4">
          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="flex items-center gap-2 text-base">
                {isNatural ? <User className="w-5 h-5" /> : <Building className="w-5 h-5" />}
                {USER_TYPE_LABELS[profile.userType]}
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              {/* Información de Contacto */}
              <div>
                <h4 className="font-medium text-sm text-gray-500 mb-2 flex items-center gap-2">
                  <Mail className="w-4 h-4" />
                  Información de Contacto
                </h4>
                <div className="grid grid-cols-2 md:grid-cols-3 gap-3 text-sm">
                  <div>
                    <span className="text-gray-500">Email:</span>
                    <p className="font-medium">{profile.email}</p>
                  </div>
                  <div>
                    <span className="text-gray-500">Teléfono:</span>
                    <p className="font-medium">{profile.phone || "N/A"}</p>
                  </div>
                  <div>
                    <span className="text-gray-500">Código:</span>
                    <p className="font-medium text-[#166099]">{userCode || "N/A"}</p>
                  </div>
                  <div className="col-span-2 md:col-span-1">
                    <span className="text-gray-500">Dirección:</span>
                    <p className="font-medium">{profile.address || "N/A"}</p>
                  </div>
                </div>
              </div>

              {/* Ubicación */}
              <div>
                <h4 className="font-medium text-sm text-gray-500 mb-2 flex items-center gap-2">
                  <MapPin className="w-4 h-4" />
                  Ubicación
                </h4>
                <div className="grid grid-cols-3 gap-3 text-sm">
                  <div>
                    <span className="text-gray-500">Ciudad:</span>
                    <p className="font-medium">{profile.city || "N/A"}</p>
                  </div>
                  <div>
                    <span className="text-gray-500">Departamento:</span>
                    <p className="font-medium">{profile.department || "N/A"}</p>
                  </div>
                  <div>
                    <span className="text-gray-500">País:</span>
                    <p className="font-medium">{profile.country || "N/A"}</p>
                  </div>
                </div>
              </div>

              {/* Información según tipo de persona */}
              {isNatural && (
                <div>
                  <h4 className="font-medium text-sm text-gray-500 mb-2">Datos Personales</h4>
                  <div className="grid grid-cols-2 md:grid-cols-3 gap-3 text-sm">
                    <div>
                      <span className="text-gray-500">Nombre:</span>
                      <p className="font-medium">
                        {profile.fullName ||
                          `${profile.firstName || ""} ${profile.lastName || ""}`.trim() ||
                          "N/A"}
                      </p>
                    </div>
                    <div>
                      <span className="text-gray-500">Tipo Doc.:</span>
                      <p className="font-medium">
                        {profile.documentType
                          ? DOCUMENT_TYPE_LABELS_PROFILE[profile.documentType]
                          : "N/A"}
                      </p>
                    </div>
                    <div>
                      <span className="text-gray-500">No. Doc.:</span>
                      <p className="font-medium">{profile.documentNumber || "N/A"}</p>
                    </div>
                    <div>
                      <span className="text-gray-500">Régimen:</span>
                      <p className="font-medium">
                        {profile.taxRegime ? TAX_REGIME_LABELS[profile.taxRegime] : "N/A"}
                      </p>
                    </div>
                    <div>
                      <span className="text-gray-500">RUT:</span>
                      <p className="font-medium">{profile.rutNumber || "N/A"}</p>
                    </div>
                  </div>
                </div>
              )}

              {isJuridica && (
                <div>
                  <h4 className="font-medium text-sm text-gray-500 mb-2">Datos Empresariales</h4>
                  <div className="grid grid-cols-2 md:grid-cols-3 gap-3 text-sm">
                    <div className="col-span-2">
                      <span className="text-gray-500">Razón Social:</span>
                      <p className="font-medium">{profile.companyName || "N/A"}</p>
                    </div>
                    <div>
                      <span className="text-gray-500">NIT:</span>
                      <p className="font-medium">
                        {profile.nit ? `${profile.nit}-${profile.nitDv || ""}` : "N/A"}
                      </p>
                    </div>
                    <div>
                      <span className="text-gray-500">Régimen:</span>
                      <p className="font-medium">
                        {profile.companyTaxRegime
                          ? COMPANY_TAX_REGIME_LABELS[profile.companyTaxRegime]
                          : "N/A"}
                      </p>
                    </div>
                    <div className="col-span-2">
                      <span className="text-gray-500">Rep. Legal:</span>
                      <p className="font-medium">{profile.legalRepresentativeName || "N/A"}</p>
                    </div>
                    <div>
                      <span className="text-gray-500">Doc. Rep.:</span>
                      <p className="font-medium">{profile.legalRepresentativeDocument || "N/A"}</p>
                    </div>
                  </div>
                </div>
              )}
            </CardContent>
          </Card>

          {/* Sección de Productos/Servicios Adquiridos */}
          {quotationData && (
            <Card className="mt-4">
              <CardHeader className="pb-2">
                <CardTitle className="flex items-center gap-2 text-base">
                  <ShoppingCart className="w-5 h-5 text-[#166099]" />
                  Productos y Servicios Adquiridos
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                {/* Membresía */}
                {quotationData.membership && (
                  <div className="bg-gradient-to-r from-[#166099]/10 to-[#3698d0]/10 rounded-lg p-4 border border-[#166099]/20">
                    <div className="flex items-center gap-2 mb-2">
                      <CreditCard className="w-5 h-5 text-[#166099]" />
                      <h4 className="font-semibold text-gray-900">Membresía</h4>
                    </div>
                    <div className="grid grid-cols-2 md:grid-cols-3 gap-3 text-sm">
                      <div>
                        <span className="text-gray-500">Plan:</span>
                        <p className="font-medium text-[#166099]">
                          {quotationData.membership.name}
                        </p>
                      </div>
                      <div>
                        <span className="text-gray-500">Precio Base:</span>
                        <p className="font-medium">
                          ${quotationData.membership.price.toLocaleString("es-CO")}
                        </p>
                      </div>
                      {quotationData.contractPlan && (
                        <>
                          <div>
                            <span className="text-gray-500">Contrato:</span>
                            <p className="font-medium">{quotationData.contractPlan.name}</p>
                          </div>
                          <div>
                            <span className="text-gray-500">Duración:</span>
                            <p className="font-medium flex items-center gap-1">
                              <Calendar className="w-4 h-4" />
                              {quotationData.contractPlan.duration} meses
                            </p>
                          </div>
                          {quotationData.contractPlan.discount > 0 && (
                            <div>
                              <span className="text-gray-500">Descuento:</span>
                              <p className="font-medium text-green-600">
                                {quotationData.contractPlan.discount}%
                              </p>
                            </div>
                          )}
                        </>
                      )}
                    </div>
                  </div>
                )}

                {/* Productos */}
                {quotationData.quotationItems && quotationData.quotationItems.length > 0 && (
                  <div>
                    <div className="flex items-center gap-2 mb-3">
                      <Package className="w-5 h-5 text-blue-600" />
                      <h4 className="font-medium text-gray-700">
                        Productos ({quotationData.quotationItems.length})
                      </h4>
                    </div>
                    <div className="space-y-2">
                      {quotationData.quotationItems.map((item) => (
                        <div
                          key={item.id}
                          className="flex items-center justify-between p-3 rounded-lg border bg-gray-50 hover:bg-gray-100 transition-colors"
                        >
                          <div className="flex items-center gap-3">
                            <div className="bg-blue-100 p-2 rounded-lg">
                              <Package className="w-4 h-4 text-blue-600" />
                            </div>
                            <div>
                              <p className="font-medium text-gray-900">{item.product.name}</p>
                              <p className="text-xs text-gray-500">
                                Cantidad: {item.quantity} × $
                                {(item.unitPrice ?? 0).toLocaleString("es-CO")}
                              </p>
                            </div>
                          </div>
                          <div className="text-right">
                            <p className="font-semibold text-gray-900">
                              ${(item.subtotal ?? 0).toLocaleString("es-CO")}
                            </p>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* Servicios */}
                {quotationData.quotationServiceItems &&
                  quotationData.quotationServiceItems.length > 0 && (
                    <div>
                      <div className="flex items-center gap-2 mb-3">
                        <Wrench className="w-5 h-5 text-purple-600" />
                        <h4 className="font-medium text-gray-700">
                          Servicios ({quotationData.quotationServiceItems.length})
                        </h4>
                      </div>
                      <div className="space-y-2">
                        {quotationData.quotationServiceItems.map((item) => (
                          <div
                            key={item.id}
                            className="flex items-center justify-between p-3 rounded-lg border bg-gray-50 hover:bg-gray-100 transition-colors"
                          >
                            <div className="flex items-center gap-3">
                              <div className="bg-purple-100 p-2 rounded-lg">
                                <Wrench className="w-4 h-4 text-purple-600" />
                              </div>
                              <div>
                                <p className="font-medium text-gray-900">{item.service.name}</p>
                                <p className="text-xs text-gray-500">
                                  Cantidad: {item.quantity} × $
                                  {item.unitPrice.toLocaleString("es-CO")}
                                  {item.service.pricingType === "MONTHLY" && " /mes"}
                                  {item.service.pricingType === "HOURLY" && " /hora"}
                                </p>
                              </div>
                            </div>
                            <div className="text-right">
                              <p className="font-semibold text-gray-900">
                                ${item.subtotal.toLocaleString("es-CO")}
                              </p>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                {/* Total */}
                <div className="border-t pt-4 mt-4">
                  <div className="flex items-center justify-between">
                    <span className="text-lg font-semibold text-gray-700">
                      Total de la Cotización:
                    </span>
                    <span className="text-xl font-bold text-[#166099]">
                      ${(quotationData.totalAmount ?? 0).toLocaleString("es-CO")}
                    </span>
                  </div>
                </div>

                {/* Sin productos ni servicios */}
                {!quotationData.membership &&
                  (!quotationData.quotationItems || quotationData.quotationItems.length === 0) &&
                  (!quotationData.quotationServiceItems ||
                    quotationData.quotationServiceItems.length === 0) && (
                    <div className="text-center py-8 text-gray-500">
                      <ShoppingCart className="w-12 h-12 mx-auto mb-2 text-gray-400" />
                      <p>No hay productos o servicios registrados en esta cotización</p>
                    </div>
                  )}
              </CardContent>
            </Card>
          )}
        </TabsContent>

        {/* Pestaña de Documentos */}
        <TabsContent value="documents" className="space-y-4 mt-4">
          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="flex items-center gap-2 text-base">
                <FileText className="w-5 h-5" />
                Documentos del Cliente
                {hasAllRequiredDocs ? (
                  <Badge className="bg-green-100 text-green-800 ml-2">
                    <CheckCircle className="w-3 h-3 mr-1" />
                    Completos
                  </Badge>
                ) : (
                  <Badge className="bg-red-100 text-red-800 ml-2">
                    <AlertCircle className="w-3 h-3 mr-1" />
                    Faltan {missingDocs.length}
                  </Badge>
                )}
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {/* Documentos Obligatorios */}
                <div>
                  <h4 className="font-medium text-sm text-gray-700 mb-3">
                    Documentos Obligatorios
                  </h4>
                  <div className="space-y-2">
                    {getRequiredDocuments(profile.userType).map((docType) => {
                      const doc = documents.find((d) => d.documentType === docType);
                      return (
                        <div
                          key={docType}
                          className={`flex items-center justify-between p-3 rounded-lg border ${
                            doc ? "bg-green-50 border-green-200" : "bg-red-50 border-red-200"
                          }`}
                        >
                          <div className="flex items-center gap-2">
                            {doc ? (
                              <CheckCircle className="w-4 h-4 text-green-600" />
                            ) : (
                              <XCircle className="w-4 h-4 text-red-600" />
                            )}
                            <span className="text-sm font-medium">
                              {DOCUMENT_TYPE_LABELS[docType]}
                            </span>
                          </div>
                          {doc && (
                            <Button
                              variant="ghost"
                              size="sm"
                              onClick={() =>
                                setViewingDocument({
                                  fileUrl: doc.fileUrl,
                                  fileName: doc.fileName,
                                  documentType: DOCUMENT_TYPE_LABELS[doc.documentType],
                                })
                              }
                            >
                              <Download className="w-4 h-4 mr-1" />
                              Ver
                            </Button>
                          )}
                        </div>
                      );
                    })}
                  </div>
                </div>

                {/* Documentos Opcionales */}
                {documents.some((d) => OPTIONAL_DOCUMENTS.includes(d.documentType)) && (
                  <div>
                    <h4 className="font-medium text-sm text-gray-700 mb-3">
                      Documentos Opcionales
                    </h4>
                    <div className="space-y-2">
                      {documents
                        .filter((d) => OPTIONAL_DOCUMENTS.includes(d.documentType))
                        .map((doc) => (
                          <div
                            key={doc.id}
                            className="flex items-center justify-between p-3 rounded-lg border bg-gray-50"
                          >
                            <div className="flex items-center gap-2">
                              <FileText className="w-4 h-4 text-blue-600" />
                              <div>
                                <span className="text-sm font-medium">
                                  {DOCUMENT_TYPE_LABELS[doc.documentType]}
                                </span>
                                <p className="text-xs text-gray-500">{doc.fileName}</p>
                              </div>
                            </div>
                            <Button
                              variant="ghost"
                              size="sm"
                              onClick={() =>
                                setViewingDocument({
                                  fileUrl: doc.fileUrl,
                                  fileName: doc.fileName,
                                  documentType: DOCUMENT_TYPE_LABELS[doc.documentType],
                                })
                              }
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
                  <div className="text-center py-8 text-gray-500">
                    <FileText className="w-12 h-12 mx-auto mb-2 text-gray-400" />
                    <p>No hay documentos subidos</p>
                  </div>
                )}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Pestaña de Validación */}
        <TabsContent value="validation" className="space-y-4 mt-4">
          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="flex items-center gap-2 text-base">
                <Shield className="w-5 h-5" />
                Estado de Validación
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              {/* Estado actual */}
              {validationStatus === "validated" && (
                <div className="bg-green-50 border border-green-200 rounded-lg p-4">
                  <div className="flex items-center gap-2 text-green-700 mb-2">
                    <CheckCircle className="w-5 h-5" />
                    <span className="font-medium">Perfil Validado</span>
                  </div>
                  {profile.profileValidatedAt && (
                    <p className="text-sm text-green-600">
                      Validado el: {format(profile.profileValidatedAt, "PPpp", { locale: es })}
                    </p>
                  )}
                </div>
              )}

              {validationStatus === "rejected" && (
                <div className="bg-red-50 border border-red-200 rounded-lg p-4">
                  <div className="flex items-center gap-2 text-red-700 mb-2">
                    <XCircle className="w-5 h-5" />
                    <span className="font-medium">Perfil Rechazado</span>
                  </div>
                  <div className="mt-2">
                    <Label className="text-red-700">Motivo:</Label>
                    <p className="text-sm text-red-600 mt-1">
                      {profile.profileRejectionReason || "Sin motivo especificado"}
                    </p>
                  </div>
                </div>
              )}

              {validationStatus === "pending" && (
                <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4">
                  <div className="flex items-center gap-2 text-yellow-700 mb-2">
                    <AlertCircle className="w-5 h-5" />
                    <span className="font-medium">Pendiente de Validación</span>
                  </div>
                  <p className="text-sm text-yellow-600">
                    El perfil del cliente está pendiente de ser validado por un asesor o
                    administrador.
                  </p>
                </div>
              )}

              {/* Acciones de validación - solo si es asesor asignado y está pendiente */}
              {canValidate && (
                <div className="border-t pt-4 mt-4">
                  <h4 className="font-medium mb-3">Acciones de Validación</h4>

                  {!hasAllRequiredDocs && (
                    <div className="bg-orange-50 border border-orange-200 rounded-lg p-3 mb-4">
                      <div className="flex items-center gap-2 text-orange-700">
                        <AlertCircle className="w-4 h-4" />
                        <span className="text-sm font-medium">
                          Advertencia: Faltan documentos obligatorios
                        </span>
                      </div>
                      <p className="text-sm text-orange-600 mt-1">
                        Si validas el perfil sin todos los documentos, no se podrán generar PINs.
                      </p>
                    </div>
                  )}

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
                        Rechazar
                      </Button>
                    </div>
                  ) : (
                    <div className="space-y-3">
                      <div>
                        <Label htmlFor="rejectionReason">Motivo de Rechazo *</Label>
                        <Textarea
                          id="rejectionReason"
                          value={rejectionReason}
                          onChange={(e) => setRejectionReason(e.target.value)}
                          placeholder="Describe el motivo del rechazo..."
                          rows={3}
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

              {/* Mensaje si no es el asesor asignado */}
              {!isAssignedAdvisor && validationStatus === "pending" && (
                <div className="bg-gray-50 border border-gray-200 rounded-lg p-3 mt-4">
                  <p className="text-sm text-gray-600">
                    Solo el asesor asignado a esta cotización puede validar o rechazar el perfil.
                  </p>
                </div>
              )}

              {/* Mostrar PIN activo si el perfil está validado */}
              {/* El componente ActivePINCard maneja internamente los permisos (solo asesores/admins pueden verlo) */}
              {validationStatus === "validated" && (
                <div className="mt-6">
                  <ActivePINCard quotationId={quotationId} onRefresh={loadProfileData} />
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>

      {/* Document Viewer Modal */}
      {viewingDocument && (
        <DocumentViewer
          isOpen={!!viewingDocument}
          onClose={() => setViewingDocument(null)}
          fileUrl={viewingDocument.fileUrl}
          fileName={viewingDocument.fileName}
          documentType={viewingDocument.documentType}
        />
      )}
    </div>
  );
}
