"use client";

import React from "react";
import { motion } from "framer-motion";
import Image from "next/image";
import { useI18n } from "@/hooks/useI18n";

export const MembershipHeader: React.FC = () => {
  const { t } = useI18n();

  return (
    <motion.div
      initial={{
        opacity: 0,
        y: 30,
      }}
      whileInView={{
        opacity: 1,
        y: 0,
      }}
      transition={{
        duration: 0.8,
      }}
      className="text-center mb-8 sm:mb-10 md:mb-12 pt-4 sm:pt-6 md:pt-8"
    >
      <h2 className="text-3xl md:text-4xl font-bold text-slate-800 mb-3 sm:mb-4">
        {t("membership.title")}{" "}
        <span className="text-amaxoft-blue">{t("membership.titleHighlight")}</span>
      </h2>
      <p className="text-base md:text-lg text-slate-600 max-w-3xl mx-auto leading-relaxed px-4">
        {t("membership.subtitle")}
      </p>
    </motion.div>
  );
};
