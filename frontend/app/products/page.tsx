"use client";

import React from "react";
import { DynamicPageView } from "@/components/dynamic-page/dynamic-page-view";
import { Package } from "lucide-react";

export default function ProductsPage() {
  return (
    <DynamicPageView
      page="products"
      pageTitle="Products Catalog"
      pageDescription="Configure product catalog attributes, custom fields, and unencrypted product image uploads."
      pageIcon={Package}
      badgeText="Dynamic Products"
    />
  );
}
