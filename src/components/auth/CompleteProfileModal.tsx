"use client";

import React, { useState, useEffect } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Loader2 } from "lucide-react";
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
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Form } from "@/components/ui/form";
import { useErrorHandler } from "@/hooks/useErrorHandler";
import { UserType } from "@prisma/client";
import { completeProfileSchema } from "@/lib/validations/profile-schemas";
import { z } from "zod";
import { toast } from "sonner";

// Importar tipos
import { CompleteProfileModalProps } from "./CompleteProfile/types";

// Importar hooks personalizados
import {
  useLocations,
  useTaxData,
  useDocuments,
  useVerificationDigit,
  useEmailVerification,
  useLogoUpload,
} from "./CompleteProfile/hooks";

// Importar componentes
import {
  EmailSelection,
  LocationFields,
  NaturalPersonFields,
  LegalPersonFields,
  TaxDataFields,
  AdditionalInfoFields,
  DocumentsTab,
} from "./CompleteProfile/components";

// Importar utilidades
import { parseClientName } from "./CompleteProfile/utils/parseClientName";

export function CompleteProfileModal({
  isOpen,
  onClose,
  onComplete,
  initialData,
  quotationData,
  quotationId,
}: CompleteProfileModalProps) {
  const { showError } = useErrorHandler();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [activeTab, setActiveTab] = useState<"profile" | "documents">("profile");
  const [userType, setUserType] = useState<UserType>(initialData?.userType || UserType.NATURAL);
  const [showDocumentErrors, setShowDocumentErrors] = useState(false);
  const [useQuotationEmail, setUseQuotationEmail] = useState<boolean | undefined>(
    initialData?.userType === UserType.NATURAL ? true : undefined
  );

  // Parsear nombre del cliente
  const { firstName: parsedFirstName, lastName: parsedLastName } = parseClientName(
    quotationData?.clientName
  );

  // Inicializar React Hook Form
  const form = useForm({
    resolver: zodResolver(completeProfileSchema),
    defaultValues: {
      userType: initialData?.userType || UserType.NATURAL,
      authEmail: undefined,
      useQuotationEmail: initialData?.userType === UserType.NATURAL ? true : undefined,
      quotationId: quotationId || "",
      password: undefined,
      confirmPassword: undefined,
      email: quotationData?.clientEmail || initialData?.email || "",
      phone: quotationData?.clientPhone || initialData?.phone || "",
      address: "",
      countryId: undefined,
      stateId: undefined,
      cityId: undefined,
      city: "",
      department: "",
      country: "Colombia",
      firstName: parsedFirstName || "",
      lastName: parsedLastName || "",
      fullName: quotationData?.clientName || "",
      documentType: undefined,
      documentNumber: "",
      taxRegime: undefined,
      rutNumber: "",
      companyName: "",
      nit: "",
      companyTaxRegime: undefined,
      legalRepresentativeName: "",
      legalRepresentativeDocument: "",
      legalRepresentativeSuplenteName: "",
      legalRepresentativeSuplenteDocument: "",
      businessDevelopmentAreaId: undefined,
      ciiuCode1Id: undefined,
      ciiuCode2Id: undefined,
      obligationIds: [],
      photoLogo: "",
      tradeName: "",
    },
    mode: "onBlur",
  });

  const formData = form.watch();

  // Usar hooks personalizados
  const locationsData = useLocations(form);
  const taxData = useTaxData();
  const documentsData = useDocuments(userType);
  const { nitDv, rutDv } = useVerificationDigit(form, userType);
  const emailVerification = useEmailVerification(quotationData?.clientEmail);
  const logoUpload = useLogoUpload(form);

  // Limpiar errores de documentos cuando se suben documentos
  const handleDocumentChangeWithReset = (index: number, file: File | null) => {
    // Limpiar el estado de error cuando el usuario sube un documento
    if (file) {
      setShowDocumentErrors(false);
      form.clearErrors("root");
    }
    documentsData.handleDocumentChange(index, file);
  };

  // Handler personalizado que valida documentos ANTES de la validación del formulario
  const handleFormSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    console.log("=== handleFormSubmit iniciado ===");

    // Validar documentos primero (antes de la validación de Zod)
    const { valid, missingDocs } = documentsData.validateRequiredDocuments();
    console.log("Validación de documentos:", { valid, missingDocs });
    
    if (!valid) {
      const errorMessage = `Debe cargar los siguientes documentos obligatorios: ${missingDocs.join(", ")}`;
      form.setError("root", {
        message: errorMessage,
      });
      // Mostrar toast de error más visible
      toast.error("Documentos faltantes", {
        description: errorMessage,
        duration: 6000,
      });
      // Activar indicadores visuales de error en la pestaña de documentos
      setShowDocumentErrors(true);
      setActiveTab("documents");
      return;
    }

    console.log("Documentos válidos, procediendo con validación del formulario...");
    console.log("Datos del formulario:", form.getValues());
    
    // Validar el formulario manualmente primero para ver errores
    const isValid = await form.trigger();
    console.log("Formulario válido:", isValid);
    
    if (!isValid) {
      console.log("Errores del formulario:", form.formState.errors);
      // Mostrar errores de validación
      const errors = form.formState.errors;
      const errorMessages: string[] = [];
      
      Object.entries(errors).forEach(([field, error]) => {
        if (error && typeof error === 'object' && 'message' in error) {
          errorMessages.push(`${field}: ${error.message}`);
        }
      });
      
      if (errorMessages.length > 0) {
        toast.error("Errores en el formulario", {
          description: errorMessages.slice(0, 3).join(", "),
          duration: 6000,
        });
      }
      
      // Cambiar a la pestaña de perfil si hay errores allí
      setActiveTab("profile");
      return;
    }

    // Si todo está válido, proceder con el submit
    console.log("Todo válido, enviando formulario...");
    form.handleSubmit(onSubmit)(e);
  };

  // Actualizar userType en el formulario cuando cambia
  useEffect(() => {
    form.setValue("userType", userType);
    if (userType === UserType.NATURAL) {
      setUseQuotationEmail(true);
      form.setValue("useQuotationEmail", true);
      form.setValue("authEmail", undefined);
      emailVerification.setIsNewUser(false);
    } else {
      setUseQuotationEmail(undefined);
      form.setValue("useQuotationEmail", undefined);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [userType, form]);

  // Actualizar valores del formulario cuando cambian los datos de la cotización
  useEffect(() => {
    if (quotationData) {
      const { firstName: parsedFirstName, lastName: parsedLastName } = parseClientName(
        quotationData.clientName
      );

      if (quotationData.clientEmail) {
        form.setValue("email", quotationData.clientEmail);
      }
      if (quotationData.clientPhone) {
        form.setValue("phone", quotationData.clientPhone);
      }
      if (parsedFirstName) {
        form.setValue("firstName", parsedFirstName);
      }
      if (parsedLastName) {
        form.setValue("lastName", parsedLastName);
      }
      if (quotationData.clientName) {
        form.setValue("fullName", quotationData.clientName);
      }
    }
  }, [quotationData, form]);

  const handleInputChange = (field: string, value: string) => {
    form.setValue(field as any, value as any);
  };

  const onSubmit = async (data: z.infer<typeof completeProfileSchema>) => {
    setIsSubmitting(true);

    try {
      // Nota: La validación de documentos ya se hace en handleFormSubmit

      // Determinar authEmail según la opción elegida
      let finalAuthEmail: string | undefined;
      if (userType === UserType.NATURAL) {
        finalAuthEmail = quotationData?.clientEmail;
      } else if (userType === UserType.JURIDICA) {
        if (useQuotationEmail === true) {
          finalAuthEmail = quotationData?.clientEmail;
        } else {
          finalAuthEmail = data.authEmail;
        }
      }

      const profileResponse = await fetch("/api/users/complete-profile", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({
          ...data,
          authEmail: finalAuthEmail,
          useQuotationEmail: userType === UserType.NATURAL ? true : useQuotationEmail,
          quotationId: quotationId || "",
          password: emailVerification.isNewUser && data.password ? data.password : undefined,
          confirmPassword:
            emailVerification.isNewUser && data.confirmPassword ? data.confirmPassword : undefined,
          nitDv: userType === UserType.JURIDICA && nitDv ? nitDv : undefined,
        }),
      });

      const profileResult = await profileResponse.json();

      if (!profileResponse.ok) {
        if (profileResult.details?.fieldErrors) {
          Object.entries(profileResult.details.fieldErrors).forEach(([field, message]) => {
            form.setError(field as any, {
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

      // Subir documentos al servidor
      for (const doc of documentsData.documents) {
        if (doc.file) {
          try {
            // Primero subir el archivo a Vercel Blob via API
            const formData = new FormData();
            formData.append("file", doc.file);
            formData.append("documentType", doc.type);

            const uploadResponse = await fetch("/api/upload/document", {
              method: "POST",
              credentials: "include",
              body: formData,
            });

            const uploadResult = await uploadResponse.json();

            if (uploadResponse.ok && uploadResult.success) {
              // Guardar referencia del documento en la base de datos
              await fetch("/api/users/documents", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                credentials: "include",
                body: JSON.stringify({
                  documentType: doc.type,
                  fileName: doc.file.name,
                  fileUrl: uploadResult.data.url,
                  fileSize: doc.file.size,
                  mimeType: doc.file.type,
                }),
              });
            } else {
              console.warn(`No se pudo subir el documento ${doc.type}:`, uploadResult.error);
            }
          } catch (uploadError) {
            console.warn(`Error al subir documento ${doc.type}:`, uploadError);
            // Continuar con los otros documentos aunque uno falle
          }
        }
      }

      toast.success("Perfil enviado para revisión", {
        description:
          "Un asesor o administrador validará tus datos. Recibirás un email con el PIN una vez que tu perfil sea aprobado.",
        duration: 6000,
      });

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
      <DialogContent className="max-w-4xl max-h-[90vh] overflow-hidden flex flex-col p-0">
        {/* Header fijo */}
        <div className="sticky top-0 z-10 bg-white px-6 pt-6 pb-4 border-b">
          <DialogHeader>
            <DialogTitle>Completar perfil Tributario</DialogTitle>
            <DialogDescription>
              Completa todos los datos requeridos para generar facturas según la normativa
              colombiana. Estos datos serán revisados por un administrador antes de poder generar
              PINs de autorización.
            </DialogDescription>
          </DialogHeader>
        </div>

        <Form {...form}>
          <form
            onSubmit={handleFormSubmit}
            className="flex flex-col h-full overflow-hidden"
          >
            <Tabs
              value={activeTab}
              onValueChange={(v) => setActiveTab(v as "profile" | "documents")}
              className="flex flex-col h-full overflow-hidden"
            >
              {/* Pestañas fijas */}
              <div className="sticky top-0 z-10 bg-white px-6 py-3 border-b">
                {/* Error general del formulario */}
                {form.formState.errors.root && (
                  <div className="bg-red-50 border border-red-200 rounded-lg p-3 mb-3">
                    <p className="text-red-600 text-sm">{form.formState.errors.root.message}</p>
                  </div>
                )}
                <TabsList className="grid w-full grid-cols-2">
                  <TabsTrigger value="profile">Datos del Perfil</TabsTrigger>
                  <TabsTrigger value="documents">Documentos</TabsTrigger>
                </TabsList>
              </div>

              {/* Contenido scrolleable */}
              <div className="flex-1 overflow-y-auto px-6 py-4">
                <TabsContent
                  value="profile"
                  className="space-y-4 mt-0"
                  forceMount
                  style={{ display: activeTab === "profile" ? "block" : "none" }}
                >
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

                  {/* Email de la Cotización (siempre visible) */}
                  {quotationData?.clientEmail && (
                    <div className="space-y-2 p-3 bg-gray-50 rounded-lg border border-gray-200">
                      <Label className="text-sm font-medium text-gray-700">
                        Email de la cotización
                      </Label>
                      <Input
                        type="email"
                        value={quotationData.clientEmail}
                        readOnly
                        className="bg-gray-100 cursor-not-allowed"
                      />
                      <p className="text-xs text-gray-500">
                        Este email se mantiene como histórico de la cotización
                      </p>
                    </div>
                  )}

                  {/* Opción de Email para Autenticación */}
                  <EmailSelection
                    userType={userType}
                    quotationEmail={quotationData?.clientEmail}
                    useQuotationEmail={useQuotationEmail}
                    setUseQuotationEmail={setUseQuotationEmail}
                    form={form}
                    formData={formData}
                    handleInputChange={handleInputChange}
                    checkEmailExists={emailVerification.checkEmailExists}
                    checkingEmail={emailVerification.checkingEmail}
                    isNewUser={emailVerification.isNewUser}
                    setIsNewUser={emailVerification.setIsNewUser}
                  />

                  {/* Campos Comunes */}
                  <LocationFields
                    form={form}
                    formData={formData}
                    handleInputChange={handleInputChange}
                    {...locationsData}
                  />

                  {/* Campos según tipo de usuario */}
                  {userType === UserType.NATURAL ? (
                    <NaturalPersonFields
                      formData={formData}
                      handleInputChange={handleInputChange}
                      rutDv={rutDv}
                    />
                  ) : (
                    <LegalPersonFields
                      formData={formData}
                      handleInputChange={handleInputChange}
                      nitDv={nitDv}
                    />
                  )}

                  {/* Campos adicionales - CIIU y Obligaciones Tributarias */}
                  <TaxDataFields form={form} formData={formData} {...taxData} />

                  {/* Nombre Comercial y Logo */}
                  <AdditionalInfoFields
                    formData={formData}
                    handleInputChange={handleInputChange}
                    handleLogoUpload={logoUpload.handleLogoUpload}
                    photoLogoUploading={logoUpload.photoLogoUploading}
                  />
                </TabsContent>

                <TabsContent
                  value="documents"
                  className="space-y-4 mt-0"
                  forceMount
                  style={{ display: activeTab === "documents" ? "block" : "none" }}
                >
                  <DocumentsTab
                    documents={documentsData.documents}
                    requiredDocuments={documentsData.requiredDocuments}
                    optionalDocuments={documentsData.optionalDocuments}
                    DOCUMENT_LABELS={documentsData.DOCUMENT_LABELS}
                    handleDocumentChange={handleDocumentChangeWithReset}
                    showMissingError={showDocumentErrors}
                  />
                </TabsContent>
              </div>
            </Tabs>

            {/* Botones fijos en la parte inferior */}
            <div className="sticky bottom-0 z-10 bg-white px-6 py-4 border-t">
              <div className="flex justify-end gap-2">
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
            </div>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
}
