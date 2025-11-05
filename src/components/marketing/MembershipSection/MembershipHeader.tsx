"use client";

import React from "react";
import { motion } from "framer-motion";
import Image from "next/image";

export const MembershipHeader: React.FC = () => {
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
      className="text-center mb-6"
    >
      <h2 className="text-3xl md:text-4xl font-bold text-slate-800 mb-2">
        Nuestras <span className="text-amaxoft-blue">Membresías</span>
      </h2>
      <p className="text-base md:text-lg text-slate-600 max-w-3xl mx-auto leading-relaxed">
        Elige la membresía ideal para tu empresa y optimiza tus procesos hoy mismo.
      </p>
    </motion.div>
  );
};
