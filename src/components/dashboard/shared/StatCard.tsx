"use client";

import React from "react";

export interface StatCardProps {
  label: string;
  value: string | number;
  color?: string;
  bgColor?: string;
}

export default function StatCard({
  label,
  value,
  color = "text-gray-600",
  bgColor = "bg-gray-50",
}: StatCardProps) {
  return (
    <div className={`${bgColor} rounded-lg p-3`}>
      <div className={`text-xs ${color} mb-1`}>{label}</div>
      <div className={`text-xl font-bold ${color}`}>{value}</div>
    </div>
  );
}
