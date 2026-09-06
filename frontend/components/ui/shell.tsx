"use client";

import React, { useEffect, useState } from "react";
import { AppSidebar } from "@/components/ui/app-sidebar";
import {
  SidebarInset,
  SidebarProvider,
  SidebarTrigger,
} from "@/components/ui/sidebar";
import { Separator } from "@/components/ui/separator";
import { Badge } from "@/components/ui/badge";

interface ShellProps {
  title: string;
  children: React.ReactNode;
}

export default function Shell({ title, children }: ShellProps) {
  const [isBackendHealthy, setIsBackendHealthy] = useState<boolean | null>(null);

  // Send health check request on mount and every 5 minutes (300,000 ms)
  useEffect(() => {
    const pingHealth = async () => {
      try {
        const res = await fetch("/health/", {
          method: "GET",
          headers: { Accept: "application/json" },
        });
        setIsBackendHealthy(res.ok);
      } catch {
        setIsBackendHealthy(false);
      }
    };

    pingHealth();
    const interval = setInterval(pingHealth, 300000); // 5 minutes
    return () => clearInterval(interval);
  }, []);

  return (
    <SidebarProvider>
      <AppSidebar />
      <SidebarInset className="min-h-screen bg-muted/20 flex flex-col">
        {/* Top Header with Sidebar Toggle & Page Title */}
        <header className="sticky top-0 z-30 flex h-14 shrink-0 items-center justify-between gap-2 border-b border-border/70 bg-background/95 px-4 sm:px-6 backdrop-blur-md">
          <div className="flex items-center gap-2 sm:gap-3">
            <SidebarTrigger className="-ml-1" />
            <Separator orientation="vertical" className="h-4" />
            <span className="text-sm font-semibold tracking-tight text-foreground">
              {title}
            </span>
          </div>

          <div className="flex items-center gap-3">
            <Badge
              variant="secondary"
              className="gap-1.5 py-0.5 text-xs font-normal"
              title={
                isBackendHealthy === true
                  ? "Backend connected & database healthy (5-min keepalive active)"
                  : isBackendHealthy === false
                  ? "Backend is offline or cold-starting"
                  : "Checking backend health..."
              }
            >
              <span
                className={`size-1.5 rounded-full ${
                  isBackendHealthy === false
                    ? "bg-amber-500 animate-ping"
                    : "bg-emerald-500 animate-pulse"
                }`}
              />
              <span className="hidden sm:inline">
                {isBackendHealthy === false ? "Connecting Backend" : "Django ERP Live"}
              </span>
              <span className="sm:hidden">
                {isBackendHealthy === false ? "Reconnecting" : "Online"}
              </span>
            </Badge>
          </div>
        </header>

        {/* Page Content */}
        <div className="flex-1 p-3 sm:p-6 lg:p-8 max-w-7xl w-full mx-auto space-y-4 sm:space-y-6 lg:space-y-8">
          {children}
        </div>
      </SidebarInset>
    </SidebarProvider>
  );
}

export { Shell };
