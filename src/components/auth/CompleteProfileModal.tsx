"use client";

import React, { useState, useEffect } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Loader2, Upload, X, AlertCircle, CheckCircle2, Eye, EyeOff } from "lucide-react";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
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
import { calculateNitDv, calculateRutDv } from "@/lib/nit-validator";
import { completeProfileSchema } from "@/lib/validations/profile-schemas";
import { z } from "zod";

interface CompleteProfileModalProps {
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
  quotationData,
  quotationId,
}: CompleteProfileModalProps) {
  const { showError } = useErrorHandler();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [activeTab, setActiveTab] = useState<"profile" | "documents">("profile");
  const [userType, setUserType] = useState<UserType>(initialData?.userType || UserType.NATURAL);
  const [useQuotationEmail, setUseQuotationEmail] = useState<boolean | undefined>(
    initialData?.userType === UserType.NATURAL ? true : undefined
  );
  const [isNewUser, setIsNewUser] = useState(false);
  const [checkingEmail, setCheckingEmail] = useState(false);

  // Parsear clientName para obtener firstName y lastName
  // Maneja nombres compuestos comunes en Colombia:
  // - 2 palabras: primera = nombres, segunda = apellidos
  // - 3 palabras: primeras 2 = nombres, tercera = apellidos
  // - 4 palabras: primeras 2 = nombres, últimas 2 = apellidos
  // - 5+ palabras: primeras 2 = nombres, resto = apellidos
  const parseClientName = (clientName?: string): { firstName: string; lastName: string } => {
    if (!clientName) return { firstName: "", lastName: "" };
    const nameParts = clientName
      .trim()
      .split(/\s+/)
      .filter((part) => part.length > 0);

    if (nameParts.length === 0) {
      return { firstName: "", lastName: "" };
    }

    if (nameParts.length === 1) {
      return { firstName: nameParts[0], lastName: "" };
    }

    if (nameParts.length === 2) {
      // Caso simple: "Juan Pérez" -> nombres: "Juan", apellidos: "Pérez"
      return { firstName: nameParts[0], lastName: nameParts[1] };
    }

    if (nameParts.length === 3) {
      // Caso: "Juan Carlos Pérez" -> nombres: "Juan Carlos", apellidos: "Pérez"
      return { firstName: `${nameParts[0]} ${nameParts[1]}`, lastName: nameParts[2] };
    }

    if (nameParts.length === 4) {
      // Caso: "Juan Carlos Pérez García" -> nombres: "Juan Carlos", apellidos: "Pérez García"
      return {
        firstName: `${nameParts[0]} ${nameParts[1]}`,
        lastName: `${nameParts[2]} ${nameParts[3]}`,
      };
    }

    // Caso con 5+ palabras: primeras 2 = nombres, resto = apellidos
    // Ejemplo: "Juan Carlos Pérez García López" -> nombres: "Juan Carlos", apellidos: "Pérez García López"
    return {
      firstName: `${nameParts[0]} ${nameParts[1]}`,
      lastName: nameParts.slice(2).join(" "),
    };
  };

  const { firstName: parsedFirstName, lastName: parsedLastName } = parseClientName(
    quotationData?.clientName
  );

  // Inicializar React Hook Form con Zod resolver
  const form = useForm({
    resolver: zodResolver(completeProfileSchema),
    defaultValues: {
      userType: initialData?.userType || UserType.NATURAL,
      // Campos de autenticación
      authEmail: undefined,
      useQuotationEmail: initialData?.userType === UserType.NATURAL ? true : undefined,
      quotationId: quotationId || "",
      password: undefined,
      confirmPassword: undefined,
      // Campos comunes
      email: quotationData?.clientEmail || initialData?.email || "",
      phone: quotationData?.clientPhone || initialData?.phone || "",
      address: "",
      // Ubicación - IDs de relaciones
      countryId: undefined,
      stateId: undefined,
      cityId: undefined,
      // Campos legacy para compatibilidad temporal
      city: "",
      department: "",
      country: "Colombia",
      // Persona Natural - precargar desde cotización
      firstName: parsedFirstName || "",
      lastName: parsedLastName || "",
      fullName: quotationData?.clientName || "",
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
      // Datos adicionales - CIIU y Obligaciones (IDs)
      businessDevelopmentAreaId: undefined,
      ciiuCode1Id: undefined,
      ciiuCode2Id: undefined,
      obligationIds: [],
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
  const [rutDv, setRutDv] = useState<string>("");

  // Estados para ubicación
  const [countries, setCountries] = useState<
    Array<{ id: string; code: string; name: string; nameEs: string | null }>
  >([]);
  const [states, setStates] = useState<
    Array<{ id: string; code: string; name: string; nameEs: string | null }>
  >([]);
  const [cities, setCities] = useState<Array<{ id: string; name: string; nameEs: string | null }>>(
    []
  );
  const [loadingCountries, setLoadingCountries] = useState(false);
  const [loadingStates, setLoadingStates] = useState(false);
  const [loadingCities, setLoadingCities] = useState(false);

  // Estados para CIIU y Obligaciones Tributarias
  const [ciiuSections, setCiiuSections] = useState<
    Array<{ id: string; code: string; name: string; nameEs: string | null }>
  >([]);
  const [ciiuCodes, setCiiuCodes] = useState<
    Array<{
      id: string;
      code: string;
      name: string;
      nameEs: string | null;
      description: string | null;
    }>
  >([]);
  const [taxObligations, setTaxObligations] = useState<
    Array<{
      id: string;
      code: string;
      name: string;
      nameEs: string | null;
      description: string | null;
    }>
  >([]);
  const [loadingCiiuSections, setLoadingCiiuSections] = useState(false);
  const [loadingCiiuCodes, setLoadingCiiuCodes] = useState(false);
  const [loadingTaxObligations, setLoadingTaxObligations] = useState(false);

  // Calcular dígito verificador del NIT cuando cambia
  const nitValue = form.watch("nit" as any);
  useEffect(() => {
    if (userType === UserType.JURIDICA && nitValue) {
      try {
        const dv = calculateNitDv(nitValue);
        setNitDv(dv);
      } catch {
        setNitDv("");
      }
    } else {
      setNitDv("");
    }
  }, [nitValue, userType]);

  // Copiar automáticamente el número de cédula al RUT cuando cambia
  const documentNumberValue = form.watch("documentNumber" as any);
  const rutNumberValue = form.watch("rutNumber" as any);
  useEffect(() => {
    if (userType === UserType.NATURAL && documentNumberValue) {
      const cleanDocumentNumber = documentNumberValue.replace(/[-\s]/g, "");
      const cleanRutNumber = rutNumberValue?.replace(/[-\s]/g, "") || "";

      // Solo copiar si el RUT está vacío o si el usuario no lo ha modificado manualmente
      // (es decir, si el RUT sigue siendo igual al documento anterior)
      if (cleanDocumentNumber && (!cleanRutNumber || cleanRutNumber === cleanDocumentNumber)) {
        // Solo actualizar si realmente cambió para evitar bucles
        if (cleanRutNumber !== cleanDocumentNumber) {
          form.setValue("rutNumber" as any, cleanDocumentNumber);
        }
      }
    } else if (userType === UserType.NATURAL && !documentNumberValue) {
      // Limpiar RUT si se borra el documento
      form.setValue("rutNumber" as any, "");
    }
  }, [documentNumberValue, rutNumberValue, userType, form]);

  // Calcular dígito verificador del RUT cuando cambia
  useEffect(() => {
    if (userType === UserType.NATURAL && rutNumberValue) {
      try {
        const cleanRut = rutNumberValue.replace(/[-\s]/g, "");
        if (cleanRut && /^\d+$/.test(cleanRut)) {
          const dv = calculateRutDv(cleanRut);
          setRutDv(dv);
        } else {
          setRutDv("");
        }
      } catch {
        setRutDv("");
      }
    } else {
      setRutDv("");
    }
  }, [rutNumberValue, userType]);

  // Cargar países al montar el componente
  useEffect(() => {
    const loadCountries = async () => {
      setLoadingCountries(true);
      try {
        const response = await fetch("/api/locations/countries");
        if (response.ok) {
          const result = await response.json();
          if (result.success) {
            setCountries(result.data);
          }
        }
      } catch (error) {
        console.error("Error loading countries:", error);
      } finally {
        setLoadingCountries(false);
      }
    };
    loadCountries();
  }, []);

  // Cargar estados cuando cambia el país seleccionado
  const countryId = form.watch("countryId" as any);
  useEffect(() => {
    if (countryId) {
      const loadStates = async () => {
        setLoadingStates(true);
        setStates([]);
        setCities([]);
        form.setValue("stateId" as any, undefined);
        form.setValue("cityId" as any, undefined);
        try {
          const response = await fetch(`/api/locations/states?countryId=${countryId}`);
          if (response.ok) {
            const result = await response.json();
            if (result.success) {
              setStates(result.data);
            }
          }
        } catch (error) {
          console.error("Error loading states:", error);
        } finally {
          setLoadingStates(false);
        }
      };
      loadStates();
    } else {
      setStates([]);
      setCities([]);
    }
  }, [countryId, form]);

  // Cargar ciudades cuando cambia el estado seleccionado
  const stateId = form.watch("stateId" as any);
  useEffect(() => {
    if (stateId) {
      const loadCities = async () => {
        setLoadingCities(true);
        setCities([]);
        form.setValue("cityId" as any, undefined);
        try {
          const response = await fetch(`/api/locations/cities?stateId=${stateId}`);
          if (response.ok) {
            const result = await response.json();
            if (result.success) {
              setCities(result.data);
            }
          }
        } catch (error) {
          console.error("Error loading cities:", error);
        } finally {
          setLoadingCities(false);
        }
      };
      loadCities();
    } else {
      setCities([]);
    }
  }, [stateId, form]);

  // Cargar secciones CIIU al montar el componente
  useEffect(() => {
    const loadCiiuSections = async () => {
      setLoadingCiiuSections(true);
      try {
        const response = await fetch("/api/ciiu/sections");
        if (response.ok) {
          const result = await response.json();
          if (result.success) {
            setCiiuSections(result.data);
          }
        }
      } catch (error) {
        console.error("Error loading CIIU sections:", error);
      } finally {
        setLoadingCiiuSections(false);
      }
    };
    loadCiiuSections();
  }, []);

  // Cargar códigos CIIU cuando cambia la sección seleccionada
  const businessDevelopmentAreaId = form.watch("businessDevelopmentAreaId" as any);
  useEffect(() => {
    if (businessDevelopmentAreaId) {
      const loadCiiuCodes = async () => {
        setLoadingCiiuCodes(true);
        setCiiuCodes([]);
        form.setValue("ciiuCode1Id" as any, undefined);
        form.setValue("ciiuCode2Id" as any, undefined);
        try {
          const response = await fetch(`/api/ciiu/codes?sectionId=${businessDevelopmentAreaId}`);
          if (response.ok) {
            const result = await response.json();
            if (result.success) {
              setCiiuCodes(result.data);
            }
          }
        } catch (error) {
          console.error("Error loading CIIU codes:", error);
        } finally {
          setLoadingCiiuCodes(false);
        }
      };
      loadCiiuCodes();
    } else {
      setCiiuCodes([]);
      form.setValue("ciiuCode1Id" as any, undefined);
      form.setValue("ciiuCode2Id" as any, undefined);
    }
  }, [businessDevelopmentAreaId, form]);

  // Cargar obligaciones tributarias al montar el componente
  useEffect(() => {
    const loadTaxObligations = async () => {
      setLoadingTaxObligations(true);
      try {
        const response = await fetch("/api/tax-obligations");
        if (response.ok) {
          const result = await response.json();
          if (result.success) {
            setTaxObligations(result.data);
          }
        }
      } catch (error) {
        console.error("Error loading tax obligations:", error);
      } finally {
        setLoadingTaxObligations(false);
      }
    };
    loadTaxObligations();
  }, []);

  // Actualizar userType en el formulario cuando cambia
  useEffect(() => {
    form.setValue("userType" as any, userType);
    // Si cambia a NATURAL, forzar useQuotationEmail = true
    if (userType === UserType.NATURAL) {
      setUseQuotationEmail(true);
      form.setValue("useQuotationEmail" as any, true);
      form.setValue("authEmail" as any, undefined);
      setIsNewUser(false);
    } else {
      // Si cambia a JURIDICA, resetear useQuotationEmail
      setUseQuotationEmail(undefined);
      form.setValue("useQuotationEmail" as any, undefined);
    }
  }, [userType, form]);

  // Función para verificar si el email existe
  const checkEmailExists = async (email: string) => {
    if (!email || email === quotationData?.clientEmail) {
      setIsNewUser(false);
      return;
    }

    setCheckingEmail(true);
    try {
      const response = await fetch(`/api/users/check-email?email=${encodeURIComponent(email)}`);
      const result = await response.json();

      if (result.success) {
        setIsNewUser(!result.data.exists);
      } else {
        setIsNewUser(true); // Asumir nuevo usuario si hay error
      }
    } catch (error) {
      console.error("Error checking email:", error);
      setIsNewUser(true); // Asumir nuevo usuario si hay error
    } finally {
      setCheckingEmail(false);
    }
  };

  // Actualizar valores del formulario cuando cambian los datos de la cotización
  useEffect(() => {
    if (quotationData) {
      const { firstName: parsedFirstName, lastName: parsedLastName } = parseClientName(
        quotationData.clientName
      );

      if (quotationData.clientEmail) {
        form.setValue("email" as any, quotationData.clientEmail);
      }
      if (quotationData.clientPhone) {
        form.setValue("phone" as any, quotationData.clientPhone);
      }
      if (parsedFirstName) {
        form.setValue("firstName" as any, parsedFirstName);
      }
      if (parsedLastName) {
        form.setValue("lastName" as any, parsedLastName);
      }
      if (quotationData.clientName) {
        form.setValue("fullName" as any, quotationData.clientName);
      }
    }
  }, [quotationData, form]);

  // Filtrar documentos según tipo de usuario
  const getRequiredDocuments = (): UserDocumentType[] => {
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

  const requiredDocuments = getRequiredDocuments();
  const optionalDocuments: UserDocumentType[] = [
    UserDocumentType.CONTRATO_ALCANCE,
    UserDocumentType.CARTA_AUTORIZACION_FACTURA,
  ];

  const handleInputChange = (field: string, value: string) => {
    form.setValue(field as any, value as any);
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

  const onSubmit = async (data: z.infer<typeof completeProfileSchema>) => {
    setIsSubmitting(true);

    try {
      // Guardar perfil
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
          password: isNewUser && data.password ? data.password : undefined,
          confirmPassword: isNewUser && data.confirmPassword ? data.confirmPassword : undefined,
          nitDv: userType === UserType.JURIDICA && nitDv ? nitDv : undefined,
        }),
      });

      const profileResult = await profileResponse.json();

      if (!profileResponse.ok) {
        // Si el backend retorna errores por campo, establecerlos en el formulario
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

      // Mostrar mensaje de éxito
      alert(
        "Tu perfil ha sido enviado para revisión. Un asesor o administrador validará tus datos. Recibirás un email con el PIN una vez que tu perfil sea aprobado."
      );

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
          <DialogTitle>Completar perfil Tributario</DialogTitle>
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
                {userType === UserType.NATURAL ? (
                  <div className="space-y-2">
                    <Label>Email para autenticación *</Label>
                    <Input
                      type="email"
                      value={quotationData?.clientEmail || formData.email}
                      readOnly
                      className="bg-gray-100 cursor-not-allowed"
                    />
                    <p className="text-xs text-gray-500">
                      Este email será usado para iniciar sesión
                    </p>
                  </div>
                ) : (
                  <div className="space-y-4 p-4 bg-blue-50 rounded-lg border border-blue-200">
                    <Label className="text-base font-semibold text-gray-800">
                      ¿Qué email deseas usar para autenticación? *
                    </Label>
                    <RadioGroup
                      value={
                        useQuotationEmail === true
                          ? "same"
                          : useQuotationEmail === false
                            ? "new"
                            : ""
                      }
                      onValueChange={(value) => {
                        const useSame = value === "same";
                        setUseQuotationEmail(useSame);
                        form.setValue("useQuotationEmail" as any, useSame);
                        if (useSame) {
                          form.setValue("authEmail" as any, undefined);
                          setIsNewUser(false);
                        } else {
                          form.setValue("authEmail" as any, "");
                        }
                      }}
                      className="space-y-3"
                    >
                      <div className="flex items-center space-x-2 p-3 rounded-md border border-gray-200 bg-white hover:bg-gray-50 cursor-pointer">
                        <RadioGroupItem value="same" id="same-email" />
                        <Label htmlFor="same-email" className="cursor-pointer flex-1">
                          <div>
                            <div className="font-medium">Usar el mismo email de la cotización</div>
                            <div className="text-sm text-gray-500">
                              {quotationData?.clientEmail || "Email de la cotización"}
                            </div>
                          </div>
                        </Label>
                      </div>
                      <div className="flex items-center space-x-2 p-3 rounded-md border border-gray-200 bg-white hover:bg-gray-50 cursor-pointer">
                        <RadioGroupItem value="new" id="new-email" />
                        <Label htmlFor="new-email" className="cursor-pointer flex-1">
                          <div>
                            <div className="font-medium">Crear un email nuevo</div>
                            <div className="text-sm text-gray-500">
                              Establecerás un email diferente para iniciar sesión
                            </div>
                          </div>
                        </Label>
                      </div>
                    </RadioGroup>

                    {/* Campo de email nuevo si selecciona crear nuevo */}
                    {useQuotationEmail === false && (
                      <div className="space-y-2 mt-4">
                        <Label>Email para autenticación *</Label>
                        <Input
                          type="email"
                          value={formData.authEmail || ""}
                          onChange={async (e) => {
                            const email = e.target.value;
                            handleInputChange("authEmail", email);
                            if (email && email !== quotationData?.clientEmail) {
                              await checkEmailExists(email);
                            } else {
                              setIsNewUser(false);
                            }
                          }}
                          placeholder="nuevo@email.com"
                          required
                          className={form.formState.errors.authEmail ? "border-red-500" : ""}
                        />
                        {checkingEmail && (
                          <p className="text-xs text-blue-600">Verificando disponibilidad...</p>
                        )}
                        {form.formState.errors.authEmail && (
                          <p className="text-xs text-red-500">
                            {form.formState.errors.authEmail.message}
                          </p>
                        )}
                        {formData.authEmail &&
                          formData.authEmail === quotationData?.clientEmail && (
                            <p className="text-xs text-red-500">
                              El email debe ser diferente al email de la cotización
                            </p>
                          )}

                        {/* Campos de password si es nuevo usuario */}
                        {isNewUser &&
                          formData.authEmail &&
                          formData.authEmail !== quotationData?.clientEmail && (
                            <div className="space-y-3 mt-4 p-3 bg-yellow-50 rounded-lg border border-yellow-200">
                              <p className="text-sm font-medium text-yellow-800">
                                Este email no está registrado. Debes establecer una contraseña.
                              </p>
                              <div className="space-y-2">
                                <Label>Contraseña *</Label>
                                <Input
                                  type="password"
                                  value={formData.password || ""}
                                  onChange={(e) => handleInputChange("password", e.target.value)}
                                  placeholder="Mínimo 8 caracteres"
                                  required
                                  className={form.formState.errors.password ? "border-red-500" : ""}
                                />
                                {form.formState.errors.password && (
                                  <p className="text-xs text-red-500">
                                    {form.formState.errors.password.message}
                                  </p>
                                )}
                              </div>
                              <div className="space-y-2">
                                <Label>Confirmar contraseña *</Label>
                                <Input
                                  type="password"
                                  value={formData.confirmPassword || ""}
                                  onChange={(e) =>
                                    handleInputChange("confirmPassword", e.target.value)
                                  }
                                  placeholder="Repite la contraseña"
                                  required
                                  className={
                                    form.formState.errors.confirmPassword ? "border-red-500" : ""
                                  }
                                />
                                {form.formState.errors.confirmPassword && (
                                  <p className="text-xs text-red-500">
                                    {form.formState.errors.confirmPassword.message}
                                  </p>
                                )}
                              </div>
                            </div>
                          )}
                      </div>
                    )}

                    {/* Email readonly si selecciona usar el mismo */}
                    {useQuotationEmail === true && (
                      <div className="space-y-2 mt-4">
                        <Label>Email para autenticación *</Label>
                        <Input
                          type="email"
                          value={quotationData?.clientEmail || ""}
                          readOnly
                          className="bg-gray-100 cursor-not-allowed"
                        />
                        <p className="text-xs text-gray-500">
                          Se usará el email de la cotización para iniciar sesión
                        </p>
                      </div>
                    )}
                  </div>
                )}

                {/* Campos Comunes */}
                <div className="grid grid-cols-2 gap-4">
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
                    <Label>País *</Label>
                    <Select
                      value={formData.countryId || ""}
                      onValueChange={(value) => {
                        form.setValue("countryId" as any, value);
                        form.setValue("stateId" as any, undefined);
                        form.setValue("cityId" as any, undefined);
                      }}
                      disabled={loadingCountries}
                    >
                      <SelectTrigger>
                        <SelectValue
                          placeholder={loadingCountries ? "Cargando..." : "Seleccione un país"}
                        />
                      </SelectTrigger>
                      <SelectContent>
                        {countries.map((country) => (
                          <SelectItem key={country.id} value={country.id}>
                            {country.nameEs || country.name}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="space-y-2">
                    <Label>Departamento/Estado *</Label>
                    <Select
                      value={formData.stateId || ""}
                      onValueChange={(value) => {
                        form.setValue("stateId" as any, value);
                        form.setValue("cityId" as any, undefined);
                      }}
                      disabled={!formData.countryId || loadingStates}
                    >
                      <SelectTrigger>
                        <SelectValue
                          placeholder={
                            !formData.countryId
                              ? "Seleccione primero un país"
                              : loadingStates
                                ? "Cargando..."
                                : "Seleccione un departamento/estado"
                          }
                        />
                      </SelectTrigger>
                      <SelectContent>
                        {states.map((state) => (
                          <SelectItem key={state.id} value={state.id}>
                            {state.nameEs || state.name}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="space-y-2">
                    <Label>Ciudad *</Label>
                    <Select
                      value={formData.cityId || ""}
                      onValueChange={(value) => form.setValue("cityId" as any, value)}
                      disabled={!formData.stateId || loadingCities}
                    >
                      <SelectTrigger>
                        <SelectValue
                          placeholder={
                            !formData.stateId
                              ? "Seleccione primero un departamento/estado"
                              : loadingCities
                                ? "Cargando..."
                                : "Seleccione una ciudad"
                          }
                        />
                      </SelectTrigger>
                      <SelectContent>
                        {cities.map((city) => (
                          <SelectItem key={city.id} value={city.id}>
                            {city.nameEs || city.name}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="space-y-2 col-span-2">
                    <Label>Dirección *</Label>
                    <Input
                      value={formData.address}
                      onChange={(e) => handleInputChange("address", e.target.value)}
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
                            <SelectItem
                              key="tax-simple-tributario"
                              value={TaxRegime.SIMPLE_TRIBUTARIO}
                            >
                              Régimen Simple Tributario
                            </SelectItem>
                          </SelectContent>
                        </Select>
                      </div>
                      <div className="space-y-2">
                        <Label>Número RUT</Label>
                        <div className="flex items-center gap-2">
                          <Input
                            value={formData.rutNumber}
                            onChange={(e) => {
                              const value = e.target.value.replace(/[^\d]/g, ""); // Solo números
                              handleInputChange("rutNumber", value);
                            }}
                            placeholder="Se copia automáticamente de la cédula"
                            className="flex-1"
                          />
                          {rutDv && (
                            <div className="flex items-center gap-1 min-w-[80px]">
                              <span className="text-sm text-gray-500">DV:</span>
                              <Input
                                value={rutDv}
                                readOnly
                                disabled
                                className="w-12 bg-gray-100 cursor-not-allowed text-center font-semibold"
                              />
                            </div>
                          )}
                        </div>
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

                {/* Campos adicionales - CIIU y Obligaciones Tributarias */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label>Área de Desarrollo Empresarial</Label>
                    <Select
                      value={formData.businessDevelopmentAreaId || ""}
                      onValueChange={(value) => {
                        form.setValue("businessDevelopmentAreaId" as any, value);
                      }}
                      disabled={loadingCiiuSections}
                    >
                      <SelectTrigger className="min-h-[44px] h-auto py-2">
                        <SelectValue
                          placeholder={loadingCiiuSections ? "Cargando..." : "Seleccione un área"}
                        >
                          {formData.businessDevelopmentAreaId &&
                            (() => {
                              const selected = ciiuSections.find(
                                (s) => s.id === formData.businessDevelopmentAreaId
                              );
                              return selected ? (
                                <span className="block truncate text-left w-full pr-6 text-ellipsis overflow-hidden">
                                  {selected.nameEs || selected.name}
                                </span>
                              ) : null;
                            })()}
                        </SelectValue>
                      </SelectTrigger>
                      <SelectContent className="min-w-[calc(100vw-2rem)] sm:min-w-[400px] max-w-[500px] max-h-[400px]">
                        {ciiuSections.map((section) => (
                          <SelectItem
                            key={section.id}
                            value={section.id}
                            textValue={section.nameEs || section.name}
                            className="py-3"
                          >
                            <div className="flex flex-col gap-1">
                              <span className="font-semibold text-blue-600">
                                SECCIÓN {section.code}
                              </span>
                              <span className="text-sm text-gray-700 leading-tight">
                                {section.nameEs || section.name}
                              </span>
                            </div>
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="space-y-2">
                    <Label>Primer Código CIIU Principal</Label>
                    <Select
                      value={formData.ciiuCode1Id || ""}
                      onValueChange={(value) => {
                        form.setValue("ciiuCode1Id" as any, value);
                      }}
                      disabled={!formData.businessDevelopmentAreaId || loadingCiiuCodes}
                    >
                      <SelectTrigger className="min-h-[44px] h-auto py-2">
                        <SelectValue
                          placeholder={
                            !formData.businessDevelopmentAreaId
                              ? "Seleccione primero un área"
                              : loadingCiiuCodes
                                ? "Cargando..."
                                : "Seleccione un código CIIU"
                          }
                        >
                          {formData.ciiuCode1Id &&
                            (() => {
                              const selected = ciiuCodes.find((c) => c.id === formData.ciiuCode1Id);
                              return selected ? (
                                <span className="block truncate text-left w-full pr-6 text-ellipsis overflow-hidden">
                                  {selected.nameEs || selected.name}
                                </span>
                              ) : null;
                            })()}
                        </SelectValue>
                      </SelectTrigger>
                      <SelectContent className="min-w-[calc(100vw-2rem)] sm:min-w-[450px] max-w-[550px] max-h-[400px]">
                        {ciiuCodes.map((code) => (
                          <SelectItem
                            key={code.id}
                            value={code.id}
                            textValue={code.nameEs || code.name}
                            className="py-3"
                          >
                            <div className="flex flex-col gap-1">
                              <span className="font-semibold text-blue-600">{code.code}</span>
                              <span className="text-sm text-gray-700 leading-tight">
                                {code.nameEs || code.name}
                              </span>
                            </div>
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="space-y-2">
                    <Label>Segundo Código CIIU Principal</Label>
                    <Select
                      value={formData.ciiuCode2Id || "none"}
                      onValueChange={(value) => {
                        form.setValue("ciiuCode2Id" as any, value === "none" ? undefined : value);
                      }}
                      disabled={!formData.businessDevelopmentAreaId || loadingCiiuCodes}
                    >
                      <SelectTrigger className="min-h-[44px] h-auto py-2">
                        <SelectValue
                          placeholder={
                            !formData.businessDevelopmentAreaId
                              ? "Seleccione primero un área"
                              : loadingCiiuCodes
                                ? "Cargando..."
                                : "Seleccione un código CIIU (opcional)"
                          }
                        >
                          {formData.ciiuCode2Id &&
                            formData.ciiuCode2Id !== "none" &&
                            (() => {
                              const selected = ciiuCodes.find((c) => c.id === formData.ciiuCode2Id);
                              return selected ? (
                                <span className="block truncate text-left w-full pr-6 text-ellipsis overflow-hidden">
                                  {selected.nameEs || selected.name}
                                </span>
                              ) : null;
                            })()}
                        </SelectValue>
                      </SelectTrigger>
                      <SelectContent className="min-w-[calc(100vw-2rem)] sm:min-w-[450px] max-w-[550px] max-h-[400px]">
                        <SelectItem value="none" className="py-2">
                          <span className="text-gray-500 italic">Ninguno</span>
                        </SelectItem>
                        {ciiuCodes.map((code) => (
                          <SelectItem
                            key={code.id}
                            value={code.id}
                            textValue={code.nameEs || code.name}
                            className="py-3"
                          >
                            <div className="flex flex-col gap-1">
                              <span className="font-semibold text-blue-600">{code.code}</span>
                              <span className="text-sm text-gray-700 leading-tight">
                                {code.nameEs || code.name}
                              </span>
                            </div>
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="space-y-2 col-span-2">
                    <Label>Códigos de Obligaciones Tributarias</Label>
                    <Select
                      value=""
                      onValueChange={(value) => {
                        const currentIds = formData.obligationIds || [];
                        if (value && !currentIds.includes(value)) {
                          form.setValue("obligationIds" as any, [...currentIds, value]);
                        }
                      }}
                      disabled={loadingTaxObligations}
                    >
                      <SelectTrigger>
                        <SelectValue
                          placeholder={
                            loadingTaxObligations ? "Cargando..." : "Seleccione obligaciones"
                          }
                        />
                      </SelectTrigger>
                      <SelectContent>
                        {taxObligations
                          .filter((obligation) => !formData.obligationIds?.includes(obligation.id))
                          .map((obligation) => (
                            <SelectItem key={obligation.id} value={obligation.id}>
                              {obligation.code} - {obligation.nameEs || obligation.name}
                            </SelectItem>
                          ))}
                      </SelectContent>
                    </Select>
                    {/* Mostrar obligaciones seleccionadas */}
                    {formData.obligationIds && formData.obligationIds.length > 0 && (
                      <div className="mt-2 flex flex-wrap gap-2">
                        {formData.obligationIds.map((obligationId) => {
                          const obligation = taxObligations.find((o) => o.id === obligationId);
                          if (!obligation) return null;
                          return (
                            <div
                              key={obligationId}
                              className="flex items-center gap-2 bg-blue-100 text-blue-800 px-3 py-1 rounded-md text-sm"
                            >
                              <span>
                                {obligation.code} - {obligation.nameEs || obligation.name}
                              </span>
                              <button
                                type="button"
                                onClick={() => {
                                  const currentIds = formData.obligationIds || [];
                                  form.setValue(
                                    "obligationIds" as any,
                                    currentIds.filter((id) => id !== obligationId)
                                  );
                                }}
                                className="text-blue-600 hover:text-blue-800"
                              >
                                <X className="w-4 h-4" />
                              </button>
                            </div>
                          );
                        })}
                      </div>
                    )}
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
