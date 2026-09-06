"use client";

import React from "react";
import { DynamicPageView } from "@/components/dynamic-page/dynamic-page-view";
import { Boxes } from "lucide-react";

export default function InventoryPage() {
  return (
    <DynamicPageView
      page="inventory"
      pageTitle="Inventory Management"
      pageDescription="Design your inventory table with custom columns, manage stock records, and unencrypted photos."
      pageIcon={Boxes}
      badgeText="Dynamic Inventory"
    />
  );
}
