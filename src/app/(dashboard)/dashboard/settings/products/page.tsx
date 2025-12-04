"use client";

import React from "react";
import ProductsManager from "@/components/dashboard/settings/ProductsManager";
import { ProtectedSettingsPage } from "@/components/dashboard/settings/ProtectedSettingsPage";

export default function ProductsSettingsPage() {
  return (
    <ProtectedSettingsPage>
      <ProductsManager />
    </ProtectedSettingsPage>
  );
}

