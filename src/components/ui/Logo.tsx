"use client";

import React from 'react';
import Image from 'next/image';
import { motion } from 'framer-motion';

interface LogoProps {
  size?: 'small' | 'medium' | 'large';
  className?: string;
  priority?: boolean;
  animated?: boolean;
}

const Logo: React.FC<LogoProps> = ({ 
  size = 'medium', 
  className = '', 
  priority = false,
  animated = false 
}) => {
  const sizes = {
    small: { width: 100, height: 32 },
    medium: { width: 120, height: 45 },
    large: { width: 180, height: 45 }
  };

  const { width, height } = sizes[size];
  const LogoImage = () => (
         <Image
       src="/amasoftLogoRec.svg"
       alt="AMAXOFT IT SOLUTIONS"
       width={width}
       height={height}
       className={`drop-shadow-lg ${className}`}
       style={{ height: 'auto' }}
       priority={priority}
     />
  );

  if (animated) {
    return (
      <motion.div
        whileHover={{
          scale: 1.05,
          rotate: 2
        }}
        transition={{
          duration: 0.3
        }}
      >
        <LogoImage />
      </motion.div>
    );
  }

  return <LogoImage />;
};

export default Logo;
