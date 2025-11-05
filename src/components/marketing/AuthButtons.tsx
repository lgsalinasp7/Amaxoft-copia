'use client';

import React from 'react';
import { motion } from 'framer-motion';
import { LogIn, UserPlus } from 'lucide-react';

interface AuthButtonsProps {
  onLoginClick?: () => void;
  onRegisterClick?: () => void;
  variant?: 'default' | 'compact' | 'inline';
  className?: string;
}

export default function AuthButtons({ 
  onLoginClick, 
  onRegisterClick, 
  variant = 'default',
  className = ''
}: AuthButtonsProps) {
  if (variant === 'compact') {
    return (
      <div className={`flex items-center space-x-3 ${className}`}>
        <motion.button
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.95 }}
          onClick={onRegisterClick}
          className="px-4 py-2 text-sm font-medium text-amaxoft-blue border border-amaxoft-blue rounded-lg hover:bg-amaxoft-blue hover:text-white transition-all duration-300"
        >
          <UserPlus className="w-4 h-4 mr-2 inline" />
          Registrarse
        </motion.button>
        
        <motion.button
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.95 }}
          onClick={onLoginClick}
          className="px-4 py-2 text-sm font-bold text-white bg-amaxoft-blue rounded-lg hover:bg-amaxoft-blue-dark transition-all duration-300 shadow-md hover:shadow-lg"
        >
          <LogIn className="w-4 h-4 mr-2 inline" />
          Iniciar Sesión
        </motion.button>
      </div>
    );
  }

  if (variant === 'inline') {
    return (
      <div className={`flex items-center space-x-2 ${className}`}>
        <motion.button
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.95 }}
          onClick={onRegisterClick}
          className="text-amaxoft-blue hover:text-amaxoft-blue-dark font-medium transition-colors"
        >
          Registrarse
        </motion.button>
        <span className="text-gray-400">|</span>
        <motion.button
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.95 }}
          onClick={onLoginClick}
          className="text-amaxoft-blue hover:text-amaxoft-blue-dark font-medium transition-colors"
        >
          Iniciar Sesión
        </motion.button>
      </div>
    );
  }

  // Default variant
  return (
    <div className={`flex flex-col sm:flex-row items-center space-y-3 sm:space-y-0 sm:space-x-4 ${className}`}>
      <motion.button
        whileHover={{ scale: 1.05, y: -2 }}
        whileTap={{ scale: 0.95 }}
        onClick={onRegisterClick}
        className="w-full sm:w-auto px-8 py-3 rounded-2xl font-semibold text-amaxoft-blue border-2 border-amaxoft-blue hover:bg-amaxoft-blue hover:text-white transition-all duration-300 shadow-md hover:shadow-lg"
      >
        <UserPlus className="w-5 h-5 mr-2 inline" />
        Crear Cuenta
      </motion.button>
      
      <motion.button
        whileHover={{ scale: 1.05, y: -2 }}
        whileTap={{ scale: 0.95 }}
        onClick={onLoginClick}
        className="w-full sm:w-auto relative px-8 py-3 rounded-2xl font-bold text-white transition-all shadow-lg hover:shadow-xl amaxoft-gradient-primary overflow-hidden group"
      >
        <motion.div 
          className="absolute inset-0 amaxoft-gradient-secondary" 
          initial={{ x: '-100%' }} 
          whileHover={{ x: 0 }} 
          transition={{ duration: 0.3 }} 
        />
        <span className="relative z-10 flex items-center justify-center">
          <LogIn className="w-5 h-5 mr-2" />
          Iniciar Sesión
        </span>
      </motion.button>
    </div>
  );
}
