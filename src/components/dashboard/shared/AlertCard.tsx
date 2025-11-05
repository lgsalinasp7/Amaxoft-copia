"use client";

import React from "react";
import { LucideIcon } from "lucide-react";
import { Button } from "@/components/ui/button";

export interface AlertCardProps {
  title: string;
  description?: string;
  icon: LucideIcon;
  iconColor?: string;
  iconBgColor?: string;
  buttonText?: string;
  buttonAction?: () => void;
  buttonColor?: string;
  stats?: Array<{
    label: string;
    value: string | number;
    color?: string;
  }>;
  borderColor?: string;
}

export default function AlertCard({
  title,
  description,
  icon: Icon,
  iconColor = "text-[#cc131c]",
  iconBgColor = "bg-red-50",
  buttonText,
  buttonAction,
  buttonColor = "bg-[#cc131c] hover:bg-[#b01118]",
  stats,
  borderColor = "border-red-300",
}: AlertCardProps) {
  return (
    <div
      className={`bg-white rounded-xl p-6 border-2 ${borderColor} hover:shadow-lg transition-shadow col-span-full`}
    >
      <div className="flex items-center justify-between flex-wrap gap-4">
        <div className="flex items-center gap-4">
          <div className={`w-14 h-14 rounded-xl ${iconBgColor} flex items-center justify-center`}>
            <Icon className={`w-7 h-7 ${iconColor}`} />
          </div>
          <div>
            <div className="text-2xl font-bold text-gray-900 mb-1">{title}</div>
            {description && <div className="text-sm text-gray-600 font-medium">{description}</div>}
          </div>
        </div>
        {buttonText && buttonAction && (
          <Button
            onClick={buttonAction}
            className={`${buttonColor} text-white rounded-lg transition-colors font-semibold shadow-lg`}
          >
            {buttonText}
          </Button>
        )}
      </div>
      {stats && stats.length > 0 && (
        <div
          className={`mt-4 grid gap-4 ${
            stats.length === 1
              ? "grid-cols-1"
              : stats.length === 2
                ? "grid-cols-1 sm:grid-cols-2"
                : stats.length === 3
                  ? "grid-cols-1 sm:grid-cols-2 lg:grid-cols-3"
                  : "grid-cols-1 sm:grid-cols-2 lg:grid-cols-4"
          }`}
        >
          {stats.map((stat, index) => (
            <div key={index} className="bg-gray-50 rounded-lg p-3">
              <div className="text-xs text-gray-500 mb-1">{stat.label}</div>
              <div className={`text-xl font-bold ${stat.color || "text-gray-900"}`}>
                {stat.value}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
