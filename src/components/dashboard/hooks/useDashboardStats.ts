"use client";

import { useMemo } from "react";
import { UserRole } from "@/types/auth-extended";

// Tipos basados en la estructura de las APIs existentes
export interface DashboardStats {
  // Cliente
  activeQuotations?: number;
  pendingPaymentQuotations?: number;
  pendingPayments?: {
    amount: string;
    daysUntilDue?: number;
  };
  activeProjects?: number;
  projectsProgress?: number;
  currentMembership?: {
    name: string;
    plan: string;
    renewalDays?: number;
  };

  // Asesor
  assignedClients?: number;
  newClientsThisMonth?: number;
  pendingApprovalQuotations?: number;
  timerRemaining?: string;
  monthlyCollections?: {
    amount: string;
    percentage?: number;
    trend?: string;
  };
  commissionsGenerated?: {
    amount: string;
    pending?: string;
    trend?: string;
  };
  availableQuotations?: {
    total: number;
    urgent: number;
    moderate: number;
    recent: number;
    averageTime?: string;
  };

  // Administrador
  activeUsers?: number;
  newUsersThisMonth?: number;
  pendingApprovalUsers?: number;
  pendingApprovalLast24h?: number;
  unassignedQuotations?: number;
  oldestUnassignedHours?: number;
  expiredQuotations?: number;
  adminMonthlyCollections?: {
    amount: string;
    trend?: string;
    vsLastMonth?: string;
  };
  pendingAccountsReceivable?: {
    total: string;
    overdue: string;
  };
  adminActiveProjects?: number;
  completedProjects?: number;
  pendingDocuments?: number;
  pendingDocumentsLast48h?: number;

  // CEO
  totalMonthlyRevenue?: {
    amount: string;
    trend?: string;
    vsLastMonth?: string;
  };
  growthMoM?: {
    percentage: string;
    projection?: string;
  };
  totalActiveUsers?: number;
  retentionRate?: string;
  conversionRate?: {
    percentage: string;
    trend?: string;
    quarterlyGoal?: string;
  };
  pendingAuthorizations?: {
    total: number;
    membershipChanges?: number;
    discountCodes?: number;
    quotationReopenings?: number;
    others?: number;
  };
}

// Mapeo de roles del sistema a roles del dashboard
export function mapUserRoleToDashboardRole(
  role: UserRole
): "USST" | "USPR" | "USPL" | "USSS" | "ASIN" | "ASEX" | "ADM1" | "ADM2" | "CEO" {
  const roleMap: Record<
    UserRole,
    "USST" | "USPR" | "USPL" | "USSS" | "ASIN" | "ASEX" | "ADM1" | "ADM2" | "CEO"
  > = {
    USST: "USST",
    USPR: "USPR",
    USPL: "USPL",
    USSS: "USSS",
    ASIN: "ASIN",
    ASEX: "ASEX",
    ADM1: "ADM1",
    ADM2: "ADM2",
    CEO1: "CEO",
    CEO2: "CEO",
    CEO3: "CEO",
    CEOM: "CEO",
  };
  return roleMap[role] || "USST";
}

// Hook para obtener estadísticas mock del dashboard
export function useDashboardStats(role: UserRole): DashboardStats {
  return useMemo(() => {
    const dashboardRole = mapUserRoleToDashboardRole(role);

    // Datos mock según el rol
    switch (dashboardRole) {
      case "USST":
      case "USPR":
      case "USPL":
        return {
          activeQuotations: 3,
          pendingPaymentQuotations: 2,
          pendingPayments: {
            amount: "$850K",
            daysUntilDue: 3,
          },
          activeProjects: 2,
          projectsProgress: 68,
          currentMembership: {
            name: "Membresía PRO",
            plan: "Plan Premium",
            renewalDays: 15,
          },
        };

      case "ASIN":
      case "ASEX":
        return {
          assignedClients: 24,
          newClientsThisMonth: 5,
          pendingApprovalQuotations: 4,
          timerRemaining: "18h 23min",
          monthlyCollections: {
            amount: "$12.8M",
            percentage: 85,
            trend: "+18%",
          },
          commissionsGenerated: {
            amount: "$1.2M",
            pending: "$850K",
            trend: "+24%",
          },
          availableQuotations: {
            total: 8,
            urgent: 3,
            moderate: 3,
            recent: 2,
            averageTime: "6h 15min",
          },
        };

      case "ADM1":
      case "ADM2":
        return {
          activeUsers: 1247,
          newUsersThisMonth: 89,
          pendingApprovalUsers: 23,
          pendingApprovalLast24h: 15,
          unassignedQuotations: 8,
          oldestUnassignedHours: 18,
          expiredQuotations: 5,
          adminMonthlyCollections: {
            amount: "$48.5M",
            trend: "+22%",
            vsLastMonth: "+$8.7M",
          },
          pendingAccountsReceivable: {
            total: "$3.2M",
            overdue: "$850K",
          },
          adminActiveProjects: 156,
          completedProjects: 89,
          pendingDocuments: 12,
          pendingDocumentsLast48h: 8,
        };

      case "CEO":
        return {
          totalMonthlyRevenue: {
            amount: "$142.8M",
            trend: "+28%",
            vsLastMonth: "+$31.2M",
          },
          growthMoM: {
            percentage: "+28%",
            projection: "+245%",
          },
          totalActiveUsers: 1247,
          retentionRate: "92%",
          conversionRate: {
            percentage: "68%",
            trend: "+5%",
            quarterlyGoal: "70%",
          },
          pendingAuthorizations: {
            total: 7,
            membershipChanges: 3,
            discountCodes: 2,
            quotationReopenings: 1,
            others: 1,
          },
        };

      default:
        return {};
    }
  }, [role]);
}
