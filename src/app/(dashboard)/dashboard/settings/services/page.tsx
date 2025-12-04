"use client";

import React from "react";
import ServicesManager from "@/components/dashboard/settings/ServicesManager";
import { ProtectedSettingsPage } from "@/components/dashboard/settings/ProtectedSettingsPage";

export default function ServicesSettingsPage() {
  return (
    <ProtectedSettingsPage>
      <ServicesManager />
    </ProtectedSettingsPage>
  );
}

