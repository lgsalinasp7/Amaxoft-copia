"use client";

import React, { useEffect } from "react";
import { useRouter } from "next/navigation";
import { useAuthStore } from "@/stores/auth-store";
import { UserRole } from "@/types/auth-extended";
import { Loader2 } from "lucide-react";

const ALLOWED_ROLES: UserRole[] = ["ADM1", "ADM2", "CEO1", "CEO2", "CEO3", "CEOM"];

interface ProtectedSettingsPageProps {
  children: React.ReactNode;
}

export function ProtectedSettingsPage({ children }: ProtectedSettingsPageProps) {
  const router = useRouter();
  const { user, isLoading } = useAuthStore();

  useEffect(() => {
    if (!isLoading && user) {
      const userRole = user.role as UserRole;
      if (!ALLOWED_ROLES.includes(userRole)) {
        router.push("/dashboard");
      }
    } else if (!isLoading && !user) {
      router.push("/");
    }
  }, [user, isLoading, router]);

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <Loader2 className="w-8 h-8 animate-spin text-[#166099]" />
      </div>
    );
  }

  if (!user) {
    return null;
  }

  const userRole = user.role as UserRole;
  if (!ALLOWED_ROLES.includes(userRole)) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-center">
          <h1 className="text-2xl font-bold text-gray-900 mb-2">Acceso Denegado</h1>
          <p className="text-gray-600">No tienes permisos para acceder a esta sección.</p>
        </div>
      </div>
    );
  }

  return <>{children}</>;
}

