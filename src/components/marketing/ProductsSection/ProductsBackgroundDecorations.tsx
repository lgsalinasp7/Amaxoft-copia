import React from "react";
import Image from "next/image";

export const ProductsBackgroundDecorations: React.FC = () => {
  return (
    <div className="absolute top-0 left-0 w-full h-full z-0">
      {/* Grupo de cajas en la esquina inferior izquierda */}
      <div className="absolute bottom-0 left-0 opacity-15">
        <div className="relative">
          <Image
            src="/optimized/imagenesCajas_md.webp"
            alt="Decoración de cajas - Productos"
            width={200}
            height={200}
            className="object-contain"
            style={{ width: 'auto', height: 'auto' }}
          />
          <div className="absolute bottom-8 left-8">
            <Image
              src="/optimized/imagenesCajas_sm.webp"
              alt="Decoración de cajas - Productos"
              width={150}
              height={150}
              className="object-contain opacity-60"
              style={{ width: 'auto', height: 'auto' }}
            />
          </div>
          <div className="absolute bottom-16 left-16">
            <Image
              src="/optimized/imagenesCajas_sm.webp"
              alt="Decoración de cajas - Productos"
              width={100}
              height={100}
              className="object-contain opacity-40"
              style={{ width: 'auto', height: 'auto' }}
            />
          </div>
        </div>
      </div>

      {/* Grupo de cajas en la esquina superior derecha */}
      <div className="absolute top-0 right-0 opacity-20">
        <div className="relative">
          <Image
            src="/optimized/imagenesCajas_md.webp"
            alt="Decoración de cajas - Productos"
            width={180}
            height={180}
            className="object-contain"
            style={{ width: 'auto', height: 'auto' }}
          />
          <div className="absolute top-6 right-6">
            <Image
              src="/optimized/imagenesCajas_sm.webp"
              alt="Decoración de cajas - Productos"
              width={120}
              height={120}
              className="object-contain opacity-70"
              style={{ width: 'auto', height: 'auto' }}
            />
          </div>
          <div className="absolute top-12 right-12">
            <Image
              src="/optimized/imagenesCajas_sm.webp"
              alt="Decoración de cajas - Productos"
              width={80}
              height={80}
              className="object-contain opacity-50"
              style={{ width: 'auto', height: 'auto' }}
            />
          </div>
        </div>
      </div>

      {/* Caja central grande detrás de las tarjetas */}
      <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 opacity-10">
        <Image
          src="/optimized/imagenesCajas_lg.webp"
          alt="Decoración de cajas - Productos"
          width={350}
          height={350}
          className="object-contain"
          style={{ width: 'auto', height: 'auto' }}
        />
      </div>

      {/* Grupo de cajas en la esquina superior izquierda */}
      <div className="absolute top-0 left-0 opacity-18">
        <div className="relative">
          <Image
            src="/optimized/imagenesCajas_md.webp"
            alt="Decoración de cajas - Productos"
            width={160}
            height={160}
            className="object-contain"
            style={{ width: 'auto', height: 'auto' }}
          />
          <div className="absolute top-4 left-4">
            <Image
              src="/optimized/imagenesCajas_sm.webp"
              alt="Decoración de cajas - Productos"
              width={100}
              height={100}
              className="object-contain opacity-65"
              style={{ width: 'auto', height: 'auto' }}
            />
          </div>
        </div>
      </div>

      {/* Grupo de cajas en la esquina inferior derecha */}
      <div className="absolute bottom-0 right-0 opacity-16">
        <div className="relative">
          <Image
            src="/optimized/imagenesCajas_md.webp"
            alt="Decoración de cajas - Productos"
            width={140}
            height={140}
            className="object-contain"
            style={{ width: 'auto', height: 'auto' }}
          />
          <div className="absolute bottom-6 right-6">
            <Image
              src="/optimized/imagenesCajas_sm.webp"
              alt="Decoración de cajas - Productos"
              width={90}
              height={90}
              className="object-contain opacity-55"
              style={{ width: 'auto', height: 'auto' }}
            />
          </div>
        </div>
      </div>

      {/* Caja adicional en el centro-derecha para balance */}
      <div className="absolute top-1/3 right-1/4 opacity-12">
        <Image
          src="/optimized/imagenesCajas_sm.webp"
          alt="Decoración de cajas - Productos"
          width={120}
          height={120}
          className="object-contain"
          style={{ width: 'auto', height: 'auto' }}
        />
      </div>
    </div>
  );
};
