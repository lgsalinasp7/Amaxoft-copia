"use client";

import React from "react";
import Image from "next/image";
import { CheckCircle, Star } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";

interface PreviewCardProps {
  type: "membership" | "product" | "service" | "advertisement";
  data: {
    name?: string;
    title?: string;
    price?: number;
    period?: string;
    description?: string;
    features?: string[];
    image?: string;
    color?: string;
    bgGradient?: string;
    popular?: boolean;
    discount?: number;
  };
}

export function PreviewCard({ type, data }: PreviewCardProps) {
  const {
    name,
    title,
    price,
    period,
    description,
    features = [],
    image,
    color = "#166099",
    bgGradient = "from-blue-500 to-blue-700",
    popular = false,
    discount = 0,
  } = data;

  const displayName = name || title || "Sin título";
  const displayPrice = price
    ? new Intl.NumberFormat("es-CO", {
        style: "currency",
        currency: "COP",
        minimumFractionDigits: 0,
      }).format(price)
    : "Precio no definido";

  if (type === "membership") {
    return (
      <Card className="relative overflow-hidden border-2" style={{ borderColor: color }}>
        {popular && (
          <div className="absolute top-4 right-4 z-10">
            <Badge className="bg-red-500 text-white">Más Popular</Badge>
          </div>
        )}
        {discount > 0 && (
          <div className="absolute top-4 left-4 z-10">
            <Badge className="bg-green-500 text-white">{discount}% OFF</Badge>
          </div>
        )}
        <div className={`bg-gradient-to-br ${bgGradient} p-6 text-white`}>
          {image && (
            <div className="relative w-16 h-16 mx-auto mb-4">
              <Image
                src={image}
                alt={displayName}
                fill
                className="object-contain"
                onError={(e) => {
                  e.currentTarget.style.display = "none";
                }}
              />
            </div>
          )}
          <h3 className="text-2xl font-bold text-center mb-2">{displayName}</h3>
          <div className="text-center">
            <span className="text-3xl font-bold">{displayPrice}</span>
            {period && <span className="text-sm opacity-90 ml-2">{period}</span>}
          </div>
        </div>
        <CardContent className="p-6">
          {description && (
            <p className="text-sm text-gray-600 mb-4 line-clamp-2">{description}</p>
          )}
          {features.length > 0 && (
            <div className="space-y-2">
              <h4 className="text-sm font-semibold text-gray-800 mb-2">Características:</h4>
              {features.slice(0, 4).map((feature, index) => (
                <div key={index} className="flex items-start gap-2">
                  <CheckCircle className="w-4 h-4 text-green-600 flex-shrink-0 mt-0.5" />
                  <span className="text-sm text-gray-700">{feature}</span>
                </div>
              ))}
              {features.length > 4 && (
                <p className="text-xs text-gray-500 mt-2">
                  +{features.length - 4} característica(s) más
                </p>
              )}
            </div>
          )}
        </CardContent>
      </Card>
    );
  }

  if (type === "product") {
    return (
      <Card className="relative overflow-hidden">
        {image && (
          <div className="relative w-full h-48 bg-gray-100">
            <Image
              src={image}
              alt={displayName}
              fill
              className="object-cover"
              onError={(e) => {
                e.currentTarget.style.display = "none";
              }}
            />
          </div>
        )}
        <CardContent className="p-6">
          <h3 className="text-xl font-bold mb-2">{displayName}</h3>
          {description && (
            <p className="text-sm text-gray-600 mb-4 line-clamp-2">{description}</p>
          )}
          <div className="flex items-center justify-between mb-4">
            <span className="text-2xl font-bold" style={{ color }}>
              {displayPrice}
            </span>
          </div>
          {features.length > 0 && (
            <div className="space-y-1">
              {features.slice(0, 3).map((feature, index) => (
                <div key={index} className="flex items-center gap-2">
                  <CheckCircle className="w-3 h-3 text-green-600" />
                  <span className="text-xs text-gray-700">{feature}</span>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    );
  }

  if (type === "advertisement") {
    return (
      <Card className="relative overflow-hidden min-h-[400px]">
        {image && (
          <div className="absolute inset-0 z-0">
            <Image
              src={image}
              alt={displayName}
              fill
              className="object-cover"
              onError={(e) => {
                e.currentTarget.style.display = "none";
              }}
            />
            <div
              className="absolute inset-0 z-10"
              style={{
                background: `linear-gradient(135deg, ${color}80 0%, ${color}40 100%)`,
              }}
            />
          </div>
        )}
        <CardContent className="relative z-20 p-8 text-white min-h-[400px] flex flex-col justify-center">
          <h2 className="text-3xl font-bold mb-4">{displayName}</h2>
          {description && <p className="text-lg mb-6 opacity-90">{description}</p>}
          {features.length > 0 && (
            <div className="grid grid-cols-2 gap-3">
              {features.map((feature, index) => (
                <div key={index} className="flex items-center gap-2">
                  <CheckCircle className="w-5 h-5" />
                  <span>{feature}</span>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    );
  }

  return (
    <Card>
      <CardContent className="p-6">
        <h3 className="text-lg font-bold mb-2">{displayName}</h3>
        {description && <p className="text-sm text-gray-600">{description}</p>}
      </CardContent>
    </Card>
  );
}

