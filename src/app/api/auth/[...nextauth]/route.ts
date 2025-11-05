import NextAuth from "next-auth";
import { authOptions } from "@/lib/auth-config";

const handler = NextAuth(authOptions);

// Exportar como funciones para compatibilidad con Next.js 15
export const GET = handler as any;
export const POST = handler as any;
