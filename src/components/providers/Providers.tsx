"use client";

import { SessionProvider } from "./SessionProvider";
import { Toaster } from "@/components/ui/sonner";
import { ReactNode } from "react";

interface ProvidersProps {
  children: ReactNode;
}

export function Providers({ children }: ProvidersProps) {
  return (
    <SessionProvider>
      {children}
      <Toaster position="top-right" expand={true} richColors closeButton />
    </SessionProvider>
  );
}

