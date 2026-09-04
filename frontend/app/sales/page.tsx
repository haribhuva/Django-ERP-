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
  TrendingUp,
  Plus,
  Search,
  MoreHorizontal,
  DollarSign,
  Clock,
  CheckCircle2,
  Receipt,
  CreditCard,
  RefreshCw,
} from "lucide-react";

interface SaleInvoice {
  id: number;
  invoiceNumber: string;
  clientName: string;
  itemsDescription: string;
  amount: number;
  paymentStatus: "Paid" | "Pending" | "Refunded";
  paymentMethod: string;
  invoiceDate: string;
}

const INITIAL_SALES: SaleInvoice[] = [
  {
    id: 1,
    invoiceNumber: "INV-2026-1082",
    clientName: "AeroTech Dynamics Ltd",
    itemsDescription: "Hydraulic Assembly & Industrial Valves",
    amount: 14250.0,
    paymentStatus: "Paid",
    paymentMethod: "Wire Transfer",
    invoiceDate: new Date().toISOString(),
  },
  {
    id: 2,
    invoiceNumber: "INV-2026-1081",
    clientName: "Global Matrix Logistics",
    itemsDescription: "Warehouse Conveyor Sensors & Digital Multimeters",
    amount: 8930.5,
    paymentStatus: "Paid",
    paymentMethod: "Corporate Card",
    invoiceDate: new Date(Date.now() - 86400000).toISOString(),
  },
  {
    id: 3,
    invoiceNumber: "INV-2026-1080",
    clientName: "Nexis Heavy Machinery",
    itemsDescription: "High Pressure Flange Kits & Actuators",
    amount: 22400.0,
    paymentStatus: "Pending",
    paymentMethod: "Net 30 Terms",
    invoiceDate: new Date(Date.now() - 172800000).toISOString(),
  },
  {
    id: 4,
    invoiceNumber: "INV-2026-1079",
    clientName: "Vanguard Infra Systems",
    itemsDescription: "Hydraulic Fluid & Filter Replacements",
    amount: 5120.0,
    paymentStatus: "Paid",
    paymentMethod: "Wire Transfer",
    invoiceDate: new Date(Date.now() - 259200000).toISOString(),
  },
  {
    id: 5,
    invoiceNumber: "INV-2026-1078",
    clientName: "Summit Engineering Partners",
    itemsDescription: "Custom Precision Bearings & Bushings",
    amount: 7650.0,
    paymentStatus: "Pending",
    paymentMethod: "Net 30 Terms",
    invoiceDate: new Date(Date.now() - 432000000).toISOString(),
  },
  {
    id: 6,
    invoiceNumber: "INV-2026-1077",
    clientName: "Pacific Marine Heavy Works",
    itemsDescription: "Stainless Steel Ball Valves Batch B",
    amount: 11800.0,
    paymentStatus: "Paid",
    paymentMethod: "Wire Transfer",
    invoiceDate: new Date(Date.now() - 604800000).toISOString(),
  },
];

export default function SalesPage() {
  const [sales, setSales] = useState<SaleInvoice[]>(INITIAL_SALES);
  const [searchQuery, setSearchQuery] = useState("");
  const [paymentFilter, setPaymentFilter] = useState("all");
  const [isLoading, setIsLoading] = useState(false);
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [alertInfo, setAlertInfo] = useState<{ type: "success" | "destructive"; msg: string } | null>(null);

  // New Invoice Form
  const [formData, setFormData] = useState({
    invoiceNumber: `INV-2026-108${Math.floor(Math.random() * 90 + 10)}`,
    clientName: "",
    itemsDescription: "",
    amount: "3500.00",
    paymentStatus: "Paid",
    paymentMethod: "Wire Transfer",
  });

  const fetchSales = async () => {
    try {
      setIsLoading(true);
      const res = await fetch("/sales/", {
        method: "GET",
        headers: { "Content-Type": "application/json", Accept: "application/json" },
      });
      const contentType = res.headers.get("content-type");
      if (res.ok && contentType && contentType.includes("application/json")) {
        const data = await res.json();
        if (data.sales && data.sales.length > 0) {
          setSales(data.sales);
        }
      } else if (!res.ok) {
        console.warn("Sales backend returned status", res.status, "- maintaining local state");
      }
    } catch (err) {
      console.warn("Sales backend offline, showing local fallback state:", err);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchSales();
  }, []);

  const handleCreateInvoice = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.invoiceNumber || !formData.clientName) return;

    const newInvoice: SaleInvoice = {
      id: Date.now(),
      invoiceNumber: formData.invoiceNumber,
      clientName: formData.clientName,
      itemsDescription: formData.itemsDescription || "Industrial supplies & services",
      amount: parseFloat(formData.amount) || 0,
      paymentStatus: formData.paymentStatus as SaleInvoice["paymentStatus"],
      paymentMethod: formData.paymentMethod,
      invoiceDate: new Date().toISOString(),
    };

    try {
      await fetch("/sales/", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(newInvoice),
      });
    } catch {
      // Local optimistic update
    }

    setSales((prev) => [newInvoice, ...prev]);
    setAlertInfo({ type: "success", msg: `Sales Invoice ${newInvoice.invoiceNumber} recorded.` });
    setIsDialogOpen(false);
    setFormData({
      invoiceNumber: `INV-2026-108${Math.floor(Math.random() * 90 + 10)}`,
      clientName: "",
      itemsDescription: "",
      amount: "3500.00",
      paymentStatus: "Paid",
      paymentMethod: "Wire Transfer",
    });
  };

  const updatePaymentStatus = (id: number, status: SaleInvoice["paymentStatus"]) => {
    setSales((prev) =>
      prev.map((s) => (s.id === id ? { ...s, paymentStatus: status } : s))
    );
    setAlertInfo({ type: "success", msg: `Payment status updated to ${status}.` });
  };

  const filteredSales = sales.filter((sale) => {
    const matchesSearch =
      sale.invoiceNumber.toLowerCase().includes(searchQuery.toLowerCase()) ||
      sale.clientName.toLowerCase().includes(searchQuery.toLowerCase()) ||
      sale.itemsDescription.toLowerCase().includes(searchQuery.toLowerCase());

    const matchesStatus =
      paymentFilter === "all" || sale.paymentStatus.toLowerCase() === paymentFilter.toLowerCase();

    return matchesSearch && matchesStatus;
  });

  const totalGrossSales = sales.reduce((acc, curr) => acc + curr.amount, 0);
  const paidSales = sales.filter((s) => s.paymentStatus === "Paid").reduce((acc, curr) => acc + curr.amount, 0);
  const pendingReceivables = sales.filter((s) => s.paymentStatus === "Pending").reduce((acc, curr) => acc + curr.amount, 0);
  const avgOrderValue = sales.length > 0 ? totalGrossSales / sales.length : 0;

  const renderPaymentBadge = (status: string) => {
    switch (status) {
      case "Paid":
        return <Badge className="bg-emerald-500/15 text-emerald-700 border-emerald-500/20">Paid</Badge>;
      case "Pending":
        return <Badge className="bg-amber-500/15 text-amber-700 border-amber-500/20">Pending Terms</Badge>;
      default:
        return <Badge variant="destructive">Refunded</Badge>;
    }
  };

  return (
    <Shell title="Sales & Revenue Billing">
        {/* Page Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2">
              <TrendingUp className="size-6 text-primary" />
              <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-foreground">
                Sales & Revenue Billing
              </h1>
            </div>
            <p className="text-sm text-muted-foreground mt-1">
              Client invoices, accounts receivable, payment settlement, and gross margins.
            </p>
          </div>

          <div className="flex items-center gap-2">
            <Button
              variant="outline"
              size="sm"
              onClick={fetchSales}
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
                  <span>Record Sale</span>
                </Button>
              } />
              <DialogContent className="sm:max-w-md">
                <DialogHeader>
                  <DialogTitle>Issue Commercial Invoice</DialogTitle>
                  <DialogDescription>
                    Record a billed client transaction and log payment terms.
                  </DialogDescription>
                </DialogHeader>

                <form onSubmit={handleCreateInvoice} className="space-y-4 py-2">
                  <div className="space-y-1.5">
                    <Label htmlFor="invoiceNumber">Invoice Number</Label>
                    <Input
                      id="invoiceNumber"
                      value={formData.invoiceNumber}
                      onChange={(e) => setFormData({ ...formData, invoiceNumber: e.target.value })}
                      required
                    />
                  </div>

                  <div className="space-y-1.5">
                    <Label htmlFor="clientName">Client / Account Name</Label>
                    <Input
                      id="clientName"
                      placeholder="e.g. AeroTech Dynamics Ltd"
                      value={formData.clientName}
                      onChange={(e) => setFormData({ ...formData, clientName: e.target.value })}
                      required
                    />
                  </div>

                  <div className="space-y-1.5">
                    <Label htmlFor="items">Order Line Description</Label>
                    <Input
                      id="items"
                      placeholder="e.g. 10x Hydraulic Assemblies"
                      value={formData.itemsDescription}
                      onChange={(e) => setFormData({ ...formData, itemsDescription: e.target.value })}
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-3">
                    <div className="space-y-1.5">
                      <Label htmlFor="amount">Invoice Amount ($)</Label>
                      <Input
                        id="amount"
                        type="number"
                        step="0.01"
                        min="0"
                        value={formData.amount}
                        onChange={(e) => setFormData({ ...formData, amount: e.target.value })}
                        required
                      />
                    </div>

                    <div className="space-y-1.5">
                      <Label htmlFor="paymentMethod">Payment Method</Label>
                      <Select
                        value={formData.paymentMethod}
                        onValueChange={(val) => val && setFormData({ ...formData, paymentMethod: val })}
                      >
                        <SelectTrigger id="paymentMethod">
                          <SelectValue placeholder="Method" />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="Wire Transfer">Wire Transfer</SelectItem>
                          <SelectItem value="Corporate Card">Corporate Card</SelectItem>
                          <SelectItem value="Net 30 Terms">Net 30 Terms</SelectItem>
                          <SelectItem value="ACH Direct">ACH Direct</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                  </div>

                  <div className="space-y-1.5">
                    <Label htmlFor="paymentStatus">Payment Status</Label>
                    <Select
                      value={formData.paymentStatus}
                      onValueChange={(val) => val && setFormData({ ...formData, paymentStatus: val })}
                    >
                      <SelectTrigger id="paymentStatus">
                        <SelectValue placeholder="Status" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="Paid">Paid / Settled</SelectItem>
                        <SelectItem value="Pending">Pending / Receivable</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>

                  <DialogFooter className="pt-3">
                    <DialogClose render={<Button variant="outline" type="button">Cancel</Button>} />
                    <Button type="submit">Record Invoice</Button>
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
            <AlertTitle>Billing Notice</AlertTitle>
            <AlertDescription>{alertInfo.msg}</AlertDescription>
          </Alert>
        )}

        {/* Sales KPI Metric Cards */}
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <Card className="border-border/60 shadow-xs">
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-xs font-semibold uppercase text-muted-foreground tracking-wider">
                Gross Invoiced
              </CardTitle>
              <DollarSign className="size-4 text-emerald-600" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold tracking-tight">
                ${totalGrossSales.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
              </div>
              <p className="text-xs text-muted-foreground mt-1">Total revenue invoiced</p>
            </CardContent>
          </Card>

          <Card className="border-border/60 shadow-xs">
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-xs font-semibold uppercase text-muted-foreground tracking-wider">
                Settled Payments
              </CardTitle>
              <CheckCircle2 className="size-4 text-emerald-600" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold tracking-tight text-emerald-600">
                ${paidSales.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
              </div>
              <p className="text-xs text-muted-foreground mt-1">Collected and verified</p>
            </CardContent>
          </Card>

          <Card className="border-border/60 shadow-xs">
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-xs font-semibold uppercase text-muted-foreground tracking-wider">
                Accounts Receivable
              </CardTitle>
              <Clock className="size-4 text-amber-600" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold tracking-tight text-amber-600">
                ${pendingReceivables.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
              </div>
              <p className="text-xs text-muted-foreground mt-1">Pending payment terms</p>
            </CardContent>
          </Card>

          <Card className="border-border/60 shadow-xs">
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-xs font-semibold uppercase text-muted-foreground tracking-wider">
                Average Deal Size
              </CardTitle>
              <Receipt className="size-4 text-primary" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold tracking-tight">
                ${avgOrderValue.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
              </div>
              <p className="text-xs text-muted-foreground mt-1">Per completed customer order</p>
            </CardContent>
          </Card>
        </div>

        {/* Sales Table with Status Filter */}
        <Card className="border-border/60 shadow-xs">
          <CardHeader className="pb-4">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
              <div className="relative flex-1">
                <Search className="absolute left-2.5 top-2.5 size-4 text-muted-foreground" />
                <Input
                  placeholder="Search by invoice number, client, or deal item..."
                  className="pl-8 text-sm"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                />
              </div>

              <Tabs value={paymentFilter} onValueChange={setPaymentFilter}>
                <TabsList>
                  <TabsTrigger value="all" className="text-xs">All ({sales.length})</TabsTrigger>
                  <TabsTrigger value="paid" className="text-xs">Paid</TabsTrigger>
                  <TabsTrigger value="pending" className="text-xs">Pending</TabsTrigger>
                </TabsList>
              </Tabs>
            </div>
          </CardHeader>

          <CardContent className="p-0">
            <div className="rounded-b-2xl border-t border-border/50 overflow-x-auto">
              <Table>
                <TableHeader className="bg-muted/30">
                  <TableRow>
                    <TableHead className="font-semibold">Invoice #</TableHead>
                    <TableHead className="font-semibold">Client Account</TableHead>
                    <TableHead className="font-semibold">Deal Description</TableHead>
                    <TableHead className="font-semibold">Payment Method</TableHead>
                    <TableHead className="font-semibold">Date</TableHead>
                    <TableHead className="font-semibold">Total Amount</TableHead>
                    <TableHead className="font-semibold">Status</TableHead>
                    <TableHead className="text-right font-semibold">Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filteredSales.length === 0 ? (
                    <TableRow>
                      <TableCell colSpan={8} className="text-center py-12 text-muted-foreground">
                        No sales invoices match the search filter.
                      </TableCell>
                    </TableRow>
                  ) : (
                    filteredSales.map((sale) => (
                      <TableRow key={sale.id} className="hover:bg-muted/30 transition-colors">
                        <TableCell className="font-mono text-xs font-semibold text-primary">
                          {sale.invoiceNumber}
                        </TableCell>
                        <TableCell className="font-medium">{sale.clientName}</TableCell>
                        <TableCell className="max-w-xs truncate text-muted-foreground text-xs">
                          {sale.itemsDescription}
                        </TableCell>
                        <TableCell className="text-xs">
                          <span className="inline-flex items-center gap-1 text-muted-foreground">
                            <CreditCard className="size-3" />
                            {sale.paymentMethod}
                          </span>
                        </TableCell>
                        <TableCell className="text-xs text-muted-foreground">
                          {new Date(sale.invoiceDate).toLocaleDateString(undefined, {
                            year: "numeric",
                            month: "short",
                            day: "numeric",
                          })}
                        </TableCell>
                        <TableCell className="font-semibold">
                          ${Number(sale.amount).toLocaleString(undefined, { minimumFractionDigits: 2 })}
                        </TableCell>
                        <TableCell>{renderPaymentBadge(sale.paymentStatus)}</TableCell>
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
                                onClick={() => updatePaymentStatus(sale.id, "Paid")}
                                className="cursor-pointer gap-2"
                              >
                                <CheckCircle2 className="size-3.5 text-emerald-600" />
                                <span>Mark Paid</span>
                              </DropdownMenuItem>
                              <DropdownMenuItem
                                onClick={() => updatePaymentStatus(sale.id, "Pending")}
                                className="cursor-pointer gap-2"
                              >
                                <Clock className="size-3.5 text-amber-600" />
                                <span>Mark Pending</span>
                              </DropdownMenuItem>
                              <DropdownMenuSeparator />
                              <DropdownMenuItem
                                onClick={() => setSales((prev) => prev.filter((s) => s.id !== sale.id))}
                                className="cursor-pointer text-destructive focus:text-destructive"
                              >
                                Remove Invoice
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
