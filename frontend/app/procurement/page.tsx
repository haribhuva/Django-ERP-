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
  Truck,
  Plus,
  Search,
  MoreHorizontal,
  DollarSign,
  Clock,
  CheckCircle2,
  PackageCheck,
  RefreshCw,
  Building2,
} from "lucide-react";

interface ProcurementRecord {
  id: number;
  orderNumber: string;
  vendorName: string;
  status: "Pending" | "Approved" | "In Transit" | "Received";
  totalAmount: number;
  requestDate: string;
  itemsSummary: string;
}

const INITIAL_PROCUREMENT: ProcurementRecord[] = [
  {
    id: 1,
    orderNumber: "PO-2026-041",
    vendorName: "SteelCraft Global Alloys",
    status: "Approved",
    totalAmount: 18450.0,
    requestDate: new Date(Date.now() - 86400000).toISOString(),
    itemsSummary: "Industrial Stainless Valves & Pipe Couplings",
  },
  {
    id: 2,
    orderNumber: "PO-2026-040",
    vendorName: "HydraPower Components Corp",
    status: "In Transit",
    totalAmount: 9320.0,
    requestDate: new Date(Date.now() - 259200000).toISOString(),
    itemsSummary: "Hydraulic Pump Cylinders 500PSI",
  },
  {
    id: 3,
    orderNumber: "PO-2026-039",
    vendorName: "ElectroSensors GmbH",
    status: "Pending",
    totalAmount: 4890.0,
    requestDate: new Date(Date.now() - 345600000).toISOString(),
    itemsSummary: "Precision Digital Sensors & Transducers",
  },
  {
    id: 4,
    orderNumber: "PO-2026-038",
    vendorName: "LubeTech Petrochemicals",
    status: "Received",
    totalAmount: 6200.0,
    requestDate: new Date(Date.now() - 604800000).toISOString(),
    itemsSummary: "Hydraulic Lubricant ISO 46 Drums",
  },
  {
    id: 5,
    orderNumber: "PO-2026-037",
    vendorName: "Apex Bearings International",
    status: "Received",
    totalAmount: 12100.0,
    requestDate: new Date(Date.now() - 864000000).toISOString(),
    itemsSummary: "High Load Industrial Ball Bearings",
  },
];

export default function ProcurementPage() {
  const [procurement, setProcurement] = useState<ProcurementRecord[]>(INITIAL_PROCUREMENT);
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [isLoading, setIsLoading] = useState(false);
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [alertInfo, setAlertInfo] = useState<{ type: "success" | "destructive"; msg: string } | null>(null);

  // New PO Form
  const [formData, setFormData] = useState({
    orderNumber: `PO-2026-04${Math.floor(Math.random() * 80 + 20)}`,
    vendorName: "",
    itemsSummary: "",
    status: "Pending",
    totalAmount: "4500.00",
  });

  const fetchProcurement = async () => {
    try {
      setIsLoading(true);
      const res = await fetch("/procurment/", {
        method: "GET",
        headers: { "Content-Type": "application/json", Accept: "application/json" },
      });
      const contentType = res.headers.get("content-type");
      if (res.ok && contentType && contentType.includes("application/json")) {
        const data = await res.json();
        if (data.procurement && data.procurement.length > 0) {
          setProcurement(data.procurement);
        }
      } else if (!res.ok) {
        console.warn("Procurement backend returned status", res.status, "- maintaining local state");
      }
    } catch (err) {
      console.warn("Procurement backend offline, active fallback in use:", err);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchProcurement();
  }, []);

  const handleCreatePO = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.orderNumber || !formData.vendorName) return;

    const newPO: ProcurementRecord = {
      id: Date.now(),
      orderNumber: formData.orderNumber,
      vendorName: formData.vendorName,
      itemsSummary: formData.itemsSummary || "Warehouse replenishment items",
      status: formData.status as ProcurementRecord["status"],
      totalAmount: parseFloat(formData.totalAmount) || 0,
      requestDate: new Date().toISOString(),
    };

    try {
      await fetch("/procurment/", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(newPO),
      });
    } catch {
      // Local optimistic update
    }

    setProcurement((prev) => [newPO, ...prev]);
    setAlertInfo({ type: "success", msg: `Purchase Order ${newPO.orderNumber} initiated.` });
    setIsDialogOpen(false);
    setFormData({
      orderNumber: `PO-2026-04${Math.floor(Math.random() * 80 + 20)}`,
      vendorName: "",
      itemsSummary: "",
      status: "Pending",
      totalAmount: "4500.00",
    });
  };

  const updatePOStatus = (id: number, newStatus: ProcurementRecord["status"]) => {
    setProcurement((prev) =>
      prev.map((po) => (po.id === id ? { ...po, status: newStatus } : po))
    );
    setAlertInfo({ type: "success", msg: `PO status updated to ${newStatus}.` });
  };

  const filteredRecords = procurement.filter((item) => {
    const matchesSearch =
      item.orderNumber.toLowerCase().includes(searchQuery.toLowerCase()) ||
      item.vendorName.toLowerCase().includes(searchQuery.toLowerCase()) ||
      item.itemsSummary.toLowerCase().includes(searchQuery.toLowerCase());

    const matchesStatus =
      statusFilter === "all" || item.status.toLowerCase() === statusFilter.toLowerCase();

    return matchesSearch && matchesStatus;
  });

  const totalSpend = procurement.reduce((acc, curr) => acc + curr.totalAmount, 0);
  const pendingCount = procurement.filter((p) => p.status === "Pending").length;
  const inTransitCount = procurement.filter((p) => p.status === "In Transit").length;

  const renderStatusBadge = (status: string) => {
    switch (status) {
      case "Received":
        return <Badge className="bg-emerald-500/15 text-emerald-700 border-emerald-500/20">Received</Badge>;
      case "In Transit":
        return <Badge className="bg-blue-500/15 text-blue-700 border-blue-500/20">In Transit</Badge>;
      case "Approved":
        return <Badge className="bg-purple-500/15 text-purple-700 border-purple-500/20">Approved</Badge>;
      default:
        return <Badge variant="secondary">Pending</Badge>;
    }
  };

  return (
    <Shell title="Procurement & Supply Chain">
        {/* Page Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2">
              <Truck className="size-6 text-primary" />
              <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-foreground">
                Procurement & Supply Chain
              </h1>
            </div>
            <p className="text-sm text-muted-foreground mt-1">
              Supplier purchase orders, vendor deliveries, and factory replenishment tracking.
            </p>
          </div>

          <div className="flex items-center gap-2">
            <Button
              variant="outline"
              size="sm"
              onClick={fetchProcurement}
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
                  <span>New Purchase Order</span>
                </Button>
              } />
              <DialogContent className="sm:max-w-md">
                <DialogHeader>
                  <DialogTitle>Issue Vendor Purchase Order</DialogTitle>
                  <DialogDescription>
                    Initiate a formal supply replenishment request with authorized vendors.
                  </DialogDescription>
                </DialogHeader>

                <form onSubmit={handleCreatePO} className="space-y-4 py-2">
                  <div className="space-y-1.5">
                    <Label htmlFor="orderNumber">PO Number</Label>
                    <Input
                      id="orderNumber"
                      value={formData.orderNumber}
                      onChange={(e) => setFormData({ ...formData, orderNumber: e.target.value })}
                      required
                    />
                  </div>

                  <div className="space-y-1.5">
                    <Label htmlFor="vendor">Vendor / Supplier Name</Label>
                    <Input
                      id="vendor"
                      placeholder="e.g. SteelCraft Global Alloys"
                      value={formData.vendorName}
                      onChange={(e) => setFormData({ ...formData, vendorName: e.target.value })}
                      required
                    />
                  </div>

                  <div className="space-y-1.5">
                    <Label htmlFor="items">Order Description / Line Items</Label>
                    <Input
                      id="items"
                      placeholder="e.g. 50 units High Pressure Flange Kits"
                      value={formData.itemsSummary}
                      onChange={(e) => setFormData({ ...formData, itemsSummary: e.target.value })}
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-3">
                    <div className="space-y-1.5">
                      <Label htmlFor="amount">PO Valuation ($)</Label>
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
                          <SelectItem value="Approved">Approved</SelectItem>
                          <SelectItem value="In Transit">In Transit</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                  </div>

                  <DialogFooter className="pt-3">
                    <DialogClose render={<Button variant="outline" type="button">Cancel</Button>} />
                    <Button type="submit">Submit Purchase Order</Button>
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
            <AlertTitle>Procurement Status</AlertTitle>
            <AlertDescription>{alertInfo.msg}</AlertDescription>
          </Alert>
        )}

        {/* Procurement KPI Metric Cards */}
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <Card className="border-border/60 shadow-xs">
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-xs font-semibold uppercase text-muted-foreground tracking-wider">
                Total Sourcing Spend
              </CardTitle>
              <DollarSign className="size-4 text-emerald-600" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold tracking-tight">
                ${totalSpend.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
              </div>
              <p className="text-xs text-muted-foreground mt-1">Committed purchase orders</p>
            </CardContent>
          </Card>

          <Card className="border-border/60 shadow-xs">
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-xs font-semibold uppercase text-muted-foreground tracking-wider">
                Pending Approvals
              </CardTitle>
              <Clock className="size-4 text-amber-600" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold tracking-tight text-amber-600">{pendingCount}</div>
              <p className="text-xs text-muted-foreground mt-1">Awaiting procurement sign-off</p>
            </CardContent>
          </Card>

          <Card className="border-border/60 shadow-xs">
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-xs font-semibold uppercase text-muted-foreground tracking-wider">
                In Transit Shipments
              </CardTitle>
              <Truck className="size-4 text-blue-600" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold tracking-tight text-blue-600">{inTransitCount}</div>
              <p className="text-xs text-muted-foreground mt-1">En route to central warehouse</p>
            </CardContent>
          </Card>

          <Card className="border-border/60 shadow-xs">
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-xs font-semibold uppercase text-muted-foreground tracking-wider">
                Active Suppliers
              </CardTitle>
              <Building2 className="size-4 text-primary" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold tracking-tight">{procurement.length}</div>
              <p className="text-xs text-muted-foreground mt-1">Contracted supply vendors</p>
            </CardContent>
          </Card>
        </div>

        {/* PO Table with Status Filter */}
        <Card className="border-border/60 shadow-xs">
          <CardHeader className="pb-4">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
              <div className="relative flex-1">
                <Search className="absolute left-2.5 top-2.5 size-4 text-muted-foreground" />
                <Input
                  placeholder="Search by PO number, vendor, or material description..."
                  className="pl-8 text-sm"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                />
              </div>

              <Tabs value={statusFilter} onValueChange={setStatusFilter}>
                <TabsList>
                  <TabsTrigger value="all" className="text-xs">All ({procurement.length})</TabsTrigger>
                  <TabsTrigger value="pending" className="text-xs">Pending</TabsTrigger>
                  <TabsTrigger value="approved" className="text-xs">Approved</TabsTrigger>
                  <TabsTrigger value="in transit" className="text-xs">In Transit</TabsTrigger>
                  <TabsTrigger value="received" className="text-xs">Received</TabsTrigger>
                </TabsList>
              </Tabs>
            </div>
          </CardHeader>

          <CardContent className="p-0">
            <div className="rounded-b-2xl border-t border-border/50 overflow-x-auto">
              <Table>
                <TableHeader className="bg-muted/30">
                  <TableRow>
                    <TableHead className="font-semibold">PO Number</TableHead>
                    <TableHead className="font-semibold">Vendor</TableHead>
                    <TableHead className="font-semibold">Materials / Summary</TableHead>
                    <TableHead className="font-semibold">Request Date</TableHead>
                    <TableHead className="font-semibold">Total Amount</TableHead>
                    <TableHead className="font-semibold">Status</TableHead>
                    <TableHead className="text-right font-semibold">Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filteredRecords.length === 0 ? (
                    <TableRow>
                      <TableCell colSpan={7} className="text-center py-12 text-muted-foreground">
                        No purchase orders match the search criteria.
                      </TableCell>
                    </TableRow>
                  ) : (
                    filteredRecords.map((item) => (
                      <TableRow key={item.id} className="hover:bg-muted/30 transition-colors">
                        <TableCell className="font-mono text-xs font-semibold text-primary">
                          {item.orderNumber}
                        </TableCell>
                        <TableCell className="font-medium">{item.vendorName}</TableCell>
                        <TableCell className="max-w-xs truncate text-muted-foreground text-xs">
                          {item.itemsSummary}
                        </TableCell>
                        <TableCell className="text-xs text-muted-foreground">
                          {new Date(item.requestDate).toLocaleDateString(undefined, {
                            year: "numeric",
                            month: "short",
                            day: "numeric",
                          })}
                        </TableCell>
                        <TableCell className="font-semibold">
                          ${Number(item.totalAmount).toLocaleString(undefined, { minimumFractionDigits: 2 })}
                        </TableCell>
                        <TableCell>{renderStatusBadge(item.status)}</TableCell>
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
                                onClick={() => updatePOStatus(item.id, "Approved")}
                                className="cursor-pointer gap-2"
                              >
                                <CheckCircle2 className="size-3.5 text-purple-600" />
                                <span>Approve PO</span>
                              </DropdownMenuItem>
                              <DropdownMenuItem
                                onClick={() => updatePOStatus(item.id, "In Transit")}
                                className="cursor-pointer gap-2"
                              >
                                <Truck className="size-3.5 text-blue-600" />
                                <span>Dispatch / In Transit</span>
                              </DropdownMenuItem>
                              <DropdownMenuItem
                                onClick={() => updatePOStatus(item.id, "Received")}
                                className="cursor-pointer gap-2"
                              >
                                <PackageCheck className="size-3.5 text-emerald-600" />
                                <span>Receive Stock</span>
                              </DropdownMenuItem>
                              <DropdownMenuSeparator />
                              <DropdownMenuItem
                                onClick={() => setProcurement((prev) => prev.filter((p) => p.id !== item.id))}
                                className="cursor-pointer text-destructive focus:text-destructive"
                              >
                                Remove PO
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
