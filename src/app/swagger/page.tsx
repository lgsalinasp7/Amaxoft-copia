"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { useAuthStore } from "@/stores/auth-store";
import dynamic from "next/dynamic";
import "swagger-ui-react/swagger-ui.css";

const SwaggerUI = dynamic(() => import("swagger-ui-react"), { ssr: false });

export default function SwaggerUIPage() {
  const { user, isAuthenticated } = useAuthStore();
  const router = useRouter();

  useEffect(() => {
    // Solo permitir a administradores
    const adminRoles = ["ADM1", "ADM2", "CEO1", "CEO2", "CEO3", "CEOM"];
    const isAdmin = user && adminRoles.includes(user.role || "");

    if (!isAuthenticated || !isAdmin) {
      router.push("/");
    }
  }, [isAuthenticated, user, router]);

  if (!isAuthenticated) return null;
  return (
    <div style={{ minHeight: "100vh", background: "#fff" }}>
      <div
        style={{
          background: "#1e40af",
          color: "#fff",
          padding: "16px 24px",
        }}
      >
        <h1 style={{ fontSize: "1.5rem", fontWeight: "bold", margin: 0 }}>
          AMAXOFT API Documentation
        </h1>
        <p style={{ opacity: 0.9, margin: "8px 0 0 0", fontSize: "0.875rem" }}>
          Documentacion interactiva - Usa el boton &quot;Authorize&quot; para autenticarte con JWT
        </p>
        <div
          style={{
            marginTop: "12px",
            display: "flex",
            gap: "24px",
            fontSize: "0.75rem",
            opacity: 0.8,
            flexWrap: "wrap",
          }}
        >
          <span>
            <strong>Usuarios:</strong> USST, USPR, USPL
          </span>
          <span>
            <strong>Asesores:</strong> ASIN, ASEX
          </span>
          <span>
            <strong>Admin:</strong> ADM1, ADM2
          </span>
          <span>
            <strong>Directivos:</strong> CEO1, CEO2, CEO3, CEOM
          </span>
        </div>
      </div>
      <SwaggerUI
        url="/api/swagger.json"
        docExpansion="list"
        deepLinking={true}
        filter={true}
        supportedSubmitMethods={["get", "post", "put", "delete", "patch"]}
        persistAuthorization={true}
        tryItOutEnabled={true}
        defaultModelsExpandDepth={1}
      />
    </div>
  );
}
