"use client";

import React from "react";
import Image from "next/image";
import OptimizedImage from "@/components/ui/OptimizedImage";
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
    displayOrder?: number;
    isActive?: boolean;
    imagePosition?: string;
    objectFit?: string;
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

  // Determinar imagen por defecto basada en el nombre de la membresía (igual que landing page)
  const getDefaultImage = () => {
    const nameLower = displayName.toLowerCase();
    if (nameLower.includes("básico") || nameLower.includes("basico")) {
      return "/optimized/membBasico_md.webp";
    }
    if (nameLower.includes("pro")) {
      return "/optimized/membPro_md.webp";
    }
    if (nameLower.includes("plus")) {
      return "/optimized/membPlus_md.webp";
    }
    return "/optimized/membBasico_md.webp"; // Default
  };

  // Usar imagen específica o imagen por defecto
  const displayImage = image || getDefaultImage();

  if (type === "membership") {
    // Determinar color de texto basado en el nombre (igual que landing page)
    const getTextColor = () => {
      const nameLower = displayName.toLowerCase();
      if (nameLower.includes("pro") || popular) {
        return "text-red-600";
      }
      if (nameLower.includes("plus")) {
        return "text-sky-500";
      }
      return "text-amaxoft-blue";
    };

    const textColor = getTextColor();

    return (
      <Card
        className="relative overflow-visible border-[3px] pt-[75px] sm:pt-[90px] md:pt-[100px]"
        style={{ borderColor: color }}
      >
        {popular && (
          <div className="absolute -top-8 left-1/2 transform -translate-x-1/2 z-[5]">
            <span className="bg-amaxoft-red text-white px-4 py-1.5 rounded-full text-xs font-semibold shadow-lg">
              Más Popular
            </span>
          </div>
        )}
        {/* Imagen grande posicionada arriba de la tarjeta - Igual que landing page */}
        {displayImage && (
          <div className="absolute top-[-35px] left-1/2 transform -translate-x-1/2 z-[5]">
            <div
              className="border-2 shadow-lg transition-shadow duration-300 relative rounded overflow-hidden"
              style={{ borderColor: color }}
            >
              <div className="relative h-24 w-48 sm:h-28 sm:w-56">
                <Image
                  src={displayImage}
                  alt={displayName}
                  fill
                  sizes="(max-width: 640px) 192px, 224px"
                  className="object-cover"
                  onError={(e) => {
                    console.error("Error loading image:", displayImage);
                    e.currentTarget.style.display = "none";
                  }}
                />
              </div>
            </div>
          </div>
        )}

        {/* Contenido de la tarjeta */}
        <div className="bg-white rounded-2xl flex flex-col min-h-[400px] sm:min-h-[420px] md:min-h-[440px] px-4 sm:px-6 md:px-8 pb-4">
          {/* Logo específico de la membresía - Igual que landing page */}
          <div className="flex items-center justify-center mb-1 -mt-2 sm:-mt-3 md:-mt-4">
            <div className="rounded-2xl flex items-center justify-center shadow-lg w-10 h-10 sm:w-12 sm:h-12 md:w-14 md:h-14 bg-white/90">
              {displayName === "PRO" || displayName.includes("PRO") ? (
                <Image
                  src="/optimized/estrella_sm.webp"
                  alt="Icono Pro"
                  width={56}
                  height={56}
                  className="w-10 h-10 sm:w-12 sm:h-12 md:w-14 md:h-14 object-contain"
                  style={{ width: "auto", height: "auto" }}
                />
              ) : displayName === "PLUS" || displayName.includes("PLUS") ? (
                <Image
                  src="/optimized/diamondPlus_sm.webp"
                  alt="Icono Plus"
                  width={56}
                  height={56}
                  className="w-10 h-10 sm:w-12 sm:h-12 md:w-14 md:h-14 object-contain"
                  style={{
                    width: "auto",
                    height: "auto",
                    filter:
                      "brightness(0) saturate(100%) invert(52%) sepia(98%) saturate(3180%) hue-rotate(197deg) brightness(98%) contrast(93%)",
                  }}
                />
              ) : (
                <CheckCircle
                  className="w-6 h-6 sm:w-7 sm:h-7 md:w-8 md:h-8"
                  style={{ color: color }}
                />
              )}
            </div>
          </div>

          {/* Título */}
          <h3 className="text-sm sm:text-base md:text-lg lg:text-xl font-bold text-slate-800 text-center mb-1 uppercase tracking-wide break-words">
            {displayName}
          </h3>

          {/* Precio */}
          <div className="text-center mb-3 flex flex-col sm:flex-row items-center justify-center gap-1 sm:gap-2">
            <span className={`text-xl sm:text-2xl font-bold ${textColor} break-words`}>
              {displayPrice}
            </span>
            {period && <span className="text-slate-600 text-xs sm:text-sm">{period}</span>}
          </div>

          {/* Características */}
          {features.length > 0 && (
            <ul className="space-y-1.5 mb-0 flex-grow overflow-hidden">
              {features.map((feature, index) => (
                <li key={index} className="flex items-start text-slate-700 text-xs sm:text-sm">
                  <CheckCircle
                    className={`w-3 h-3 sm:w-4 sm:h-4 ${textColor} mr-2 mt-0.5 flex-shrink-0`}
                  />
                  <span className="break-words hyphens-auto">{feature}</span>
                </li>
              ))}
            </ul>
          )}

          {/* Descripción si existe */}
          {description && (
            <div className="mt-4 pt-4 border-t border-slate-200">
              <p className="text-sm text-gray-600 line-clamp-2">{description}</p>
            </div>
          )}
        </div>
      </Card>
    );
  }

  if (type === "product") {
    // Determinar color de texto basado en el color primario
    const getTextColor = () => {
      if (!color) return "text-amaxoft-blue";
      if (color.includes("amaxoft-blue") || color.includes("#166099")) {
        return "text-amaxoft-blue";
      }
      if (color.includes("amaxoft-red") || color.includes("#dc2626")) {
        return "text-amaxoft-red";
      }
      return "text-amaxoft-blue";
    };

    // Función para obtener imagen por defecto basada en nombres reales de productos
    const getDefaultImage = (productName: string) => {
      const nameLower = productName.toLowerCase();

      // Gestión Empresarial ADM
      if (
        nameLower.includes("gestión empresarial adm") ||
        nameLower.includes("gestion empresarial adm")
      ) {
        return "/optimized/adminProduct_md.webp";
      }

      // Amaxoft Contable Web
      if (nameLower.includes("amaxoft contable") || nameLower.includes("contable web")) {
        return "/optimized/contproduct_md.webp";
      }

      // POS Almacén-Tiendas
      if (
        nameLower.includes("pos almacén") ||
        nameLower.includes("pos almacen") ||
        nameLower.includes("almacén-tiendas")
      ) {
        return "/optimized/almacenProduct_md.webp";
      }

      // POS Bar-Restaurante
      if (
        nameLower.includes("pos bar") ||
        nameLower.includes("bar-restaurante") ||
        nameLower.includes("restaurante")
      ) {
        return "/optimized/restProduct_md.webp";
      }

      // POS Comandero
      if (nameLower.includes("comandero")) {
        return "/optimized/ComanderoProduct_md.webp";
      }

      // POS Hostal-Hotel
      if (nameLower.includes("hostal") || nameLower.includes("hotel")) {
        return "/optimized/hostalProduct_md.webp";
      }

      // Por defecto
      return "/optimized/adminProduct_md.webp";
    };

    const textColor = getTextColor();
    // Asegurar que siempre tengamos una imagen válida (no cadena vacía)
    const displayImage = image && image.trim() !== "" ? image : getDefaultImage(displayName);

    return (
      <Card className="relative overflow-hidden rounded-2xl bg-white p-3 shadow-lg border-[3px] border-slate-300 hover:border-amaxoft-blue/80 transition-all duration-300 h-full flex flex-col">
        {/* Imagen del producto - Centrada como en landing page */}
        <div className="flex justify-center mb-3">
          <div className="relative w-40 h-40 rounded-xl overflow-hidden shadow-lg transition-transform duration-300">
            <OptimizedImage
              src={displayImage}
              alt={displayName}
              fill
              className="object-cover"
              sizes="(max-width: 768px) 160px, 160px"
              quality={90}
            />
          </div>
        </div>

        {/* Contenido del producto */}
        <div className="text-center flex-1 flex flex-col">
          <h3 className={`text-base font-bold mb-1 ${textColor}`}>{displayName}</h3>
          {description && (
            <p className="text-slate-600 mb-2 leading-relaxed text-xs line-clamp-2">
              {description}
            </p>
          )}

          {/* Precio */}
          <div className="flex items-center justify-center space-x-2 mb-3">
            <span className={`text-xl font-bold ${textColor}`}>{displayPrice}</span>
            <span className="text-slate-600 text-xs">COP/mes</span>
          </div>

          {/* Características principales */}
          {features.length > 0 && (
            <div className="space-y-1 mb-3">
              {features.slice(0, 3).map((feature, featureIndex) => (
                <div
                  key={featureIndex}
                  className="flex items-center space-x-2 text-xs text-slate-600"
                >
                  <div
                    className={`w-1 h-1 rounded-full ${textColor.includes("amaxoft-blue") ? "bg-amaxoft-blue" : "bg-amaxoft-red"} flex-shrink-0`}
                  ></div>
                  <span className="text-left">{feature}</span>
                </div>
              ))}
            </div>
          )}
        </div>
      </Card>
    );
  }

  if (type === "advertisement") {
    const displayImage = image && image.trim() !== "" ? image : "/optimized/publicidad1_md.jpg";
    const displayOrder = (data as any).displayOrder || 0;
    const isActive = (data as any).isActive !== undefined ? (data as any).isActive : true;
    const imagePosition = (data as any).imagePosition || "center center";
    const objectFit = (data as any).objectFit || "cover";

    return (
      <Card className="relative overflow-hidden rounded-xl border-2 border-gray-200 bg-gray-100">
        <div className="relative w-full h-64">
          <OptimizedImage
            src={displayImage}
            alt={displayName || `Publicidad orden ${displayOrder}`}
            fill
            className="transition-all duration-300"
            style={{
              objectFit: objectFit as any,
              objectPosition: imagePosition,
            }}
            sizes="(max-width: 768px) 100vw, 50vw"
            quality={90}
          />
          {/* Badge de Orden */}
          <div className="absolute top-3 left-3 z-20">
            <Badge className="bg-gradient-to-r from-[#166099] to-[#3698d0] text-white font-bold">
              Orden: {displayOrder}
            </Badge>
          </div>
          {/* Badge Inactivo */}
          {!isActive && (
            <div className="absolute top-3 right-3 z-20">
              <Badge variant="outline" className="bg-gray-100">
                Inactiva
              </Badge>
            </div>
          )}
        </div>
      </Card>
    );
  }

  if (type === "service") {
    return (
      <Card className="relative overflow-hidden rounded-2xl bg-white p-6 shadow-lg border-[3px] border-slate-300">
        <CardContent className="p-0">
          <h3 className="text-lg font-bold mb-2">{displayName}</h3>
          {description && <p className="text-sm text-gray-600 mb-4 line-clamp-2">{description}</p>}
          {price && (
            <p className="text-xl font-bold text-[#166099] mb-4">
              {new Intl.NumberFormat("es-CO", {
                style: "currency",
                currency: "COP",
                minimumFractionDigits: 0,
              }).format(price)}
            </p>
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
