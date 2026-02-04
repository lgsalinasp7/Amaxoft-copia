"use client";

import React, { useState } from "react";
import Image from "next/image";
import { cn } from "@/lib/utils";

interface OptimizedImageProps {
  src: string;
  alt: string;
  width?: number;
  height?: number;
  fill?: boolean;
  className?: string;
  priority?: boolean;
  quality?: number;
  sizes?: string;
  placeholder?: "blur" | "empty";
  blurDataURL?: string;
  objectFit?: "contain" | "cover" | "fill" | "none" | "scale-down";
  objectPosition?: string;
  style?: React.CSSProperties;
}

const OptimizedImage: React.FC<OptimizedImageProps> = ({
  src,
  alt,
  width,
  height,
  fill = false,
  className,
  priority = false,
  quality = 85,
  sizes = "(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw",
  placeholder = "blur",
  blurDataURL,
  objectFit = "cover",
  objectPosition = "center",
  style,
  ...props
}) => {
  const [hasError, setHasError] = useState(false);
  const [imageSrc, setImageSrc] = useState(src);

  // Generar blur placeholder si no se proporciona
  const defaultBlurDataURL =
    "data:image/jpeg;base64,/9j/4AAQSkZJRgABAQAAAQABAAD/2wBDAAYEBQYFBAYGBQYHBwYIChAKCgkJChQODwwQFxQYGBcUFhYaHSUfGhsjHBYWICwgIyYnKSopGR8tMC0oMCUoKSj/2wBDAQcHBwoIChMKChMoGhYaKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCj/wAARCAABAAEDASIAAhEBAxEB/8QAFQABAQAAAAAAAAAAAAAAAAAAAAv/xAAUEAEAAAAAAAAAAAAAAAAAAAAA/8QAFQEBAQAAAAAAAAAAAAAAAAAAAAX/xAAUEQEAAAAAAAAAAAAAAAAAAAAA/9oADAMBAAIRAxEAPwCdABmX/9k=";

  // Normalizar y validar la URL de la imagen
  const normalizeImageSrc = (url: string | undefined | null): string => {
    if (!url || url.trim() === "") {
      return "";
    }

    const trimmedUrl = url.trim();

    // Si es una URL completa (http/https), usarla directamente
    if (trimmedUrl.startsWith("http://") || trimmedUrl.startsWith("https://")) {
      return trimmedUrl;
    }

    // Si es una ruta relativa que empieza con /, usarla directamente
    if (trimmedUrl.startsWith("/")) {
      return trimmedUrl;
    }

    // Si no tiene prefijo, asumir que es relativa y agregar /
    return `/${trimmedUrl}`;
  };

  // Resetear error cuando cambia el src
  React.useEffect(() => {
    setHasError(false);
    const normalizedSrc = normalizeImageSrc(src);
    setImageSrc(normalizedSrc);

    // Log en desarrollo para depuración
    if (process.env.NODE_ENV === "development" && src) {
      console.log("[OptimizedImage] Image src:", {
        original: src,
        normalized: normalizedSrc,
        isVercelBlob: normalizedSrc.includes("blob.vercel-storage.com"),
      });
    }
  }, [src]);

  const imageProps = fill
    ? {
        fill: true,
        className: cn(`object-${objectFit}`, className),
        style: { objectPosition, ...style },
      }
    : {
        width,
        height,
        className: cn(`object-${objectFit}`, className),
        style: { objectPosition, ...style },
      };

  // Si hay error o no hay src, mostrar placeholder
  if (hasError || !imageSrc) {
    return (
      <div
        {...(fill ? {} : { width, height })}
        className={cn(
          "bg-gradient-to-br from-slate-200 to-slate-300 flex items-center justify-center",
          className
        )}
        style={fill ? { ...style, position: "absolute", inset: 0 } : style}
      >
        <span className="text-slate-500 text-xs text-center px-2">Sin imagen</span>
      </div>
    );
  }

  return (
    <Image
      src={imageSrc}
      alt={alt}
      priority={priority}
      quality={quality}
      sizes={sizes}
      placeholder={placeholder}
      blurDataURL={blurDataURL || defaultBlurDataURL}
      onError={(e) => {
        console.error("[OptimizedImage] Error loading image:", {
          src: imageSrc,
          alt,
          error: e,
        });
        setHasError(true);
      }}
      onLoad={() => {
        // Resetear error si la imagen se carga correctamente
        if (hasError) {
          setHasError(false);
        }
      }}
      {...imageProps}
      {...props}
    />
  );
};

export default OptimizedImage;
