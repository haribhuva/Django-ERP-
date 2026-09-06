"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { Shell } from "@/components/ui/shell";
import {
  Card,
  CardHeader,
  CardTitle,
  CardDescription,
  CardContent,
  CardFooter,
} from "@/components/ui/card";
import {
  Table,
  TableHeader,
  TableBody,
  TableHead,
  TableRow,
  TableCell,
} from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import { Spinner } from "@/components/ui/spinner";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import {
  DollarSign,
  Package,
  ShoppingCart,
  AlertTriangle,
  ArrowUpRight,
  TrendingUp,
  Boxes,
  Truck,
  PlusCircle,
  RefreshCw,
  Clock,
  CheckCircle2,
} from "lucide-react";

interface DashboardStats {
  inventoryCount: number;
  totalValuation: number;
  lowStockCount: number;
  outOfStockCount: number;
  orderCount: number;
}

interface InventoryItem {
  id: number;
  name: string;
  sku: string;
  stock: number;
  status: string;
}

interface OrderItem {
  id: number;
  orderNumber: string;
  customerName: string;
  status: string;
  totalAmount: number;
  itemCount: number;
  orderDate: string;
}

export default function Homepage() {
  const [stats, setStats] = useState<DashboardStats>({
    inventoryCount: 0,
    totalValuation: 0,
    lowStockCount: 0,
    outOfStockCount: 0,
    orderCount: 0,
  });

  const [featuredInventory, setFeaturedInventory] = useState<InventoryItem[]>([]);
  const [recentOrders, setRecentOrders] = useState<OrderItem[]>([]);

  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [errorMsg, setErrorMsg] = useState<string>("");

  const fetchDashboardData = async () => {
    try {
      setIsLoading(true);
      setErrorMsg("");
      const res = await fetch("/api/dashboard/", {
        method: "GET",
        headers: { "Content-Type": "application/json", Accept: "application/json" },
      });
      const contentType = res.headers.get("content-type");
      if (res.ok && contentType && contentType.includes("application/json")) {
        const data = await res.json();
        if (data.stats) {
          setStats(data.stats);
        }
        setFeaturedInventory(data.featuredInventory || data.recentProducts || []);
        setRecentOrders(data.recentOrders || []);
      }
    } catch (err) {
      console.warn("Unable to fetch backend dashboard data:", err);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const getOrderStatusBadge = (status: string) => {
    switch (status) {
      case "Delivered":
        return <Badge className="bg-emerald-500/15 text-emerald-700 hover:bg-emerald-500/25 border-emerald-500/20">Delivered</Badge>;
      case "Shipped":
        return <Badge className="bg-blue-500/15 text-blue-700 hover:bg-blue-500/25 border-blue-500/20">Shipped</Badge>;
      case "Confirmed":
        return <Badge className="bg-amber-500/15 text-amber-700 hover:bg-amber-500/25 border-amber-500/20">Confirmed</Badge>;
      case "Cancelled":
        return <Badge variant="destructive">Cancelled</Badge>;
      default:
        return <Badge variant="secondary">Pending</Badge>;
    }
  };

  const getStockStatusBadge = (status: string) => {
    switch (status) {
      case "In Stock":
        return <Badge className="bg-emerald-500/15 text-emerald-700 hover:bg-emerald-500/25 border-emerald-500/20">In Stock</Badge>;
      case "Low Stock":
        return <Badge className="bg-amber-500/15 text-amber-700 hover:bg-amber-500/25 border-amber-500/20">Low Stock</Badge>;
      default:
        return <Badge variant="destructive">Out of Stock</Badge>;
    }
  };

  return (
    <Shell title="Dashboard Overview">
        {/* Welcome & Quick Action Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-foreground">
              Enterprise Dashboard
            </h1>
            <p className="text-sm text-muted-foreground mt-1">
              Live operational monitoring for Inventory, Sales, Procurement, and Orders.
            </p>
          </div>

          <div className="flex items-center gap-2">
            <Button
              variant="outline"
              size="sm"
              onClick={fetchDashboardData}
              disabled={isLoading}
              className="gap-1.5"
            >
              {isLoading ? <Spinner className="size-3.5" /> : <RefreshCw className="size-3.5" />}
              <span>Sync</span>
            </Button>

            <Link href="/orders">
              <Button size="sm" className="gap-1.5 shadow-xs">
                <PlusCircle className="size-3.5" />
                <span>New Order</span>
              </Button>
            </Link>
          </div>
        </div>

        {errorMsg && (
          <Alert variant="destructive">
            <AlertTriangle className="size-4" />
            <AlertTitle>Connection Notice</AlertTitle>
            <AlertDescription>{errorMsg}</AlertDescription>
          </Alert>
        )}

        {/* 4 Main KPI Cards */}
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <Card className="border-border/60 shadow-xs hover:shadow-sm transition-shadow">
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-xs font-semibold uppercase text-muted-foreground tracking-wider">
                Total Valuation
              </CardTitle>
              <div className="p-2 bg-primary/10 text-primary rounded-xl">
                <DollarSign className="size-4" />
              </div>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold tracking-tight">
                ${Number(stats.totalValuation || 0).toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
              </div>
              <p className="text-xs text-muted-foreground mt-1 flex items-center gap-1">
                <TrendingUp className="size-3 text-emerald-600" />
                <span className="text-emerald-600 font-medium">+8.4%</span> this quarter
              </p>
            </CardContent>
          </Card>

          <Card className="border-border/60 shadow-xs hover:shadow-sm transition-shadow">
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-xs font-semibold uppercase text-muted-foreground tracking-wider">
                Active Orders
              </CardTitle>
              <div className="p-2 bg-blue-500/10 text-blue-600 rounded-xl">
                <ShoppingCart className="size-4" />
              </div>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold tracking-tight">
                {stats.orderCount}
              </div>
              <p className="text-xs text-muted-foreground mt-1 flex items-center gap-1">
                <Clock className="size-3 text-blue-600" />
                <span>4 orders pending fulfillment</span>
              </p>
            </CardContent>
          </Card>

          <Card className="border-border/60 shadow-xs hover:shadow-sm transition-shadow">
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-xs font-semibold uppercase text-muted-foreground tracking-wider">
                Total Stock SKUs
              </CardTitle>
              <div className="p-2 bg-amber-500/10 text-amber-600 rounded-xl">
                <Package className="size-4" />
              </div>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold tracking-tight">
                {stats.inventoryCount}
              </div>
              <p className="text-xs text-muted-foreground mt-1 flex items-center gap-1">
                <CheckCircle2 className="size-3 text-emerald-600" />
                <span>Active products registered</span>
              </p>
            </CardContent>
          </Card>

          <Card className="border-border/60 shadow-xs hover:shadow-sm transition-shadow">
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-xs font-semibold uppercase text-muted-foreground tracking-wider">
                Stock Attention
              </CardTitle>
              <div className="p-2 bg-destructive/10 text-destructive rounded-xl">
                <AlertTriangle className="size-4" />
              </div>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold tracking-tight text-destructive">
                {(stats.lowStockCount || 0) + (stats.outOfStockCount || 0)}
              </div>
              <p className="text-xs text-muted-foreground mt-1">
                {stats.lowStockCount || 0} low stock, {stats.outOfStockCount || 0} out of stock
              </p>
            </CardContent>
          </Card>
        </div>

        {/* Quick Module Navigation Hub */}
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <Link href="/inventory" className="group">
            <Card className="border-border/60 h-full p-4 hover:border-primary/50 transition-all cursor-pointer">
              <div className="flex items-center justify-between mb-3">
                <div className="p-2.5 rounded-xl bg-primary/10 text-primary group-hover:bg-primary group-hover:text-primary-foreground transition-colors">
                  <Boxes className="size-5" />
                </div>
                <ArrowUpRight className="size-4 text-muted-foreground group-hover:text-foreground transition-colors" />
              </div>
              <h3 className="font-semibold text-base text-foreground">Inventory Catalog</h3>
              <p className="text-xs text-muted-foreground mt-1">Manage SKU levels, reorder points, and category stocks.</p>
            </Card>
          </Link>

          <Link href="/orders" className="group">
            <Card className="border-border/60 h-full p-4 hover:border-primary/50 transition-all cursor-pointer">
              <div className="flex items-center justify-between mb-3">
                <div className="p-2.5 rounded-xl bg-blue-500/10 text-blue-600 group-hover:bg-blue-600 group-hover:text-white transition-colors">
                  <ShoppingCart className="size-5" />
                </div>
                <ArrowUpRight className="size-4 text-muted-foreground group-hover:text-foreground transition-colors" />
              </div>
              <h3 className="font-semibold text-base text-foreground">Customer Orders</h3>
              <p className="text-xs text-muted-foreground mt-1">Track pending orders, delivery states, and invoices.</p>
            </Card>
          </Link>

          <Link href="/procurement" className="group">
            <Card className="border-border/60 h-full p-4 hover:border-primary/50 transition-all cursor-pointer">
              <div className="flex items-center justify-between mb-3">
                <div className="p-2.5 rounded-xl bg-amber-500/10 text-amber-600 group-hover:bg-amber-600 group-hover:text-white transition-colors">
                  <Truck className="size-5" />
                </div>
                <ArrowUpRight className="size-4 text-muted-foreground group-hover:text-foreground transition-colors" />
              </div>
              <h3 className="font-semibold text-base text-foreground">Procurement & POs</h3>
              <p className="text-xs text-muted-foreground mt-1">Supplier purchase orders, restock workflows, and vendor receipts.</p>
            </Card>
          </Link>

          <Link href="/sales" className="group">
            <Card className="border-border/60 h-full p-4 hover:border-primary/50 transition-all cursor-pointer">
              <div className="flex items-center justify-between mb-3">
                <div className="p-2.5 rounded-xl bg-emerald-500/10 text-emerald-600 group-hover:bg-emerald-600 group-hover:text-white transition-colors">
                  <TrendingUp className="size-5" />
                </div>
                <ArrowUpRight className="size-4 text-muted-foreground group-hover:text-foreground transition-colors" />
              </div>
              <h3 className="font-semibold text-base text-foreground">Sales & Invoicing</h3>
              <p className="text-xs text-muted-foreground mt-1">Commercial revenue, customer receipts, and financial metrics.</p>
            </Card>
          </Link>
        </div>

        {/* Tabbed Operations Table: Recent Orders & Stock Watchlist */}
        <Card className="border-border/60 shadow-xs">
          <CardHeader className="pb-3">
            <Tabs defaultValue="orders" className="w-full">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div>
                  <CardTitle className="text-lg font-bold">Operational Activity</CardTitle>
                  <CardDescription className="text-xs">Real-time status updates across active operations</CardDescription>
                </div>

                <TabsList>
                  <TabsTrigger value="orders" className="text-xs">Recent Orders</TabsTrigger>
                  <TabsTrigger value="inventory" className="text-xs">Critical Stock Items</TabsTrigger>
                </TabsList>
              </div>

              <div className="mt-4">
                <TabsContent value="orders">
                  <div className="rounded-xl border border-border/50 overflow-hidden">
                    <Table>
                      <TableHeader className="bg-muted/40">
                        <TableRow>
                          <TableHead className="font-semibold">Order Number</TableHead>
                          <TableHead className="font-semibold">Customer</TableHead>
                          <TableHead className="font-semibold">Items</TableHead>
                          <TableHead className="font-semibold">Total Amount</TableHead>
                          <TableHead className="font-semibold">Status</TableHead>
                          <TableHead className="text-right font-semibold">Action</TableHead>
                        </TableRow>
                      </TableHeader>
                      <TableBody>
                        {isLoading ? (
                          <TableRow>
                            <TableCell colSpan={6} className="text-center py-10 text-muted-foreground">
                              <div className="flex items-center justify-center gap-2">
                                <Spinner className="size-4 animate-spin text-primary" />
                                <span>Loading recent orders...</span>
                              </div>
                            </TableCell>
                          </TableRow>
                        ) : recentOrders.length === 0 ? (
                          <TableRow>
                            <TableCell colSpan={6} className="text-center py-8 text-muted-foreground">
                              No customer orders recorded yet.
                            </TableCell>
                          </TableRow>
                        ) : (
                          recentOrders.map((order) => (
                            <TableRow key={order.id} className="hover:bg-muted/40 transition-colors">
                              <TableCell className="font-medium text-primary">
                                {order.orderNumber}
                              </TableCell>
                              <TableCell className="font-medium">{order.customerName}</TableCell>
                              <TableCell>{order.itemCount} units</TableCell>
                              <TableCell className="font-semibold">
                                ${Number(order.totalAmount).toLocaleString("en-US", { minimumFractionDigits: 2 })}
                              </TableCell>
                              <TableCell>{getOrderStatusBadge(order.status)}</TableCell>
                              <TableCell className="text-right">
                                <Link href="/orders">
                                  <Button variant="ghost" size="xs">
                                    View
                                  </Button>
                                </Link>
                              </TableCell>
                            </TableRow>
                          ))
                        )}
                      </TableBody>
                    </Table>
                  </div>
                </TabsContent>

                <TabsContent value="inventory">
                  <div className="rounded-xl border border-border/50 overflow-hidden">
                    <Table>
                      <TableHeader className="bg-muted/40">
                        <TableRow>
                          <TableHead className="font-semibold">SKU</TableHead>
                          <TableHead className="font-semibold">Product Name</TableHead>
                          <TableHead className="font-semibold">In Stock</TableHead>
                          <TableHead className="font-semibold">Status</TableHead>
                          <TableHead className="text-right font-semibold">Action</TableHead>
                        </TableRow>
                      </TableHeader>
                      <TableBody>
                        {isLoading ? (
                          <TableRow>
                            <TableCell colSpan={5} className="text-center py-10 text-muted-foreground">
                              <div className="flex items-center justify-center gap-2">
                                <Spinner className="size-4 animate-spin text-primary" />
                                <span>Loading inventory items...</span>
                              </div>
                            </TableCell>
                          </TableRow>
                        ) : featuredInventory.length === 0 ? (
                          <TableRow>
                            <TableCell colSpan={5} className="text-center py-8 text-muted-foreground">
                              No inventory products registered yet.
                            </TableCell>
                          </TableRow>
                        ) : (
                          featuredInventory.map((item) => (
                            <TableRow key={item.id} className="hover:bg-muted/40 transition-colors">
                              <TableCell className="font-mono text-xs font-semibold">{item.sku}</TableCell>
                              <TableCell className="font-medium">{item.name}</TableCell>
                              <TableCell className="font-semibold">{item.stock} units</TableCell>
                              <TableCell>{getStockStatusBadge(item.status)}</TableCell>
                              <TableCell className="text-right">
                                <Link href="/inventory">
                                  <Button variant="ghost" size="xs">
                                    Restock
                                  </Button>
                                </Link>
                              </TableCell>
                            </TableRow>
                          ))
                        )}
                      </TableBody>
                    </Table>
                  </div>
                </TabsContent>
              </div>
            </Tabs>
          </CardHeader>
        </Card>
    </Shell>
  );
}
