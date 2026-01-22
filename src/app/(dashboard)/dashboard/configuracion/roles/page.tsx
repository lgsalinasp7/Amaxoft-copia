/**
 * P?gina de Gesti?n de Roles - DEPRECADA
 *
 * Esta p?gina ha sido movida a /dashboard/maestros/roles
 * Se mantiene para redirecci?n de usuarios que tengan enlaces antiguos.
 */

"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { Loader2 } from "lucide-react";

export default function RolesPageDeprecated() {
  const router = useRouter();

  useEffect(() => {
    router.replace("/dashboard/maestros/roles");
  }, [router]);

  return (
    <div className="flex h-[50vh] flex-col items-center justify-center">
      <Loader2 className="h-8 w-8 animate-spin text-gray-400 mb-4" />
      <p className="text-gray-500">Redirigiendo a la nueva ubicaci?n...</p>
    </div>
  );
}
