"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { X, Mail, Building2, ChevronRight } from "lucide-react";

interface PendingInvitation {
  id: string;
  token: string;
  tenantName: string;
  tenantSlug: string;
  rolTenant: string;
  invitedBy: string;
  expiresAt: string;
}

interface PendingInvitationsNoticeProps {
  onDismiss?: () => void;
}

export function PendingInvitationsNotice({ onDismiss }: PendingInvitationsNoticeProps) {
  const router = useRouter();
  const [invitations, setInvitations] = useState<PendingInvitation[]>([]);
  const [loading, setLoading] = useState(true);
  const [dismissed, setDismissed] = useState(false);

  useEffect(() => {
    fetchInvitations();
  }, []);

  const fetchInvitations = async () => {
    try {
      const response = await fetch("/api/tenant-auth/invitations");
      const data = await response.json();

      if (data.success && data.data.length > 0) {
        setInvitations(data.data);
      }
    } catch (err) {
      // Silent fail
    } finally {
      setLoading(false);
    }
  };

  const handleDismiss = () => {
    setDismissed(true);
    onDismiss?.();
  };

  const handleViewInvitations = () => {
    router.push("/select-tenant");
  };

  if (loading || dismissed || invitations.length === 0) {
    return null;
  }

  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0, y: -20, scale: 0.95 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        exit={{ opacity: 0, y: -20, scale: 0.95 }}
        className="fixed top-20 right-4 z-50 w-full max-w-sm"
      >
        <Card className="border-blue-200 bg-gradient-to-br from-blue-50 to-white shadow-lg">
          <CardContent className="p-4">
            <div className="flex items-start justify-between mb-3">
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 rounded-full bg-blue-100 flex items-center justify-center">
                  <Mail className="h-4 w-4 text-blue-600" />
                </div>
                <div>
                  <p className="font-medium text-gray-900">Invitaciones pendientes</p>
                  <p className="text-xs text-gray-500">
                    {invitations.length} {invitations.length === 1 ? "invitación" : "invitaciones"}
                  </p>
                </div>
              </div>
              <Button variant="ghost" size="icon" className="h-6 w-6" onClick={handleDismiss}>
                <X className="h-4 w-4" />
              </Button>
            </div>

            <div className="space-y-2 mb-3">
              {invitations.slice(0, 2).map((invitation) => (
                <div
                  key={invitation.id}
                  className="flex items-center gap-2 p-2 bg-white rounded-lg border"
                >
                  <Building2 className="h-4 w-4 text-gray-400" />
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium text-gray-900 truncate">
                      {invitation.tenantName}
                    </p>
                    <p className="text-xs text-gray-500">como {invitation.rolTenant}</p>
                  </div>
                </div>
              ))}
              {invitations.length > 2 && (
                <p className="text-xs text-center text-gray-500">
                  +{invitations.length - 2} más
                </p>
              )}
            </div>

            <Button
              onClick={handleViewInvitations}
              className="w-full bg-blue-600 hover:bg-blue-700"
              size="sm"
            >
              Ver invitaciones
              <ChevronRight className="h-4 w-4 ml-1" />
            </Button>
          </CardContent>
        </Card>
      </motion.div>
    </AnimatePresence>
  );
}
