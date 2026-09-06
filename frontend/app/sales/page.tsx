"use client";

import React from "react";
import { DynamicPageView } from "@/components/dynamic-page/dynamic-page-view";
import { TrendingUp } from "lucide-react";

export default function SalesPage() {
  return (
    <DynamicPageView
      page="sales"
      pageTitle="Sales & Invoices"
      pageDescription="Configure sales invoice columns, payment terms, and track customer transactions."
      pageIcon={TrendingUp}
      badgeText="Dynamic Sales"
    />
  );
}
