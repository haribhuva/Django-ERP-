"use client";

import React from "react";
import { DynamicPageView } from "@/components/dynamic-page/dynamic-page-view";
import { Truck } from "lucide-react";

export default function ProcurementPage() {
  return (
    <DynamicPageView
      page="procurement"
      pageTitle="Procurement & Vendors"
      pageDescription="Configure purchase order columns, vendor details, and procurement status tracking."
      pageIcon={Truck}
      badgeText="Dynamic Procurement"
    />
  );
}
