import { NextRequest, NextResponse } from "next/server";
import NextAuth from "next-auth";
import { authOptions } from "@/lib/auth-google";
import { setAuthCookie } from "@/lib/auth-cookies";
import { logger } from "@/lib/logger";

/**
 * Callback personalizado para Google OAuth
 * Establece la cookie de autenticación JWT después del login con Google
 */
export async function GET(request: NextRequest) {
  const requestId = request.headers.get("x-request-id") || "unknown";
  const requestLogger = logger.child({ requestId, action: "google-oauth-callback" });

  try {
    requestLogger.info({}, "Google OAuth callback started");

    // Obtener sesión de NextAuth v5
    const { auth } = NextAuth(authOptions);
    const session = await auth();

    if (!session || !(session as any).accessToken) {
      requestLogger.warn({}, "No session or access token found");
      return NextResponse.redirect(new URL("/auth/error?error=no_session", request.url));
    }

    // Crear respuesta de redirección
    const response = NextResponse.redirect(new URL("/", request.url));

    // Establecer cookie de autenticación HttpOnly
    setAuthCookie(response, (session as any).accessToken as string);

    requestLogger.info(
      {
        userId: session.user?.id,
        email: session.user?.email,
      },
      "Google OAuth callback completed successfully"
    );

    return response;
  } catch (error) {
    requestLogger.error(
      {
        error: error instanceof Error ? error.message : String(error),
      },
      "Google OAuth callback failed"
    );
    return NextResponse.redirect(new URL("/auth/error?error=callback_failed", request.url));
  }
}
