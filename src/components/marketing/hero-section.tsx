// =============================================================================
// HERO SECTION COMPONENT
// =============================================================================
// Sección principal de la landing page con llamada a la acción principal.
// Incluye título, descripción, botones CTA y elementos visuales.

"use client";

import { motion } from "framer-motion";
import { ArrowRight, PlayCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { ANIMATION_CONFIG } from "@/constants";
import { useI18n } from "@/hooks/useI18n";

interface HeroSectionProps {
  className?: string;
}

export function HeroSection({ className }: HeroSectionProps) {
  const { t } = useI18n();

  return (
    <section
      className={`relative min-h-screen flex items-center justify-center overflow-hidden ${className}`}
    >
      {/* Background gradient */}
      <div className="absolute inset-0 bg-gradient-to-br from-blue-50 via-white to-purple-50" />

      {/* Grid pattern overlay */}
      <div className="absolute inset-0 bg-[url('/grid-pattern.svg')] opacity-20" />

      {/* Content container */}
      <div className="container relative z-10 mx-auto px-4 py-20">
        <div className="flex flex-col items-center text-center space-y-8">
          {/* Badge */}
          <motion.div
            initial={ANIMATION_CONFIG.variants.fadeIn.initial}
            animate={ANIMATION_CONFIG.variants.fadeIn.animate}
            transition={{ duration: ANIMATION_CONFIG.durations.normal, delay: 0.1 }}
          >
            <div className="inline-flex items-center px-4 py-2 rounded-full bg-blue-100 text-blue-700 text-sm font-medium">
              {t("hero.badge")}
            </div>
          </motion.div>

          {/* Main heading */}
          <motion.div
            initial={ANIMATION_CONFIG.variants.slideUp.initial}
            animate={ANIMATION_CONFIG.variants.slideUp.animate}
            transition={{ duration: ANIMATION_CONFIG.durations.normal, delay: 0.2 }}
            className="space-y-4"
          >
            <h1 className="text-4xl sm:text-5xl lg:text-7xl font-bold tracking-tight text-gray-900">
              {t("hero.title.part1")}{" "}
              <span className="bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent">
                {t("hero.title.highlight")}
              </span>{" "}
              {t("hero.title.part2")}
            </h1>

            <p className="max-w-3xl mx-auto text-lg sm:text-xl text-gray-600 leading-relaxed">
              {t("hero.subtitle")}
            </p>
          </motion.div>

          {/* CTA Buttons */}
          <motion.div
            initial={ANIMATION_CONFIG.variants.slideUp.initial}
            animate={ANIMATION_CONFIG.variants.slideUp.animate}
            transition={{ duration: ANIMATION_CONFIG.durations.normal, delay: 0.4 }}
            className="flex flex-col sm:flex-row gap-4 items-center"
          >
            <Button
              size="lg"
              className="px-8 py-3 text-base bg-blue-600 hover:bg-blue-700 transition-colors"
            >
              {t("common.buttons.getStarted")}
              <ArrowRight className="ml-2 h-4 w-4" />
            </Button>

            <Button
              variant="outline"
              size="lg"
              className="px-8 py-3 text-base border-gray-300 hover:border-gray-400 transition-colors"
            >
              <PlayCircle className="mr-2 h-4 w-4" />
              {t("common.buttons.seeDemo")}
            </Button>
          </motion.div>

          {/* Trust indicators */}
          <motion.div
            initial={ANIMATION_CONFIG.variants.fadeIn.initial}
            animate={ANIMATION_CONFIG.variants.fadeIn.animate}
            transition={{ duration: ANIMATION_CONFIG.durations.normal, delay: 0.6 }}
            className="pt-8"
          >
            <div className="flex flex-col items-center space-y-4">
              <p className="text-sm text-gray-500">{t("common.messages.trustedBy")}</p>

              {/* Company logos placeholder */}
              <div className="flex items-center space-x-8 grayscale opacity-60">
                {[1, 2, 3, 4, 5].map((i) => (
                  <div
                    key={i}
                    className="w-24 h-8 bg-gray-200 rounded flex items-center justify-center text-xs text-gray-400"
                  >
                    Logo {i}
                  </div>
                ))}
              </div>
            </div>
          </motion.div>
        </div>
      </div>

      {/* Decorative elements */}
      <div className="absolute top-1/4 left-10 w-20 h-20 bg-blue-200 rounded-full opacity-20 blur-xl" />
      <div className="absolute top-1/3 right-10 w-32 h-32 bg-purple-200 rounded-full opacity-20 blur-xl" />
      <div className="absolute bottom-1/4 left-1/3 w-24 h-24 bg-pink-200 rounded-full opacity-20 blur-xl" />
    </section>
  );
}

// Componente auxiliar para estadísticas
export function HeroStats() {
  const { t } = useI18n();

  const stats = [
    { labelKey: "hero.stats.companies.label", value: t("hero.stats.companies.value") },
    { labelKey: "hero.stats.transactions.label", value: t("hero.stats.transactions.value") },
    { labelKey: "hero.stats.uptime.label", value: t("hero.stats.uptime.value") },
    { labelKey: "hero.stats.support.label", value: t("hero.stats.support.value") },
  ];

  return (
    <motion.div
      initial={{ opacity: 0, y: 40 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.6, delay: 0.8 }}
      className="grid grid-cols-2 lg:grid-cols-4 gap-8 pt-16 border-t border-gray-200"
    >
      {stats.map((stat, index) => (
        <div key={index} className="text-center">
          <div className="text-2xl lg:text-3xl font-bold text-gray-900">{stat.value}</div>
          <div className="text-sm text-gray-600 mt-1">{t(stat.labelKey)}</div>
        </div>
      ))}
    </motion.div>
  );
}
