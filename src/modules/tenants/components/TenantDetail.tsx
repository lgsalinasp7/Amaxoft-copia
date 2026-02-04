/**
 * Componente de detalle de tenant
 */

"use client";

import React, { useState } from "react";
import {
  Copy,
  Check,
  Mail,
  RefreshCw,
  ExternalLink,
  Eye,
  EyeOff,
  Key,
  Globe,
  User,
  Lock,
  Send,
  Loader2,
} from "lucide-react";
import { toast } from "sonner";
import type { Tenant, TenantMetrics } from "../types";

interface TenantDetailProps {
  tenant: Tenant;
  metrics?: TenantMetrics;
  onProvision?: () => void;
  onSuspend?: () => void;
  onReactivate?: () => void;
  onDelete?: () => void;
  onImpersonate?: () => void;
  onSendCredentials?: () => Promise<void>;
  onResetPassword?: () => Promise<string>;
  canDelete?: boolean; // Si el usuario tiene permisos para eliminar
}

const statusLabels: Record<string, string> = {
  PENDING: "Pendiente",
  ACTIVE: "Activo",
  SUSPENDED: "Suspendido",
  CANCELLED: "Cancelado",
};

const planLabels: Record<string, string> = {
  BASIC: "Básico",
  PRO: "Profesional",
  ENTERPRISE: "Empresarial",
};

export function TenantDetail({
  tenant,
  metrics,
  onProvision,
  onSuspend,
  onReactivate,
  onDelete,
  onImpersonate,
  onSendCredentials,
  onResetPassword,
  canDelete = false,
}: TenantDetailProps) {
  const [copiedField, setCopiedField] = useState<string | null>(null);
  const [showPassword, setShowPassword] = useState(false);
  const [isResettingPassword, setIsResettingPassword] = useState(false);
  const [isSendingCredentials, setIsSendingCredentials] = useState(false);
  const [temporaryPassword, setTemporaryPassword] = useState<string | null>(null);

  // Obtener la URL base del tenant
  const tenantUrl =
    typeof window !== "undefined"
      ? `${window.location.origin}/tenant/${tenant.slug}`
      : `/tenant/${tenant.slug}`;

  // Copiar al portapapeles
  const copyToClipboard = async (text: string, field: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedField(field);
      toast.success("Copiado al portapapeles");
      setTimeout(() => setCopiedField(null), 2000);
    } catch {
      toast.error("Error al copiar");
    }
  };

  // Resetear password
  const handleResetPassword = async () => {
    if (!onResetPassword) return;

    setIsResettingPassword(true);
    try {
      const newPassword = await onResetPassword();
      setTemporaryPassword(newPassword);
      setShowPassword(true);
      toast.success("Password reseteado exitosamente", {
        description: "El nuevo password temporal ha sido generado",
      });
    } catch (error) {
      toast.error("Error al resetear password", {
        description: error instanceof Error ? error.message : "Error desconocido",
      });
    } finally {
      setIsResettingPassword(false);
    }
  };

  // Enviar credenciales por email
  const handleSendCredentials = async () => {
    if (!onSendCredentials) return;

    setIsSendingCredentials(true);
    try {
      await onSendCredentials();
      toast.success("Credenciales enviadas", {
        description: `Se han enviado las credenciales a ${tenant.email}`,
      });
    } catch (error) {
      toast.error("Error al enviar credenciales", {
        description: error instanceof Error ? error.message : "Error desconocido",
      });
    } finally {
      setIsSendingCredentials(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-start justify-between">
        <div className="flex items-center gap-4">
          {tenant.logoUrl ? (
            <img
              src={tenant.logoUrl}
              alt={tenant.name}
              className="h-16 w-16 rounded-full object-cover"
            />
          ) : (
            <div className="flex h-16 w-16 items-center justify-center rounded-full bg-blue-100 text-2xl font-bold text-blue-600 dark:bg-blue-900 dark:text-blue-300">
              {tenant.name.charAt(0).toUpperCase()}
            </div>
          )}
          <div>
            <h1 className="text-2xl font-bold text-gray-900 dark:text-white">{tenant.name}</h1>
            <p className="text-gray-500 dark:text-gray-400">{tenant.slug}.amaxoft.com</p>
          </div>
        </div>

        {/* Actions */}
        <div className="flex gap-2">
          {tenant.status === "PENDING" && onProvision && (
            <button
              onClick={onProvision}
              className="rounded bg-blue-600 px-4 py-2 text-white hover:bg-blue-700"
            >
              Aprovisionar
            </button>
          )}
          {tenant.status === "ACTIVE" && (
            <>
              {onImpersonate && (
                <button
                  onClick={onImpersonate}
                  className="rounded border border-gray-300 px-4 py-2 text-gray-700 hover:bg-gray-50 dark:border-gray-600 dark:text-gray-300 dark:hover:bg-gray-700"
                >
                  Acceder como Admin
                </button>
              )}
              {onSuspend && (
                <button
                  onClick={onSuspend}
                  className="rounded border border-red-300 px-4 py-2 text-red-600 hover:bg-red-50 dark:border-red-700 dark:text-red-400"
                >
                  Suspender
                </button>
              )}
            </>
          )}
          {tenant.status === "SUSPENDED" && (
            <>
              {onReactivate && (
                <button
                  onClick={onReactivate}
                  className="rounded bg-green-600 px-4 py-2 text-white hover:bg-green-700"
                >
                  Reactivar
                </button>
              )}
              {canDelete && onDelete && (
                <button
                  onClick={onDelete}
                  className="rounded bg-red-600 px-4 py-2 text-white hover:bg-red-700"
                >
                  Eliminar Permanentemente
                </button>
              )}
            </>
          )}
        </div>
      </div>

      {/* Info Cards */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <div className="rounded-lg border bg-white p-4 dark:border-gray-700 dark:bg-gray-800">
          <p className="text-sm text-gray-500 dark:text-gray-400">Estado</p>
          <p className="text-lg font-semibold text-gray-900 dark:text-white">
            {statusLabels[tenant.status]}
          </p>
        </div>
        <div className="rounded-lg border bg-white p-4 dark:border-gray-700 dark:bg-gray-800">
          <p className="text-sm text-gray-500 dark:text-gray-400">Plan</p>
          <p className="text-lg font-semibold text-gray-900 dark:text-white">
            {planLabels[tenant.plan]}
          </p>
        </div>
        <div className="rounded-lg border bg-white p-4 dark:border-gray-700 dark:bg-gray-800">
          <p className="text-sm text-gray-500 dark:text-gray-400">Usuarios</p>
          <p className="text-lg font-semibold text-gray-900 dark:text-white">
            {metrics?.totalUsers || 0} / {tenant.maxUsers}
          </p>
        </div>
        <div className="rounded-lg border bg-white p-4 dark:border-gray-700 dark:bg-gray-800">
          <p className="text-sm text-gray-500 dark:text-gray-400">Órdenes de Trabajo</p>
          <p className="text-lg font-semibold text-gray-900 dark:text-white">
            {metrics?.totalOrdenes || 0}
          </p>
        </div>
      </div>

      {/* Detailed Info */}
      <div className="grid gap-6 md:grid-cols-2">
        {/* Información General */}
        <div className="rounded-lg border bg-white p-6 dark:border-gray-700 dark:bg-gray-800">
          <h2 className="mb-4 text-lg font-semibold text-gray-900 dark:text-white">
            Información General
          </h2>
          <dl className="space-y-3">
            <div>
              <dt className="text-sm text-gray-500 dark:text-gray-400">Email</dt>
              <dd className="text-gray-900 dark:text-white">{tenant.email}</dd>
            </div>
            {tenant.phone && (
              <div>
                <dt className="text-sm text-gray-500 dark:text-gray-400">Teléfono</dt>
                <dd className="text-gray-900 dark:text-white">{tenant.phone}</dd>
              </div>
            )}
            {tenant.nit && (
              <div>
                <dt className="text-sm text-gray-500 dark:text-gray-400">NIT</dt>
                <dd className="text-gray-900 dark:text-white">{tenant.nit}</dd>
              </div>
            )}
            {tenant.address && (
              <div>
                <dt className="text-sm text-gray-500 dark:text-gray-400">Dirección</dt>
                <dd className="text-gray-900 dark:text-white">{tenant.address}</dd>
              </div>
            )}
            {tenant.city && (
              <div>
                <dt className="text-sm text-gray-500 dark:text-gray-400">Ciudad</dt>
                <dd className="text-gray-900 dark:text-white">{tenant.city}</dd>
              </div>
            )}
          </dl>
        </div>

        {/* Información Técnica */}
        <div className="rounded-lg border bg-white p-6 dark:border-gray-700 dark:bg-gray-800">
          <h2 className="mb-4 text-lg font-semibold text-gray-900 dark:text-white">
            Información Técnica
          </h2>
          <dl className="space-y-3">
            <div>
              <dt className="text-sm text-gray-500 dark:text-gray-400">Branch Name</dt>
              <dd className="font-mono text-sm text-gray-900 dark:text-white">
                {tenant.branchName}
              </dd>
            </div>
            {tenant.branchId && (
              <div>
                <dt className="text-sm text-gray-500 dark:text-gray-400">Branch ID</dt>
                <dd className="font-mono text-sm text-gray-900 dark:text-white">
                  {tenant.branchId}
                </dd>
              </div>
            )}
            <div>
              <dt className="text-sm text-gray-500 dark:text-gray-400">Creado</dt>
              <dd className="text-gray-900 dark:text-white">
                {new Date(tenant.createdAt).toLocaleDateString("es-CO", {
                  year: "numeric",
                  month: "long",
                  day: "numeric",
                })}
              </dd>
            </div>
            {tenant.activatedAt && (
              <div>
                <dt className="text-sm text-gray-500 dark:text-gray-400">Activado</dt>
                <dd className="text-gray-900 dark:text-white">
                  {new Date(tenant.activatedAt).toLocaleDateString("es-CO", {
                    year: "numeric",
                    month: "long",
                    day: "numeric",
                  })}
                </dd>
              </div>
            )}
            {tenant.expiresAt && (
              <div>
                <dt className="text-sm text-gray-500 dark:text-gray-400">Vence</dt>
                <dd className="text-gray-900 dark:text-white">
                  {new Date(tenant.expiresAt).toLocaleDateString("es-CO", {
                    year: "numeric",
                    month: "long",
                    day: "numeric",
                  })}
                </dd>
              </div>
            )}
            {tenant.lastAccessAt && (
              <div>
                <dt className="text-sm text-gray-500 dark:text-gray-400">Ultimo Acceso</dt>
                <dd className="text-gray-900 dark:text-white">
                  {new Date(tenant.lastAccessAt).toLocaleDateString("es-CO", {
                    year: "numeric",
                    month: "long",
                    day: "numeric",
                    hour: "2-digit",
                    minute: "2-digit",
                  })}
                </dd>
              </div>
            )}
          </dl>
        </div>
      </div>

      {/* Credenciales de Acceso - Solo visible para tenants activos o pendientes */}
      {(tenant.status === "ACTIVE" || tenant.status === "PENDING") && (
        <div className="rounded-lg border-2 border-blue-200 bg-gradient-to-br from-blue-50 to-indigo-50 p-6 dark:border-blue-700 dark:bg-gradient-to-br dark:from-blue-900/20 dark:to-indigo-900/20">
          <div className="mb-4 flex items-center justify-between">
            <h2 className="flex items-center gap-2 text-lg font-semibold text-blue-800 dark:text-blue-300">
              <Key className="h-5 w-5" />
              Credenciales de Acceso
            </h2>
            {tenant.status === "PENDING" && (
              <span className="rounded-full bg-amber-100 px-3 py-1 text-xs font-medium text-amber-800 dark:bg-amber-900/30 dark:text-amber-300">
                El tenant debe ser aprovisionado primero
              </span>
            )}
          </div>

          <div className="space-y-4">
            {/* URL de Acceso */}
            <div className="rounded-lg border border-blue-200 bg-white p-4 dark:border-blue-700 dark:bg-gray-800">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-blue-100 dark:bg-blue-900/50">
                    <Globe className="h-5 w-5 text-blue-600 dark:text-blue-400" />
                  </div>
                  <div>
                    <p className="text-sm font-medium text-gray-500 dark:text-gray-400">
                      URL de Acceso
                    </p>
                    <p className="font-mono text-sm text-gray-900 dark:text-white">{tenantUrl}</p>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <button
                    onClick={() => copyToClipboard(tenantUrl, "url")}
                    className="rounded-lg border border-gray-200 p-2 hover:bg-gray-50 dark:border-gray-600 dark:hover:bg-gray-700"
                    title="Copiar URL"
                  >
                    {copiedField === "url" ? (
                      <Check className="h-4 w-4 text-green-600" />
                    ) : (
                      <Copy className="h-4 w-4 text-gray-500" />
                    )}
                  </button>
                  {tenant.status === "ACTIVE" && (
                    <a
                      href={tenantUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="rounded-lg border border-blue-200 bg-blue-50 p-2 text-blue-600 hover:bg-blue-100 dark:border-blue-700 dark:bg-blue-900/30 dark:hover:bg-blue-900/50"
                      title="Abrir en nueva ventana"
                    >
                      <ExternalLink className="h-4 w-4" />
                    </a>
                  )}
                </div>
              </div>
            </div>

            {/* Usuario Principal */}
            <div className="rounded-lg border border-blue-200 bg-white p-4 dark:border-blue-700 dark:bg-gray-800">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-purple-100 dark:bg-purple-900/50">
                    <User className="h-5 w-5 text-purple-600 dark:text-purple-400" />
                  </div>
                  <div>
                    <p className="text-sm font-medium text-gray-500 dark:text-gray-400">
                      Usuario Principal
                    </p>
                    <p className="font-mono text-sm text-gray-900 dark:text-white">
                      {tenant.email}
                    </p>
                  </div>
                </div>
                <button
                  onClick={() => copyToClipboard(tenant.email, "email")}
                  className="rounded-lg border border-gray-200 p-2 hover:bg-gray-50 dark:border-gray-600 dark:hover:bg-gray-700"
                  title="Copiar email"
                >
                  {copiedField === "email" ? (
                    <Check className="h-4 w-4 text-green-600" />
                  ) : (
                    <Copy className="h-4 w-4 text-gray-500" />
                  )}
                </button>
              </div>
            </div>

            {/* Password Temporal */}
            <div className="rounded-lg border border-blue-200 bg-white p-4 dark:border-blue-700 dark:bg-gray-800">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-amber-100 dark:bg-amber-900/50">
                    <Lock className="h-5 w-5 text-amber-600 dark:text-amber-400" />
                  </div>
                  <div>
                    <p className="text-sm font-medium text-gray-500 dark:text-gray-400">
                      Password Temporal
                    </p>
                    {temporaryPassword ? (
                      <div className="flex items-center gap-2">
                        <p className="font-mono text-sm text-gray-900 dark:text-white">
                          {showPassword ? temporaryPassword : "••••••••••••"}
                        </p>
                        <button
                          onClick={() => setShowPassword(!showPassword)}
                          className="text-gray-500 hover:text-gray-700 dark:hover:text-gray-300"
                        >
                          {showPassword ? (
                            <EyeOff className="h-4 w-4" />
                          ) : (
                            <Eye className="h-4 w-4" />
                          )}
                        </button>
                      </div>
                    ) : (
                      <p className="text-sm text-gray-500 dark:text-gray-400">
                        Genera un password temporal para el cliente
                      </p>
                    )}
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  {temporaryPassword && (
                    <button
                      onClick={() => copyToClipboard(temporaryPassword, "password")}
                      className="rounded-lg border border-gray-200 p-2 hover:bg-gray-50 dark:border-gray-600 dark:hover:bg-gray-700"
                      title="Copiar password"
                    >
                      {copiedField === "password" ? (
                        <Check className="h-4 w-4 text-green-600" />
                      ) : (
                        <Copy className="h-4 w-4 text-gray-500" />
                      )}
                    </button>
                  )}
                  {onResetPassword && (
                    <button
                      onClick={handleResetPassword}
                      disabled={isResettingPassword}
                      className="flex items-center gap-2 rounded-lg border border-amber-200 bg-amber-50 px-3 py-2 text-sm font-medium text-amber-700 hover:bg-amber-100 disabled:opacity-50 dark:border-amber-700 dark:bg-amber-900/30 dark:text-amber-300 dark:hover:bg-amber-900/50"
                    >
                      {isResettingPassword ? (
                        <Loader2 className="h-4 w-4 animate-spin" />
                      ) : (
                        <RefreshCw className="h-4 w-4" />
                      )}
                      {temporaryPassword ? "Regenerar" : "Generar Password"}
                    </button>
                  )}
                </div>
              </div>
            </div>

            {/* Acciones */}
            <div className="mt-6 flex flex-wrap gap-3 border-t border-blue-200 pt-4 dark:border-blue-700">
              {onSendCredentials && (
                <button
                  onClick={handleSendCredentials}
                  disabled={isSendingCredentials || !temporaryPassword}
                  className="flex items-center gap-2 rounded-lg bg-gradient-to-r from-blue-600 to-indigo-600 px-4 py-2 text-sm font-medium text-white shadow-md hover:from-blue-700 hover:to-indigo-700 disabled:opacity-50 disabled:cursor-not-allowed"
                  title={
                    !temporaryPassword
                      ? "Genera un password primero"
                      : "Enviar credenciales por email"
                  }
                >
                  {isSendingCredentials ? (
                    <Loader2 className="h-4 w-4 animate-spin" />
                  ) : (
                    <Send className="h-4 w-4" />
                  )}
                  Enviar Credenciales por Email
                </button>
              )}
              <button
                onClick={() => {
                  const message = `
Hola,

Te enviamos los datos de acceso a tu plataforma empresarial:

URL de Acceso: ${tenantUrl}
Usuario: ${tenant.email}
${temporaryPassword ? `Password Temporal: ${temporaryPassword}` : ""}

Por favor, cambia tu password al primer inicio de sesion.

Saludos,
Equipo Amaxoft
                  `.trim();
                  copyToClipboard(message, "all");
                }}
                className="flex items-center gap-2 rounded-lg border border-gray-200 bg-white px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50 dark:border-gray-600 dark:bg-gray-800 dark:text-gray-300 dark:hover:bg-gray-700"
              >
                <Mail className="h-4 w-4" />
                Copiar Todo para Email Manual
              </button>
            </div>

            {/* Nota informativa */}
            <div className="mt-4 rounded-lg bg-blue-100/50 p-3 dark:bg-blue-900/20">
              <p className="text-xs text-blue-700 dark:text-blue-300">
                <strong>Nota:</strong> El password temporal debe ser cambiado por el cliente en su
                primer acceso.
                {tenant.status === "PENDING" &&
                  " El tenant debe ser aprovisionado antes de que el cliente pueda acceder."}
              </p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default TenantDetail;
