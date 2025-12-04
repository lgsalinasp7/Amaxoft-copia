"use client";

import React from "react";
import MembershipsManager from "@/components/dashboard/settings/MembershipsManager";
import { ProtectedSettingsPage } from "@/components/dashboard/settings/ProtectedSettingsPage";

export default function MembershipsSettingsPage() {
  return (
    <ProtectedSettingsPage>
      <MembershipsManager />
    </ProtectedSettingsPage>
  );
}

