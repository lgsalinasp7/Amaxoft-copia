import { UserType } from "@prisma/client";
import { RegisterCredentials } from "@/types/auth";
import { NextResponse } from "next/server";

/**
 * Valida los datos de registro según el tipo de usuario
 * @param data - Datos de registro a validar
 * @returns Error de validación o null si es válido
 */
export function validateUserRegistrationData(
  data: RegisterCredentials
): { error: string; status: number } | null {
  if (data.userType === UserType.NATURAL) {
    // Validar campos requeridos para persona natural
    if (!data.fullName || !data.documentNumber) {
      return {
        error: "Para persona natural se requiere nombre completo y número de documento",
        status: 400,
      };
    }
  } else if (data.userType === UserType.JURIDICA) {
    // Validar campos requeridos para persona jurídica
    if (!data.companyName || !data.nit || !data.legalRepresentativeName) {
      return {
        error:
          "Para persona jurídica se requiere razón social, NIT y datos del representante legal",
        status: 400,
      };
    }
  }

  return null;
}

/**
 * Valida los datos de registro y retorna una respuesta de error si es necesario
 * @param data - Datos de registro a validar
 * @returns NextResponse con error o null si es válido
 */
export function validateUserRegistrationResponse(data: RegisterCredentials): NextResponse | null {
  const validation = validateUserRegistrationData(data);

  if (validation) {
    return NextResponse.json(
      {
        success: false,
        error: validation.error,
      },
      { status: validation.status }
    );
  }

  return null;
}
