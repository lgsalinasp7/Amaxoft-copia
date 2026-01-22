"use client";

import React from "react";
import { MembershipCard } from "./MembershipCard";
import { MembershipPlan } from "@/types/membership";
import { useI18n } from "@/hooks/useI18n";

interface MembershipPlansGridProps {
  onPlanClick: (planId: string) => void;
  memberships: MembershipPlan[];
}

export const MembershipPlansGrid: React.FC<MembershipPlansGridProps> = ({
  onPlanClick,
  memberships,
}) => {
  const { t } = useI18n();

  // Iconos por defecto según el nombre
  const getIconImage = (name: string) => {
    const nameLower = name.toLowerCase();
    if (nameLower.includes("básico") || nameLower.includes("basico"))
      return "/optimized/membBasico_md.webp";
    if (nameLower.includes("pro")) return "/optimized/membPro_md.webp";
    if (nameLower.includes("plus")) return "/optimized/membPlus_md.webp";
    return "/optimized/membBasico_md.webp"; // Default
  };

  // Colores de botón según el plan
  const getButtonColors = (name: string, popular: boolean) => {
    const nameLower = name.toLowerCase();
    if (nameLower.includes("pro") || popular) {
      return {
        button: "bg-red-600 hover:bg-red-700",
        text: "text-red-600",
        border: "border-red-600",
      };
    }
    if (nameLower.includes("plus")) {
      return {
        button: "bg-sky-500 hover:bg-sky-600",
        text: "text-sky-500",
        border: "border-sky-500",
      };
    }
    return {
      button: "bg-amaxoft-blue hover:bg-amaxoft-blue/90",
      text: "text-amaxoft-blue",
      border: undefined,
    };
  };

  return (
    <section
      className="grid grid-cols-1 md:grid-cols-3 gap-12 sm:gap-16 md:gap-20 lg:gap-16 max-w-8xl mx-auto pt-8 sm:pt-12 md:pt-16 lg:pt-20 pb-12 sm:pb-16 md:pb-20 px-4 sm:px-6 md:px-2"
      aria-label="Lista de planes de membresía disponibles"
      role="list"
    >
      {memberships.map((membership, index) => {
        const colors = getButtonColors(membership.name, membership.popular || false);

        return (
          <MembershipCard
            key={membership.id}
            id={membership.id}
            iconImage={membership.detailedSpecs?.image || getIconImage(membership.name)}
            title={membership.name}
            price={`$${membership.price.toLocaleString("es-CO")}`}
            period={membership.period}
            description={
              membership.detailedSpecs?.title ||
              `${t("membership.card.membershipPrefix")} ${membership.name}`
            }
            features={membership.features}
            buttonText={t("membership.selectMembership")}
            buttonColor={colors.button}
            textColor={colors.text}
            borderColor={colors.border}
            delay={0.1 * (index + 1)}
            popular={membership.popular}
            color={membership.color}
            bgGradient={membership.bgGradient}
            discount={membership.discount}
            membershipName={membership.name}
            onClick={() => onPlanClick(membership.id)}
          />
        );
      })}
    </section>
  );
};
