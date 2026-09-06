"use client";

import React from "react";
import { DynamicPageView } from "@/components/dynamic-page/dynamic-page-view";
import { ShoppingCart } from "lucide-react";

export default function OrdersPage() {
  return (
    <DynamicPageView
      page="orders"
      pageTitle="Orders Management"
      pageDescription="Design order processing columns, manage customer orders, and configure custom order dialogs."
      pageIcon={ShoppingCart}
      badgeText="Dynamic Orders"
    />
  );
}
