import CredentialsProvider from "next-auth/providers/credentials";
import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";

const prisma = new PrismaClient();

export const authOptions: any = {
  providers: [
    CredentialsProvider({
      name: "credentials",
      credentials: {
        email: { label: "Email", type: "email" },
        password: { label: "Password", type: "password" },
      },
      async authorize(credentials: any) {
        if (!credentials?.email || !credentials?.password) {
          return null;
        }

        try {
          const user = await prisma.user.findUnique({
            where: { email: credentials.email },
            include: {
              profile: true,
              advisor: true,
            },
          });

          if (!user || !user.isActive) {
            return null;
          }

          // En un entorno real, aquí verificarías la contraseña hasheada
          // Por ahora, para desarrollo, usamos una contraseña simple
          const isValidPassword = credentials.password === "password123";

          if (!isValidPassword) {
            return null;
          }

          return {
            id: user.id,
            email: user.email,
            name: user.name || "",
            role: user.role,
            customId: user.customId,
            currentMembershipId: user.currentMembershipId,
            companyName: user.companyName,
            profilePhoto: user.profilePhoto,
          };
        } catch (error) {
          console.error("Error en authorize:", error);
          return null;
        }
      },
    }),
  ],
  pages: {
    signIn: "/login",
    // signUp: No se usa ruta directa, el registro es a través del flujo de membresías
  },
  callbacks: {
    async jwt({ token, user }: any) {
      if (user) {
        token.role = user.role;
        token.customId = user.customId;
        token.currentMembershipId = user.currentMembershipId;
        token.companyName = user.companyName;
        token.profilePhoto = user.profilePhoto;
      }
      return token;
    },
    async session({ session, token }: any) {
      if (token) {
        session.user.id = token.sub;
        session.user.role = token.role;
        session.user.customId = token.customId;
        session.user.currentMembershipId = token.currentMembershipId;
        session.user.companyName = token.companyName;
        session.user.profilePhoto = token.profilePhoto;
      }
      return session;
    },
  },
  session: {
    strategy: "jwt",
  },
  secret: process.env.NEXTAUTH_SECRET,
};
