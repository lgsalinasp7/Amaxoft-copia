"use client";

import React from "react";
import { motion } from "framer-motion";
import { useI18n } from "@/hooks/useI18n";

export const AboutUsHeader: React.FC = () => {
  const { t } = useI18n();

  return (
    <div className="relative z-20 pt-3 pb-2">
      <div className="container mx-auto px-4 text-center">
        <motion.h1
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.1 }}
          className="text-2xl md:text-3xl lg:text-3xl font-bold text-slate-800 mb-1.5 leading-tight"
        >
          {t("aboutUs.history.title")}{" "}
          <span style={{ color: "#166099" }}>{t("aboutUs.history.titleHighlight")}</span>
        </motion.h1>

        <motion.p
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.2 }}
          className="text-sm md:text-base lg:text-lg text-slate-600 max-w-4xl mx-auto leading-relaxed"
        >
          {t("aboutUs.history.subtitle")}
        </motion.p>
      </div>
    </div>
  );
};
