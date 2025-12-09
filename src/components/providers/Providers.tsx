"use client";

import { SessionProvider } from "./SessionProvider";
import { Toaster } from "@/components/ui/sonner";
import { LanguageAttribute } from "./LanguageAttribute";
import { I18nProvider } from "@/providers/I18nProvider";
import { ReactNode } from "react";

interface ProvidersProps {
  children: ReactNode;
}

export function Providers({ children }: ProvidersProps) {
  return (
    <I18nProvider>
      <SessionProvider>
        <LanguageAttribute />
        {children}
        <Toaster position="top-right" expand={true} richColors closeButton />
      </SessionProvider>
    </I18nProvider>
  );
}
