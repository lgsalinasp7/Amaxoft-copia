"use client";

import React from "react";
import { LucideIcon } from "lucide-react";
import { ArrowUpRight, ArrowDownRight } from "lucide-react";

export interface KPICardProps {
  title: string;
  value: string | number;
  description?: string;
  icon: LucideIcon;
  iconColor?: string;
  iconBgColor?: string;
  trend?: "up" | "down" | "neutral";
  trendValue?: string;
  badge?: string;
  badgeColor?: string;
  footer?: {
    label: string;
    value: string;
    color?: string;
  };
  borderColor?: string;
  gradient?: boolean;
  gradientColors?: {
    from: string;
    to: string;
  };
  alert?: boolean;
}

export default function KPICard({
  title,
  value,
  description,
  icon: Icon,
  iconColor = "text-[#166099]",
  iconBgColor = "bg-blue-50",
  trend,
  trendValue,
  badge,
  badgeColor,
  footer,
  borderColor = "border-gray-200",
  gradient = false,
  gradientColors,
  alert = false,
}: KPICardProps) {
  const borderClass = alert ? `border-2 ${borderColor}` : `border ${borderColor}`;
  const bgClass =
    gradient && gradientColors
      ? `bg-gradient-to-br ${gradientColors.from} ${gradientColors.to} text-white`
      : "bg-white";

  return (
    <div className={`rounded-xl p-6 ${borderClass} hover:shadow-lg transition-shadow ${bgClass}`}>
      <div className="flex items-center justify-between mb-4">
        <div className={`w-12 h-12 rounded-xl ${iconBgColor} flex items-center justify-center`}>
          <Icon className={`w-6 h-6 ${gradient ? "text-white" : iconColor}`} />
        </div>
        {badge && (
          <span
            className={`text-xs font-bold px-3 py-1 ${badgeColor || "bg-blue-100 text-[#166099]"} rounded-full`}
          >
            {badge}
          </span>
        )}
        {trend && trend !== "neutral" && trendValue && (
          <div
            className={`flex items-center gap-1 text-sm ${gradient ? "text-white/90" : trend === "up" ? "text-green-600" : "text-red-600"} font-semibold`}
          >
            {trend === "up" ? (
              <ArrowUpRight className="w-4 h-4" />
            ) : (
              <ArrowDownRight className="w-4 h-4" />
            )}
            {trendValue}
          </div>
        )}
        {alert && !badge && !trend && (
          <div
            className={`flex items-center gap-1 text-sm ${gradient ? "text-white/90" : "text-[#cc131c]"} font-semibold`}
          >
            <span>{alert ? "⚠️" : ""}</span>
          </div>
        )}
      </div>
      <div className={`text-3xl font-bold mb-1 ${gradient ? "text-white" : "text-gray-900"}`}>
        {value}
      </div>
      <div
        className={`text-sm ${gradient ? "text-white/90 font-medium" : "text-gray-600 font-medium"}`}
      >
        {title}
      </div>
      {description && (
        <div className={`text-xs mt-1 ${gradient ? "text-white/80" : "text-gray-500"}`}>
          {description}
        </div>
      )}
      {footer && (
        <div className={`mt-4 pt-4 ${gradient ? "border-white/20" : "border-gray-200"} border-t`}>
          <div className="flex items-center justify-between text-xs">
            <span className={gradient ? "text-white/80" : "text-gray-500"}>{footer.label}</span>
            <span
              className={`font-bold ${footer.color || (gradient ? "text-white" : "text-[#166099]")}`}
            >
              {footer.value}
            </span>
          </div>
        </div>
      )}
    </div>
  );
}
