import { NextAuthOptions } from "next-auth";
import GoogleProvider from "next-auth/providers/google";
import { prisma } from "@/lib/prisma";
import { UserRole, UserType } from "@prisma/client";
import { generateAuthToken } from "@/lib/jwt-utils";
import { createTokenPayload } from "@/lib/user-transformers";
import { linkTemporaryQuotationsToUser } from "@/lib/quotation-temporary";
import { logger } from "@/lib/logger";

/**
 * Configuración de NextAuth para Google OAuth
 */
export const authOptions: NextAuthOptions = {
  providers: [
    GoogleProvider({
      clientId: process.env.GOOGLE_CLIENT_ID!,
      clientSecret: process.env.GOOGLE_CLIENT_SECRET!,
    }),
  ],
  callbacks: {
    async signIn({ user, account, profile }) {
      try {
        if (account?.provider === "google" && account?.id_token) {
          const googleId = account.providerAccountId;
          const email = user.email;
          const name = user.name || email?.split("@")[0] || "Usuario";

          if (!email) {
            logger.warn({}, "Google OAuth: No email provided");
            return false;
          }

          // Buscar usuario existente por email o googleId
          let dbUser = await prisma.user.findFirst({
            where: {
              OR: [{ email }, { googleId }],
            },
            include: {
              profile: true,
            },
          });

          if (!dbUser) {
            // Crear nuevo usuario con Google OAuth
            logger.info({ email, googleId }, "Creating new user from Google OAuth");

            dbUser = await prisma.user.create({
              data: {
                email,
                name,
                googleId,
                password: null, // Sin contraseña, solo Google OAuth
                role: UserRole.USST, // Usuario Estándar por defecto
                userType: UserType.NATURAL, // Por defecto, se puede cambiar después
                profile: {
                  create: {
                    email,
                    phone: "", // Se completará después
                    address: "",
                    city: "",
                    department: "",
                    userType: UserType.NATURAL,
                  },
                },
                // Consentimientos legales (se asumen aceptados al usar Google OAuth)
                acceptedDataPolicy: true,
                acceptedTerms: true,
                acceptedMarketing: false,
                dataConsentDate: new Date(),
                termsConsentDate: new Date(),
              },
              include: {
                profile: true,
              },
            });

            // Vincular cotizaciones temporales si existen
            await linkTemporaryQuotationsToUser(dbUser.id, email, undefined);
          } else if (!dbUser.googleId) {
            // Usuario existe pero no tiene googleId, actualizar
            logger.info({ userId: dbUser.id, email }, "Linking Google account to existing user");
            dbUser = await prisma.user.update({
              where: { id: dbUser.id },
              data: { googleId },
              include: {
                profile: true,
              },
            });
          }

          return true;
        }

        return false;
      } catch (error) {
        logger.error(
          {
            error: error instanceof Error ? error.message : String(error),
            email: user.email,
          },
          "Error in Google OAuth signIn callback"
        );
        return false;
      }
    },
    async jwt({ token, user, account }) {
      if (account?.provider === "google" && user?.email) {
        try {
          // Buscar usuario en la base de datos
          const dbUser = await prisma.user.findUnique({
            where: { email: user.email },
            include: {
              profile: true,
            },
          });

          if (dbUser) {
            // Generar token JWT personalizado
            const tokenPayload = createTokenPayload(dbUser);
            const authToken = generateAuthToken(tokenPayload);

            token.accessToken = authToken;
            token.userId = dbUser.id;
            token.email = dbUser.email;
            token.role = dbUser.role;
          }
        } catch (error) {
          logger.error(
            {
              error: error instanceof Error ? error.message : String(error),
              email: user.email,
            },
            "Error generating JWT in Google OAuth callback"
          );
        }
      }

      return token;
    },
    async session({ session, token }) {
      if (token.userId) {
        session.user = {
          id: token.userId as string,
          email: token.email as string,
          role: token.role as string,
        };
        session.accessToken = token.accessToken as string;
      }
      return session;
    },
    async redirect({ url, baseUrl }) {
      // Redirigir al callback personalizado después del login con Google
      if (url.startsWith("/")) return `${baseUrl}${url}`;
      if (new URL(url).origin === baseUrl) return url;
      // Si viene de Google OAuth, redirigir al callback personalizado
      return `${baseUrl}/api/auth/google/callback`;
    },
  },
  pages: {
    signIn: "/auth/google",
    error: "/auth/error",
  },
  session: {
    strategy: "jwt",
  },
  secret: process.env.NEXTAUTH_SECRET,
};

