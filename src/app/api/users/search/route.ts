/**
 * API de Búsqueda de Usuarios
 *
 * GET /api/users/search?q=query
 *
 * Busca usuarios por nombre, email, código o nombre de empresa.
 * Devuelve resultados simplificados para selección en formularios.
 */

import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { handleApiError } from "@/lib/error-handler";
import { withAuth } from "@/lib/middleware-modules/auth";
import { withRateLimit, RateLimitMiddleware } from "@/lib/middleware-modules/rate-limit";
import { userService } from "@/modules/users";
import type { UserWithRelations } from "@/modules/users";

// Schema de validación para query parameters
const searchQuerySchema = z.object({
  q: z.string().min(1, "El término de búsqueda es requerido"),
});

// Tipo de respuesta simplificada para el frontend
interface UserSearchResult {
  id: string;
  customId: string;
  name: string | null;
  email: string;
  companyName: string | null;
}

/**
 * Transforma UserWithRelations a UserSearchResult
 */
function transformToSearchResult(user: UserWithRelations): UserSearchResult {
  return {
    id: user.id,
    customId: user.customId,
    name: user.name || null,
    email: user.email,
    companyName: user.companyName || null,
  };
}

/**
 * GET /api/users/search - Buscar usuarios
 */
export async function GET(request: NextRequest) {
  try {
    // Rate limiting
    const rateLimitResult = await withRateLimit(request, RateLimitMiddleware.CONFIGS.GENERAL);
    if (!rateLimitResult.success) {
      return rateLimitResult.response!;
    }

    // Autenticación y autorización
    const authResult = await withAuth(request, {
      requiredRoles: ["ADM1", "ADM2", "CEO1", "CEO2", "CEO3", "CEOM"],
    });
    if (!authResult.success) {
      return authResult.response!;
    }

    // Validar query parameters
    const { searchParams } = new URL(request.url);
    const queryParam = searchParams.get("q");

    if (!queryParam || queryParam.trim().length < 1) {
      return NextResponse.json(
        {
          success: false,
          error: "El término de búsqueda es requerido",
        },
        { status: 400 }
      );
    }

    // Validar con Zod
    const validationResult = searchQuerySchema.safeParse({ q: queryParam });
    if (!validationResult.success) {
      return NextResponse.json(
        {
          success: false,
          error: "Parámetros inválidos",
          details: validationResult.error.issues,
        },
        { status: 400 }
      );
    }

    const { q } = validationResult.data;

    // Buscar usuarios (máximo 10 resultados)
    const users = await userService.searchUsers(q.trim(), 10);

    // Transformar a formato esperado por el frontend
    const searchResults: UserSearchResult[] = users.map(transformToSearchResult);

    return NextResponse.json({
      success: true,
      data: searchResults,
    });
  } catch (error) {
    return handleApiError(error);
  }
}
