import React from "react";
import Image from "next/image";

export const MembershipBackgroundDecorations: React.FC = () => {
  return (
    <div className="absolute top-0 left-0 w-full h-full z-0 overflow-hidden">
      {/* Grupo de piezas superpuestas en la esquina superior izquierda */}
      <div className="absolute top-4 sm:top-8 md:top-12 left-0 opacity-20">
        <div className="relative">
          <Image
            src="/optimized/pieza01_lg.webp"
            alt="Decoración Amaxoft"
            width={280}
            height={280}
            className="object-contain hidden sm:block"
            style={{ width: "auto", height: "auto", maxWidth: "280px", maxHeight: "280px" }}
          />
          <div className="absolute top-8 sm:top-12 left-8 sm:left-12">
            <Image
              src="/optimized/pieza01_md.webp"
              alt="Decoración Amaxoft"
              width={220}
              height={220}
              className="object-contain opacity-70 hidden sm:block"
              style={{ width: "auto", height: "auto", maxWidth: "220px", maxHeight: "220px" }}
            />
          </div>
          <div className="absolute top-16 sm:top-24 left-12 sm:left-24">
            <Image
              src="/optimized/pieza01_md.webp"
              alt="Decoración Amaxoft"
              width={160}
              height={160}
              className="object-contain opacity-50"
              style={{ width: "auto", height: "auto", maxWidth: "160px", maxHeight: "160px" }}
            />
          </div>
        </div>
      </div>

      {/* Grupo de piezas superpuestas en la esquina superior derecha */}
      <div className="absolute top-4 sm:top-8 md:top-12 right-0 opacity-20">
        <div className="relative">
          <Image
            src="/optimized/pieza01_lg.webp"
            alt="Decoración Amaxoft"
            width={280}
            height={280}
            className="object-contain hidden sm:block"
            style={{ width: "auto", height: "auto", maxWidth: "280px", maxHeight: "280px" }}
          />
          <div className="absolute top-8 sm:top-12 right-8 sm:right-12">
            <Image
              src="/optimized/pieza01_md.webp"
              alt="Decoración Amaxoft"
              width={220}
              height={220}
              className="object-contain opacity-70 hidden sm:block"
              style={{ width: "auto", height: "auto", maxWidth: "220px", maxHeight: "220px" }}
            />
          </div>
          <div className="absolute top-16 sm:top-24 right-12 sm:right-24">
            <Image
              src="/optimized/pieza01_md.webp"
              alt="Decoración Amaxoft"
              width={160}
              height={160}
              className="object-contain opacity-50"
              style={{ width: "auto", height: "auto", maxWidth: "160px", maxHeight: "160px" }}
            />
          </div>
        </div>
      </div>

      {/* Pieza central mucho más grande detrás de las tarjetas */}
      <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 opacity-12">
        <Image
          src="/optimized/pieza01_xl.webp"
          alt="Decoración Amaxoft"
          width={400}
          height={400}
          className="object-contain hidden md:block"
          style={{ width: "auto", height: "auto", maxWidth: "400px", maxHeight: "400px" }}
          priority
        />
      </div>
    </div>
  );
};
