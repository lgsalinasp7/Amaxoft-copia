"use client";

import React from "react";
import AdvertisementsManager from "@/components/dashboard/settings/AdvertisementsManager";
import { ProtectedSettingsPage } from "@/components/dashboard/settings/ProtectedSettingsPage";

export default function AdvertisementsSettingsPage() {
  return (
    <ProtectedSettingsPage>
      <AdvertisementsManager />
    </ProtectedSettingsPage>
  );
}

