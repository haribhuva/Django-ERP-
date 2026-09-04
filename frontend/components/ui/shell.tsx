"use client";

import React from "react";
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
            <Badge variant="secondary" className="gap-1.5 py-0.5 text-xs font-normal">
              <span className="size-1.5 rounded-full bg-emerald-500 animate-pulse" />
              <span className="hidden sm:inline">Django ERP Live</span>
              <span className="sm:hidden">Online</span>
            </Badge>
          </div>
        </header>

        {/* Page Content */}
        <div className="flex-1 p-4 sm:p-6 lg:p-8 max-w-7xl w-full mx-auto space-y-8">
          {children}
        </div>
      </SidebarInset>
    </SidebarProvider>
  );
}

export { Shell };
