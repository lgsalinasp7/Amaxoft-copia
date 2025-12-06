"use client";

import React from "react";

interface SkeletonLoaderProps {
  variant?: "text" | "image" | "card" | "section";
  width?: string | number;
  height?: string | number;
  className?: string;
  lines?: number;
}

export const SkeletonLoader: React.FC<SkeletonLoaderProps> = ({
  variant = "text",
  width,
  height,
  className = "",
  lines = 1,
}) => {
  const baseClasses = "animate-pulse bg-slate-200 rounded";

  if (variant === "text") {
    return (
      <div className={`space-y-2 ${className}`}>
        {Array.from({ length: lines }).map((_, index) => (
          <div
            key={index}
            className={`${baseClasses} ${index === lines - 1 ? "w-3/4" : "w-full"}`}
            style={{
              height: height || "1rem",
              width: width || "100%",
            }}
          />
        ))}
      </div>
    );
  }

  if (variant === "image") {
    return (
      <div
        className={`${baseClasses} ${className}`}
        style={{
          width: width || "100%",
          height: height || "200px",
        }}
      />
    );
  }

  if (variant === "card") {
    return (
      <div
        className={`${baseClasses} p-6 ${className}`}
        style={{ width: width || "100%", height: height || "300px" }}
      >
        <div className={`${baseClasses} mb-4`} style={{ width: "60%", height: "1.5rem" }} />
        <div className={`${baseClasses} mb-2`} style={{ width: "100%", height: "1rem" }} />
        <div className={`${baseClasses} mb-2`} style={{ width: "80%", height: "1rem" }} />
        <div className={`${baseClasses}`} style={{ width: "40%", height: "2rem" }} />
      </div>
    );
  }

  if (variant === "section") {
    return (
      <div className={`${className}`}>
        <div className={`${baseClasses} mb-6 mx-auto`} style={{ width: "300px", height: "2rem" }} />
        <div className={`${baseClasses} mb-4 mx-auto`} style={{ width: "500px", height: "1rem" }} />
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mt-8">
          {Array.from({ length: 3 }).map((_, index) => (
            <div key={index} className={`${baseClasses} p-6`} style={{ height: "250px" }}>
              <div className={`${baseClasses} mb-4`} style={{ width: "60%", height: "1.5rem" }} />
              <div className={`${baseClasses} mb-2`} style={{ width: "100%", height: "1rem" }} />
              <div className={`${baseClasses} mb-2`} style={{ width: "80%", height: "1rem" }} />
            </div>
          ))}
        </div>
      </div>
    );
  }

  return (
    <div
      className={`${baseClasses} ${className}`}
      style={{
        width: width || "100%",
        height: height || "1rem",
      }}
    />
  );
};
