"use client";

import React, { useState } from 'react';
import { User } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { AuthModal } from '@/components/auth/AuthModal';

interface QuotationAuthRequiredProps {
  onAuthSuccess: (userData: any) => void;
}

export const QuotationAuthRequired: React.FC<QuotationAuthRequiredProps> = ({ onAuthSuccess }) => {
  const [showAuthModal, setShowAuthModal] = useState(false);

  return (
    <div className="text-center py-12">
      <User className="w-16 h-16 text-slate-400 mx-auto mb-4" />
      <h3 className="text-xl font-semibold text-slate-800 mb-2">
        Autenticación Requerida
      </h3>
      <p className="text-slate-600 mb-6">
        Necesitas iniciar sesión o registrarte para generar tu cotización
      </p>
      <Button
        onClick={() => setShowAuthModal(true)}
        className="bg-blue-600 hover:bg-blue-700"
      >
        Iniciar Sesión / Registrarse
      </Button>
      
      <AuthModal
        isOpen={showAuthModal}
        onClose={() => setShowAuthModal(false)}
        onSuccess={(userData) => {
          onAuthSuccess(userData);
          setShowAuthModal(false);
        }}
      />
    </div>
  );
};
