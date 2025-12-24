import { useState, useEffect } from "react";
import { UseFormReturn } from "react-hook-form";
import { UserType } from "@prisma/client";
import { calculateNitDv, calculateRutDv } from "@/lib/nit-validator";

export function useVerificationDigit(form: UseFormReturn<any>, userType: UserType) {
  const [nitDv, setNitDv] = useState<string>("");
  const [rutDv, setRutDv] = useState<string>("");

  // Calcular dígito verificador del NIT cuando cambia
  const nitValue = form.watch("nit");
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
  const documentNumberValue = form.watch("documentNumber");
  const rutNumberValue = form.watch("rutNumber");
  useEffect(() => {
    if (userType === UserType.NATURAL && documentNumberValue) {
      const cleanDocumentNumber = documentNumberValue.replace(/[-\s]/g, "");
      const cleanRutNumber = rutNumberValue?.replace(/[-\s]/g, "") || "";

      // Solo copiar si el RUT está vacío o si el usuario no lo ha modificado manualmente
      if (cleanDocumentNumber && (!cleanRutNumber || cleanRutNumber === cleanDocumentNumber)) {
        // Solo actualizar si realmente cambió para evitar bucles
        if (cleanRutNumber !== cleanDocumentNumber) {
          form.setValue("rutNumber", cleanDocumentNumber);
        }
      }
    } else if (userType === UserType.NATURAL && !documentNumberValue) {
      // Limpiar RUT si se borra el documento
      form.setValue("rutNumber", "");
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

  return { nitDv, rutDv };
}
