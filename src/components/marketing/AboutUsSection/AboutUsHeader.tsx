"use client";

import React from "react";
import { motion } from "framer-motion";

export const AboutUsHeader: React.FC = () => {
  return (
    <div className="relative z-20 pt-3 pb-2">
      <div className="container mx-auto px-4 text-center">
        <motion.h1
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.1 }}
          className="text-2xl md:text-3xl lg:text-3xl font-bold text-slate-800 mb-1.5 leading-tight"
        >
          Más de tres décadas de innovación que han{" "}
          <span style={{ color: "#166099" }}>transformado el panorama empresarial</span>
        </motion.h1>

        <motion.p
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.2 }}
          className="text-sm md:text-base lg:text-lg text-slate-600 max-w-4xl mx-auto leading-relaxed"
        >
          Desarrollamos software Web a medida para gestión contable, tributaria y administrativa
          empresarial.
        </motion.p>
      </div>
    </div>
  );
};
