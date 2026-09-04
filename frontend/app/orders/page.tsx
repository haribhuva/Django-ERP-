"use client";

import React, { useEffect, useState } from "react";
import { Shell } from "@/components/ui/shell";
import {
  Card,
  CardHeader,
  CardTitle,
  CardDescription,
  CardContent,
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
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
  DialogTrigger,
  DialogClose,
} from "@/components/ui/dialog";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Alert, AlertTitle, AlertDescription } from "@/components/ui/alert";
import { Spinner } from "@/components/ui/spinner";
import {
  ShoppingCart,
  Plus,
  Search,
  MoreHorizontal,
  DollarSign,
  Clock,
  CheckCircle2,
  Truck,
  RefreshCw,
} from "lucide-react";

interface Order {
  id: number;
  orderNumber: string;
  customerName: string;
  status: "Pending" | "Confirmed" | "Shipped" | "Delivered" | "Cancelled";
  totalAmount: number;
  itemCount: number;
  orderDate: string;
}

const INITIAL_ORDERS: Order[] = [
  {
    id: 1,
    orderNumber: "ORD-2026-0891",
    customerName: "AeroTech Dynamics Ltd",
    status: "Confirmed",
    totalAmount: 14250.0,
    itemCount: 8,
    orderDate: new Date().toISOString(),
  },
  {
    id: 2,
    orderNumber: "ORD-2026-0890",
    customerName: "Global Matrix Logistics",
    status: "Shipped",
    totalAmount: 8930.5,
    itemCount: 14,
    orderDate: new Date(Date.now() - 86400000).toISOString(),
  },
  {
    id: 3,
    orderNumber: "ORD-2026-0889",
    customerName: "Nexis Heavy Machinery",
    status: "Delivered",
    totalAmount: 22400.0,
    itemCount: 3,
    orderDate: new Date(Date.now() - 172800000).toISOString(),
  },
  {
    id: 4,
    orderNumber: "ORD-2026-0888",
    customerName: "Vanguard Infra Systems",
    status: "Pending",
    totalAmount: 5120.0,
    itemCount: 5,
    orderDate: new Date(Date.now() - 259200000).toISOString(),
  },
  {
    id: 5,
    orderNumber: "ORD-2026-0887",
    customerName: "Precision Dynamics Corp",
    status: "Confirmed",
    totalAmount: 9780.0,
    itemCount: 11,
    orderDate: new Date(Date.now() - 345600000).toISOString(),
  },
  {
    id: 6,
    orderNumber: "ORD-2026-0886",
    customerName: "Apex Manufacturing Inc",
    status: "Delivered",
    totalAmount: 31200.0,
    itemCount: 20,
    orderDate: new Date(Date.now() - 432000000).toISOString(),
  },
];

export default function OrdersPage() {
  const [orders, setOrders] = useState<Order[]>(INITIAL_ORDERS);
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [isLoading, setIsLoading] = useState(false);
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [alertInfo, setAlertInfo] = useState<{ type: "success" | "destructive"; msg: string } | null>(null);

  // New Order Form
  const [formData, setFormData] = useState({
    orderNumber: `ORD-2026-089${Math.floor(Math.random() * 90 + 10)}`,
    customerName: "",
    status: "Pending",
    totalAmount: "1250.00",
    itemCount: "4",
  });

  const fetchOrders = async () => {
    try {
      setIsLoading(true);
      const res = await fetch("/orders/", {
        method: "GET",
        headers: { "Content-Type": "application/json", Accept: "application/json" },
      });
      const contentType = res.headers.get("content-type");
      if (res.ok && contentType && contentType.includes("application/json")) {
        const data = await res.json();
        if (data.orders && data.orders.length > 0) {
          setOrders(data.orders);
        }
      } else if (!res.ok) {
        console.warn("Orders backend returned status", res.status, "- maintaining local state");
      }
    } catch (err) {
      console.warn("Orders backend offline, showing local fallback state:", err);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchOrders();
  }, []);

  const handleCreateOrder = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.orderNumber || !formData.customerName) return;

    const payload = {
      orderNumber: formData.orderNumber,
      customerName: formData.customerName,
      status: formData.status as Order["status"],
      totalAmount: parseFloat(formData.totalAmount) || 0,
      itemCount: parseInt(formData.itemCount) || 1,
    };

    try {
      const res = await fetch("/orders/", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      if (res.ok) {
        const data = await res.json();
        setOrders((prev) => [data.order, ...prev]);
        setAlertInfo({ type: "success", msg: `Order ${payload.orderNumber} placed successfully!` });
      } else {
        const newOrder: Order = {
          id: Date.now(),
          ...payload,
          orderDate: new Date().toISOString(),
        };
        setOrders((prev) => [newOrder, ...prev]);
        setAlertInfo({ type: "success", msg: `Order ${payload.orderNumber} registered.` });
      }
    } catch {
      const newOrder: Order = {
        id: Date.now(),
        ...payload,
        orderDate: new Date().toISOString(),
      };
      setOrders((prev) => [newOrder, ...prev]);
      setAlertInfo({ type: "success", msg: `Order ${payload.orderNumber} registered.` });
    } finally {
      setIsDialogOpen(false);
      setFormData({
        orderNumber: `ORD-2026-089${Math.floor(Math.random() * 90 + 10)}`,
        customerName: "",
        status: "Pending",
        totalAmount: "1250.00",
        itemCount: "4",
      });
    }
  };

  const updateOrderStatus = (id: number, newStatus: Order["status"]) => {
    setOrders((prev) =>
      prev.map((ord) => (ord.id === id ? { ...ord, status: newStatus } : ord))
    );
    setAlertInfo({ type: "success", msg: `Order status updated to ${newStatus}.` });
  };

  const filteredOrders = orders.filter((order) => {
    const matchesSearch =
      order.orderNumber.toLowerCase().includes(searchQuery.toLowerCase()) ||
      order.customerName.toLowerCase().includes(searchQuery.toLowerCase());

    const matchesStatus =
      statusFilter === "all" || order.status.toLowerCase() === statusFilter.toLowerCase();

    return matchesSearch && matchesStatus;
  });

  const totalRevenue = orders.reduce((acc, curr) => acc + curr.totalAmount, 0);
  const pendingCount = orders.filter((o) => o.status === "Pending").length;
  const deliveredCount = orders.filter((o) => o.status === "Delivered").length;

  const renderStatusBadge = (status: string) => {
    switch (status) {
      case "Delivered":
        return <Badge className="bg-emerald-500/15 text-emerald-700 border-emerald-500/20">Delivered</Badge>;
      case "Shipped":
        return <Badge className="bg-blue-500/15 text-blue-700 border-blue-500/20">Shipped</Badge>;
      case "Confirmed":
        return <Badge className="bg-amber-500/15 text-amber-700 border-amber-500/20">Confirmed</Badge>;
      case "Cancelled":
        return <Badge variant="destructive">Cancelled</Badge>;
      default:
        return <Badge variant="secondary">Pending</Badge>;
    }
  };

  return (
    <Shell title="Customer Orders">
        {/* Page Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2">
              <ShoppingCart className="size-6 text-primary" />
              <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-foreground">
                Customer Orders
              </h1>
            </div>
            <p className="text-sm text-muted-foreground mt-1">
              Fulfillment tracking, invoice amounts, status progression, and customer orders.
            </p>
          </div>

          <div className="flex items-center gap-2">
            <Button
              variant="outline"
              size="sm"
              onClick={fetchOrders}
              disabled={isLoading}
              className="gap-1.5"
            >
              {isLoading ? <Spinner className="size-3.5" /> : <RefreshCw className="size-3.5" />}
              <span>Sync</span>
            </Button>

            <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
              <DialogTrigger render={
                <Button size="sm" className="gap-1.5 shadow-xs">
                  <Plus className="size-4" />
                  <span>Create Order</span>
                </Button>
              } />
              <DialogContent className="sm:max-w-md">
                <DialogHeader>
                  <DialogTitle>Register Customer Order</DialogTitle>
                  <DialogDescription>
                    Record a new sales order with line item quantities and total billing value.
                  </DialogDescription>
                </DialogHeader>

                <form onSubmit={handleCreateOrder} className="space-y-4 py-2">
                  <div className="space-y-1.5">
                    <Label htmlFor="orderNumber">Order Identifier</Label>
                    <Input
                      id="orderNumber"
                      value={formData.orderNumber}
                      onChange={(e) => setFormData({ ...formData, orderNumber: e.target.value })}
                      required
                    />
                  </div>

                  <div className="space-y-1.5">
                    <Label htmlFor="customer">Customer / Enterprise Name</Label>
                    <Input
                      id="customer"
                      placeholder="e.g. Apex Manufacturing Inc"
                      value={formData.customerName}
                      onChange={(e) => setFormData({ ...formData, customerName: e.target.value })}
                      required
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-3">
                    <div className="space-y-1.5">
                      <Label htmlFor="itemCount">Item Units Count</Label>
                      <Input
                        id="itemCount"
                        type="number"
                        min="1"
                        value={formData.itemCount}
                        onChange={(e) => setFormData({ ...formData, itemCount: e.target.value })}
                        required
                      />
                    </div>
                    <div className="space-y-1.5">
                      <Label htmlFor="amount">Total Amount ($)</Label>
                      <Input
                        id="amount"
                        type="number"
                        step="0.01"
                        min="0"
                        value={formData.totalAmount}
                        onChange={(e) => setFormData({ ...formData, totalAmount: e.target.value })}
                        required
                      />
                    </div>
                  </div>

                  <div className="space-y-1.5">
                    <Label htmlFor="status">Initial Status</Label>
                    <Select
                      value={formData.status}
                      onValueChange={(val) => val && setFormData({ ...formData, status: val })}
                    >
                      <SelectTrigger id="status">
                        <SelectValue placeholder="Status" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="Pending">Pending</SelectItem>
                        <SelectItem value="Confirmed">Confirmed</SelectItem>
                        <SelectItem value="Shipped">Shipped</SelectItem>
                        <SelectItem value="Delivered">Delivered</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>

                  <DialogFooter className="pt-3">
                    <DialogClose render={<Button variant="outline" type="button">Cancel</Button>} />
                    <Button type="submit">Confirm Order</Button>
                  </DialogFooter>
                </form>
              </DialogContent>
            </Dialog>
          </div>
        </div>

        {alertInfo && (
          <Alert
            variant={alertInfo.type === "destructive" ? "destructive" : "default"}
            className={alertInfo.type === "success" ? "border-emerald-500/30 text-emerald-700 bg-emerald-50/50" : ""}
          >
            <AlertTitle>Notification</AlertTitle>
            <AlertDescription>{alertInfo.msg}</AlertDescription>
          </Alert>
        )}

        {/* Orders KPI Metric Cards */}
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <Card className="border-border/60 shadow-xs">
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-xs font-semibold uppercase text-muted-foreground tracking-wider">
                Total Orders
              </CardTitle>
              <ShoppingCart className="size-4 text-primary" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold tracking-tight">{orders.length}</div>
              <p className="text-xs text-muted-foreground mt-1">Recorded commercial orders</p>
            </CardContent>
          </Card>

          <Card className="border-border/60 shadow-xs">
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-xs font-semibold uppercase text-muted-foreground tracking-wider">
                Total Order Volume
              </CardTitle>
              <DollarSign className="size-4 text-emerald-600" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold tracking-tight">
                ${totalRevenue.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
              </div>
              <p className="text-xs text-muted-foreground mt-1">Gross sales order value</p>
            </CardContent>
          </Card>

          <Card className="border-border/60 shadow-xs">
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-xs font-semibold uppercase text-muted-foreground tracking-wider">
                Pending Action
              </CardTitle>
              <Clock className="size-4 text-amber-600" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold tracking-tight text-amber-600">{pendingCount}</div>
              <p className="text-xs text-muted-foreground mt-1">Awaiting dispatch confirmation</p>
            </CardContent>
          </Card>

          <Card className="border-border/60 shadow-xs">
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-xs font-semibold uppercase text-muted-foreground tracking-wider">
                Fulfilled Orders
              </CardTitle>
              <CheckCircle2 className="size-4 text-emerald-600" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold tracking-tight text-emerald-600">{deliveredCount}</div>
              <p className="text-xs text-muted-foreground mt-1">Successfully delivered</p>
            </CardContent>
          </Card>
        </div>

        {/* Order Table with Filters */}
        <Card className="border-border/60 shadow-xs">
          <CardHeader className="pb-4">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
              <div className="relative flex-1">
                <Search className="absolute left-2.5 top-2.5 size-4 text-muted-foreground" />
                <Input
                  placeholder="Search by order number or customer name..."
                  className="pl-8 text-sm"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                />
              </div>

              <Tabs value={statusFilter} onValueChange={setStatusFilter}>
                <TabsList>
                  <TabsTrigger value="all" className="text-xs">All ({orders.length})</TabsTrigger>
                  <TabsTrigger value="pending" className="text-xs">Pending</TabsTrigger>
                  <TabsTrigger value="confirmed" className="text-xs">Confirmed</TabsTrigger>
                  <TabsTrigger value="shipped" className="text-xs">Shipped</TabsTrigger>
                  <TabsTrigger value="delivered" className="text-xs">Delivered</TabsTrigger>
                </TabsList>
              </Tabs>
            </div>
          </CardHeader>

          <CardContent className="p-0">
            <div className="rounded-b-2xl border-t border-border/50 overflow-x-auto">
              <Table>
                <TableHeader className="bg-muted/30">
                  <TableRow>
                    <TableHead className="font-semibold">Order Number</TableHead>
                    <TableHead className="font-semibold">Customer</TableHead>
                    <TableHead className="font-semibold">Items Count</TableHead>
                    <TableHead className="font-semibold">Order Date</TableHead>
                    <TableHead className="font-semibold">Total Amount</TableHead>
                    <TableHead className="font-semibold">Status</TableHead>
                    <TableHead className="text-right font-semibold">Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filteredOrders.length === 0 ? (
                    <TableRow>
                      <TableCell colSpan={7} className="text-center py-12 text-muted-foreground">
                        No orders match the selected filters.
                      </TableCell>
                    </TableRow>
                  ) : (
                    filteredOrders.map((order) => (
                      <TableRow key={order.id} className="hover:bg-muted/30 transition-colors">
                        <TableCell className="font-mono text-xs font-semibold text-primary">
                          {order.orderNumber}
                        </TableCell>
                        <TableCell className="font-medium">{order.customerName}</TableCell>
                        <TableCell>{order.itemCount} units</TableCell>
                        <TableCell className="text-xs text-muted-foreground">
                          {new Date(order.orderDate).toLocaleDateString(undefined, {
                            year: "numeric",
                            month: "short",
                            day: "numeric",
                          })}
                        </TableCell>
                        <TableCell className="font-semibold">
                          ${Number(order.totalAmount).toLocaleString(undefined, { minimumFractionDigits: 2 })}
                        </TableCell>
                        <TableCell>{renderStatusBadge(order.status)}</TableCell>
                        <TableCell className="text-right">
                          <DropdownMenu>
                            <DropdownMenuTrigger render={
                              <Button variant="ghost" size="icon-sm">
                                <MoreHorizontal className="size-4" />
                                <span className="sr-only">Actions</span>
                              </Button>
                            } />
                            <DropdownMenuContent align="end">
                              <DropdownMenuItem
                                onClick={() => updateOrderStatus(order.id, "Confirmed")}
                                className="cursor-pointer gap-2"
                              >
                                <CheckCircle2 className="size-3.5 text-amber-600" />
                                <span>Mark Confirmed</span>
                              </DropdownMenuItem>
                              <DropdownMenuItem
                                onClick={() => updateOrderStatus(order.id, "Shipped")}
                                className="cursor-pointer gap-2"
                              >
                                <Truck className="size-3.5 text-blue-600" />
                                <span>Mark Shipped</span>
                              </DropdownMenuItem>
                              <DropdownMenuItem
                                onClick={() => updateOrderStatus(order.id, "Delivered")}
                                className="cursor-pointer gap-2"
                              >
                                <CheckCircle2 className="size-3.5 text-emerald-600" />
                                <span>Mark Delivered</span>
                              </DropdownMenuItem>
                              <DropdownMenuSeparator />
                              <DropdownMenuItem
                                onClick={() => setOrders((prev) => prev.filter((o) => o.id !== order.id))}
                                className="cursor-pointer text-destructive focus:text-destructive"
                              >
                                Remove Order
                              </DropdownMenuItem>
                            </DropdownMenuContent>
                          </DropdownMenu>
                        </TableCell>
                      </TableRow>
                    ))
                  )}
                </TableBody>
              </Table>
            </div>
          </CardContent>
        </Card>
    </Shell>
  );
}
