/**
 * Página de Roles por App Type - DEPRECADA
 *
 * Esta página ha sido movida a /dashboard/maestros/roles/[appTypeId]
 * Se mantiene para redirección de usuarios que tengan enlaces antiguos.
 */

"use client";

import { useEffect } from "react";
import { useParams, useRouter } from "next/navigation";
import { Loader2 } from "lucide-react";

export default function AppTypeRolesPageDeprecated() {
  const router = useRouter();
  const params = useParams();
  const appTypeId = params?.appTypeId as string;

  useEffect(() => {
    if (appTypeId) {
      router.replace(`/dashboard/maestros/roles/${appTypeId}`);
    } else {
      router.replace("/dashboard/maestros/roles");
    }
  }, [router, appTypeId]);

  return (
    <div className="flex h-[50vh] flex-col items-center justify-center">
      <Loader2 className="h-8 w-8 animate-spin text-gray-400 mb-4" />
      <p className="text-gray-500">Redirigiendo a la nueva ubicación...</p>
    </div>
  );
}
