"use client";

import React, { useState, useEffect } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Loader2, Upload, X, AlertCircle, CheckCircle2 } from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  Form,
  FormField,
  FormItem,
  FormLabel,
  FormControl,
  FormMessage,
} from "@/components/ui/form";
import { useErrorHandler } from "@/hooks/useErrorHandler";
import { put } from "@vercel/blob";
import {
  UserType,
  DocumentType,
  TaxRegime,
  CompanyTaxRegime,
  UserDocumentType,
} from "@prisma/client";
import { calculateNitDv } from "@/lib/nit-validator";
import { completeProfileSchema, CompleteProfileData } from "@/lib/validations/profile-schemas";

interface CompleteProfileModalProps {
  isOpen: boolean;
  onClose: () => void;
  onComplete: () => void;
  initialData?: {
    userType?: UserType;
    email?: string;
    phone?: string;
  };
}

interface DocumentUpload {
  type: UserDocumentType;
  file: File | null;
  url: string | null;
  uploading: boolean;
}

const DOCUMENT_LABELS: Record<UserDocumentType, string> = {
  CEDULA_COPIA: "Fotocopia de cédula",
  RUT: "RUT",
  CAMARA_COMERCIO: "Cámara de comercio",
  CONTRATO_ALCANCE: "Contrato-Alcance de contratación",
  CARTA_AUTORIZACION_FACTURA: "Carta autorizando factura",
  OTHER: "Otro documento",
};

export function CompleteProfileModal({
  isOpen,
  onClose,
  onComplete,
  initialData,
}: CompleteProfileModalProps) {
  const { showError } = useErrorHandler();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [activeTab, setActiveTab] = useState<"profile" | "documents">("profile");
  const [userType, setUserType] = useState<UserType>(initialData?.userType || UserType.NATURAL);

  // Inicializar React Hook Form con Zod resolver
  const form = useForm<CompleteProfileData>({
    resolver: zodResolver(completeProfileSchema),
    defaultValues: {
      userType: initialData?.userType || UserType.NATURAL,
      email: initialData?.email || "",
      phone: initialData?.phone || "",
      cellphone: "",
      address: "",
      city: "",
      department: "",
      country: "Colombia",
      // Persona Natural
      firstName: "",
      lastName: "",
      fullName: "",
      documentType: undefined,
      documentNumber: "",
      taxRegime: undefined,
      rutNumber: "",
      // Persona Jurídica
      companyName: "",
      nit: "",
      companyTaxRegime: undefined,
      legalRepresentativeName: "",
      legalRepresentativeDocument: "",
      legalRepresentativeSuplenteName: "",
      legalRepresentativeSuplenteDocument: "",
      // Datos adicionales
      businessDevelopmentArea: "",
      ciiuCodes: "",
      obligationCodes: "",
      photoLogo: "",
    },
    mode: "onBlur", // Validar al perder foco
  });

  // Mantener formData para compatibilidad temporal mientras migramos los campos
  const formData = form.watch();

  // Estado de documentos
  const [documents, setDocuments] = useState<DocumentUpload[]>([
    { type: UserDocumentType.CEDULA_COPIA, file: null, url: null, uploading: false },
    { type: UserDocumentType.RUT, file: null, url: null, uploading: false },
    { type: UserDocumentType.CAMARA_COMERCIO, file: null, url: null, uploading: false },
    { type: UserDocumentType.CONTRATO_ALCANCE, file: null, url: null, uploading: false },
    { type: UserDocumentType.CARTA_AUTORIZACION_FACTURA, file: null, url: null, uploading: false },
  ]);

  const [nitDv, setNitDv] = useState<string>("");

  // Calcular dígito verificador del NIT cuando cambia
  useEffect(() => {
    if (userType === UserType.JURIDICA && formData.nit) {
      try {
        const dv = calculateNitDv(formData.nit);
        setNitDv(dv);
      } catch {
        setNitDv("");
      }
    } else {
      setNitDv("");
    }
  }, [formData.nit, userType]);

  // Actualizar userType en el formulario cuando cambia
  useEffect(() => {
    form.setValue("userType", userType);
  }, [userType, form]);

  // Filtrar documentos según tipo de usuario
  const getRequiredDocuments = (): UserDocumentType[] => {
    if (userType === UserType.NATURAL) {
      return [UserDocumentType.CEDULA_COPIA, UserDocumentType.RUT];
    } else {
      return [UserDocumentType.RUT, UserDocumentType.CAMARA_COMERCIO];
    }
  };

  const requiredDocuments = getRequiredDocuments();
  const optionalDocuments: UserDocumentType[] = [
    UserDocumentType.CONTRATO_ALCANCE,
    UserDocumentType.CARTA_AUTORIZACION_FACTURA,
  ];

  const handleInputChange = (field: keyof CompleteProfileData, value: string) => {
    form.setValue(field, value as any);
  };

  const handleDocumentChange = async (index: number, file: File | null) => {
    if (!file) {
      const updated = [...documents];
      updated[index] = { ...updated[index], file: null, url: null };
      setDocuments(updated);
      return;
    }

    // Validar tamaño (máximo 10MB)
    if (file.size > 10 * 1024 * 1024) {
      showError(new Error("El archivo no puede ser mayor a 10MB"), {
        customTitle: "Archivo muy grande",
      });
      return;
    }

    // Validar tipo de archivo (PDF, imágenes)
    const validTypes = ["application/pdf", "image/jpeg", "image/jpg", "image/png", "image/webp"];
    if (!validTypes.includes(file.type)) {
      showError(new Error("Solo se permiten archivos PDF o imágenes (JPG, PNG, WEBP)"), {
        customTitle: "Tipo de archivo inválido",
      });
      return;
    }

    const updated = [...documents];
    updated[index] = { ...updated[index], file, uploading: true };
    setDocuments(updated);

    try {
      // Subir archivo a Vercel Blob
      const timestamp = Date.now();
      const fileName = `users/documents/${timestamp}-${file.name}`;
      const blob = await put(fileName, file, {
        access: "public",
        contentType: file.type,
      });

      updated[index] = {
        ...updated[index],
        file,
        url: blob.url,
        uploading: false,
      };
      setDocuments(updated);
    } catch (error) {
      updated[index] = { ...updated[index], file: null, uploading: false };
      setDocuments(updated);
      showError(error as Error, {
        customTitle: "Error al subir archivo",
      });
    }
  };

  const onSubmit = async (data: CompleteProfileData) => {
    setIsSubmitting(true);

    try {
      // Guardar perfil
      const profileResponse = await fetch("/api/users/complete-profile", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({
          ...data,
          nitDv: userType === UserType.JURIDICA && nitDv ? nitDv : undefined,
        }),
      });

      const profileResult = await profileResponse.json();

      if (!profileResponse.ok) {
        // Si el backend retorna errores por campo, establecerlos en el formulario
        if (profileResult.details?.fieldErrors) {
          Object.entries(profileResult.details.fieldErrors).forEach(([field, message]) => {
            form.setError(field as keyof CompleteProfileData, {
              type: "server",
              message: message as string,
            });
          });
        } else {
          form.setError("root", {
            message: profileResult.error || "Error al guardar el perfil",
          });
          showError(new Error(profileResult.error || "Error al guardar el perfil"), {
            customTitle: "Error al completar el perfil",
          });
        }
        return;
      }

      // Subir documentos
      for (const doc of documents) {
        if (doc.file && doc.url) {
          await fetch("/api/users/documents", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            credentials: "include",
            body: JSON.stringify({
              documentType: doc.type,
              fileName: doc.file.name,
              fileUrl: doc.url,
              fileSize: doc.file.size,
              mimeType: doc.file.type,
            }),
          });
        }
      }

      onComplete();
      onClose();
    } catch (error) {
      form.setError("root", {
        message: "Error de conexión. Por favor intenta nuevamente.",
      });
      showError(error as Error, {
        customTitle: "Error al completar el perfil",
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>Completar Perfil de Facturación</DialogTitle>
          <DialogDescription>
            Completa todos los datos requeridos para generar facturas según la normativa colombiana.
            Estos datos serán revisados por un administrador antes de poder generar PINs de
            autorización.
          </DialogDescription>
        </DialogHeader>

        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
            {/* Error general del formulario */}
            {form.formState.errors.root && (
              <div className="bg-red-50 border border-red-200 rounded-lg p-3">
                <p className="text-red-600 text-sm">{form.formState.errors.root.message}</p>
              </div>
            )}
            <Tabs
              value={activeTab}
              onValueChange={(v) => setActiveTab(v as "profile" | "documents")}
            >
              <TabsList className="grid w-full grid-cols-2">
                <TabsTrigger value="profile">Datos del Perfil</TabsTrigger>
                <TabsTrigger value="documents">Documentos</TabsTrigger>
              </TabsList>

              <TabsContent value="profile" className="space-y-4">
                {/* Tipo de Usuario */}
                <div className="space-y-2">
                  <Label>Tipo de Persona *</Label>
                  <Select
                    value={userType}
                    onValueChange={(value) => setUserType(value as UserType)}
                  >
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value={UserType.NATURAL}>Persona Natural</SelectItem>
                      <SelectItem value={UserType.JURIDICA}>Persona Jurídica</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                {/* Campos Comunes */}
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label>Correo Electrónico *</Label>
                    <Input
                      type="email"
                      value={formData.email}
                      onChange={(e) => handleInputChange("email", e.target.value)}
                      required
                    />
                  </div>
                  <div className="space-y-2">
                    <Label>Teléfono *</Label>
                    <Input
                      type="tel"
                      value={formData.phone}
                      onChange={(e) => handleInputChange("phone", e.target.value)}
                      required
                    />
                  </div>
                  <div className="space-y-2">
                    <Label>Celular *</Label>
                    <Input
                      type="tel"
                      value={formData.cellphone}
                      onChange={(e) => handleInputChange("cellphone", e.target.value)}
                      required
                    />
                  </div>
                  <div className="space-y-2">
                    <Label>País *</Label>
                    <Input
                      value={formData.country}
                      onChange={(e) => handleInputChange("country", e.target.value)}
                      required
                    />
                  </div>
                  <div className="space-y-2 col-span-2">
                    <Label>Dirección *</Label>
                    <Input
                      value={formData.address}
                      onChange={(e) => handleInputChange("address", e.target.value)}
                      required
                    />
                  </div>
                  <div className="space-y-2">
                    <Label>Ciudad *</Label>
                    <Input
                      value={formData.city}
                      onChange={(e) => handleInputChange("city", e.target.value)}
                      required
                    />
                  </div>
                  <div className="space-y-2">
                    <Label>Departamento *</Label>
                    <Input
                      value={formData.department}
                      onChange={(e) => handleInputChange("department", e.target.value)}
                      required
                    />
                  </div>
                </div>

                {/* Campos según tipo de usuario */}
                {userType === UserType.NATURAL ? (
                  <>
                    <div className="grid grid-cols-2 gap-4">
                      <div className="space-y-2">
                        <Label>Nombres *</Label>
                        <Input
                          value={formData.firstName}
                          onChange={(e) => handleInputChange("firstName", e.target.value)}
                          required
                        />
                      </div>
                      <div className="space-y-2">
                        <Label>Apellidos *</Label>
                        <Input
                          value={formData.lastName}
                          onChange={(e) => handleInputChange("lastName", e.target.value)}
                          required
                        />
                      </div>
                      <div className="space-y-2">
                        <Label>Tipo de Identificación *</Label>
                        <Select
                          value={formData.documentType}
                          onValueChange={(value) => handleInputChange("documentType", value)}
                        >
                          <SelectTrigger>
                            <SelectValue placeholder="Seleccione..." />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem key="doc-cc" value={DocumentType.CEDULA_CIUDADANIA}>
                              Cédula de Ciudadanía
                            </SelectItem>
                            <SelectItem key="doc-ce" value={DocumentType.CEDULA_EXTRANJERIA}>
                              Cédula de Extranjería
                            </SelectItem>
                            <SelectItem key="doc-passport" value={DocumentType.PASAPORTE}>
                              Pasaporte
                            </SelectItem>
                            <SelectItem key="doc-nit" value={DocumentType.NIT}>
                              NIT
                            </SelectItem>
                          </SelectContent>
                        </Select>
                      </div>
                      <div className="space-y-2">
                        <Label>Número de Identificación *</Label>
                        <Input
                          value={formData.documentNumber}
                          onChange={(e) => handleInputChange("documentNumber", e.target.value)}
                          required
                        />
                      </div>
                      <div className="space-y-2">
                        <Label>Régimen Tributario *</Label>
                        <Select
                          value={formData.taxRegime}
                          onValueChange={(value) => handleInputChange("taxRegime", value)}
                        >
                          <SelectTrigger>
                            <SelectValue placeholder="Seleccione..." />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem key="tax-simplificado" value={TaxRegime.SIMPLIFICADO}>
                              Régimen Simplificado
                            </SelectItem>
                            <SelectItem key="tax-comun" value={TaxRegime.COMUN}>
                              Régimen Común
                            </SelectItem>
                          </SelectContent>
                        </Select>
                      </div>
                      <div className="space-y-2">
                        <Label>Número RUT</Label>
                        <Input
                          value={formData.rutNumber}
                          onChange={(e) => handleInputChange("rutNumber", e.target.value)}
                        />
                      </div>
                    </div>
                  </>
                ) : (
                  <>
                    <div className="grid grid-cols-2 gap-4">
                      <div className="space-y-2 col-span-2">
                        <Label>Razón Social *</Label>
                        <Input
                          value={formData.companyName}
                          onChange={(e) => handleInputChange("companyName", e.target.value)}
                          required
                        />
                      </div>
                      <div className="space-y-2">
                        <Label>NIT *</Label>
                        <Input
                          value={formData.nit}
                          onChange={(e) => handleInputChange("nit", e.target.value)}
                          required
                        />
                      </div>
                      <div className="space-y-2">
                        <Label>DV (Dígito Verificador)</Label>
                        <Input value={nitDv} disabled className="bg-gray-100" />
                        <p className="text-xs text-gray-500">Calculado automáticamente</p>
                      </div>
                      <div className="space-y-2">
                        <Label>Régimen Tributario *</Label>
                        <Select
                          value={formData.companyTaxRegime}
                          onValueChange={(value) => handleInputChange("companyTaxRegime", value)}
                        >
                          <SelectTrigger>
                            <SelectValue placeholder="Seleccione..." />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem
                              key="company-tax-responsable"
                              value={CompanyTaxRegime.RESPONSABLE_IVA}
                            >
                              Responsable de IVA
                            </SelectItem>
                            <SelectItem
                              key="company-tax-no-responsable"
                              value={CompanyTaxRegime.NO_RESPONSABLE_IVA}
                            >
                              No Responsable de IVA
                            </SelectItem>
                            <SelectItem
                              key="company-tax-gran"
                              value={CompanyTaxRegime.GRAN_CONTRIBUYENTE}
                            >
                              Gran Contribuyente
                            </SelectItem>
                          </SelectContent>
                        </Select>
                      </div>
                      <div className="space-y-2">
                        <Label>Representante Legal Principal - Nombre *</Label>
                        <Input
                          value={formData.legalRepresentativeName}
                          onChange={(e) =>
                            handleInputChange("legalRepresentativeName", e.target.value)
                          }
                          required
                        />
                      </div>
                      <div className="space-y-2">
                        <Label>Representante Legal Principal - Documento *</Label>
                        <Input
                          value={formData.legalRepresentativeDocument}
                          onChange={(e) =>
                            handleInputChange("legalRepresentativeDocument", e.target.value)
                          }
                          required
                        />
                      </div>
                      <div className="space-y-2">
                        <Label>Representante Legal Suplente - Nombre</Label>
                        <Input
                          value={formData.legalRepresentativeSuplenteName}
                          onChange={(e) =>
                            handleInputChange("legalRepresentativeSuplenteName", e.target.value)
                          }
                        />
                      </div>
                      <div className="space-y-2">
                        <Label>Representante Legal Suplente - Documento</Label>
                        <Input
                          value={formData.legalRepresentativeSuplenteDocument}
                          onChange={(e) =>
                            handleInputChange("legalRepresentativeSuplenteDocument", e.target.value)
                          }
                        />
                      </div>
                    </div>
                  </>
                )}

                {/* Campos adicionales */}
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label>Área de Desarrollo Empresarial</Label>
                    <Input
                      value={formData.businessDevelopmentArea}
                      onChange={(e) => handleInputChange("businessDevelopmentArea", e.target.value)}
                    />
                  </div>
                  <div className="space-y-2 col-span-2">
                    <Label>Códigos CIIU</Label>
                    <Input
                      value={formData.ciiuCodes}
                      onChange={(e) => handleInputChange("ciiuCodes", e.target.value)}
                      placeholder="Ingrese los códigos CIIU separados por comas"
                    />
                  </div>
                  <div className="space-y-2 col-span-2">
                    <Label>Códigos de Obligaciones</Label>
                    <Input
                      value={formData.obligationCodes}
                      onChange={(e) => handleInputChange("obligationCodes", e.target.value)}
                      placeholder="Ingrese los códigos de obligaciones separados por comas"
                    />
                  </div>
                </div>
              </TabsContent>

              <TabsContent value="documents" className="space-y-4">
                <div className="space-y-6">
                  {/* Documentos Obligatorios */}
                  <div>
                    <h3 className="text-lg font-semibold mb-4">Documentos Obligatorios</h3>
                    <div className="space-y-4">
                      {documents
                        .filter((doc) => requiredDocuments.includes(doc.type))
                        .map((doc, index) => {
                          const docIndex = documents.findIndex((d) => d.type === doc.type);
                          return (
                            <div
                              key={doc.type}
                              className="space-y-2 p-4 border rounded-lg bg-gray-50"
                            >
                              <Label className="flex items-center gap-2">
                                {DOCUMENT_LABELS[doc.type]} <span className="text-red-500">*</span>
                              </Label>
                              <div className="flex items-center gap-2">
                                <Input
                                  type="file"
                                  accept=".pdf,.jpg,.jpeg,.png,.webp"
                                  onChange={(e) =>
                                    handleDocumentChange(docIndex, e.target.files?.[0] || null)
                                  }
                                  className="flex-1"
                                  disabled={doc.uploading}
                                />
                                {doc.uploading && (
                                  <Loader2 className="w-4 h-4 animate-spin text-blue-500" />
                                )}
                                {doc.url && !doc.uploading && (
                                  <CheckCircle2 className="w-4 h-4 text-green-500" />
                                )}
                              </div>
                              {doc.url && (
                                <div className="flex items-center gap-2 text-xs text-gray-600">
                                  <CheckCircle2 className="w-3 h-3 text-green-500" />
                                  <span>Archivo subido: {doc.file?.name || "Archivo"}</span>
                                  <a
                                    href={doc.url}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="text-blue-600 hover:underline"
                                  >
                                    Ver archivo
                                  </a>
                                </div>
                              )}
                              {!doc.url && !doc.uploading && (
                                <p className="text-xs text-gray-500">
                                  Formatos aceptados: PDF, JPG, PNG, WEBP (máx. 10MB)
                                </p>
                              )}
                            </div>
                          );
                        })}
                    </div>
                  </div>

                  {/* Documentos Opcionales */}
                  <div>
                    <h3 className="text-lg font-semibold mb-4">Documentos Opcionales</h3>
                    <div className="space-y-4">
                      {documents
                        .filter((doc) => optionalDocuments.includes(doc.type))
                        .map((doc, index) => {
                          const docIndex = documents.findIndex((d) => d.type === doc.type);
                          return (
                            <div key={doc.type} className="space-y-2 p-4 border rounded-lg">
                              <Label>{DOCUMENT_LABELS[doc.type]}</Label>
                              <div className="flex items-center gap-2">
                                <Input
                                  type="file"
                                  accept=".pdf,.jpg,.jpeg,.png,.webp"
                                  onChange={(e) =>
                                    handleDocumentChange(docIndex, e.target.files?.[0] || null)
                                  }
                                  className="flex-1"
                                  disabled={doc.uploading}
                                />
                                {doc.uploading && (
                                  <Loader2 className="w-4 h-4 animate-spin text-blue-500" />
                                )}
                                {doc.url && !doc.uploading && (
                                  <CheckCircle2 className="w-4 h-4 text-green-500" />
                                )}
                              </div>
                              {doc.url && (
                                <div className="flex items-center gap-2 text-xs text-gray-600">
                                  <CheckCircle2 className="w-3 h-3 text-green-500" />
                                  <span>Archivo subido: {doc.file?.name || "Archivo"}</span>
                                  <a
                                    href={doc.url}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="text-blue-600 hover:underline"
                                  >
                                    Ver archivo
                                  </a>
                                </div>
                              )}
                            </div>
                          );
                        })}
                    </div>
                  </div>
                </div>
              </TabsContent>
            </Tabs>

            <div className="flex justify-end gap-2 pt-4 border-t">
              <Button type="button" variant="outline" onClick={onClose} disabled={isSubmitting}>
                Cancelar
              </Button>
              <Button type="submit" disabled={isSubmitting}>
                {isSubmitting ? (
                  <>
                    <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                    Guardando...
                  </>
                ) : (
                  "Guardar Perfil"
                )}
              </Button>
            </div>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
}
