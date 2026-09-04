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
  Boxes,
  Plus,
  Search,
  MoreHorizontal,
  Trash2,
  DollarSign,
  AlertTriangle,
  RefreshCw,
  SlidersHorizontal,
  TrendingDown,
} from "lucide-react";

interface InventoryProduct {
  id: number;
  sku: string;
  name: string;
  category: string;
  stock: number;
  reorderPoint: number;
  price: number;
  status: string;
}

const INITIAL_PRODUCTS: InventoryProduct[] = [
  { id: 1, sku: "VALV-ST-002", name: "Industrial Steel Valve 2.5in", category: "Hardware", stock: 12, reorderPoint: 20, price: 145.0, status: "Low Stock" },
  { id: 2, sku: "PUMP-HYD-500", name: "Hydraulic Pump 500PSI", category: "Machinery", stock: 45, reorderPoint: 15, price: 680.0, status: "In Stock" },
  { id: 3, sku: "FLG-HP-88", name: "High Pressure Flange Kit", category: "Hardware", stock: 0, reorderPoint: 10, price: 89.5, status: "Out of Stock" },
  { id: 4, sku: "MTR-DIG-99", name: "Precision Digital Multimeter", category: "Electronics", stock: 28, reorderPoint: 10, price: 210.0, status: "In Stock" },
  { id: 5, sku: "SRV-ACT-300", name: "Servo Motor Actuator 24V", category: "Electronics", stock: 18, reorderPoint: 12, price: 340.0, status: "In Stock" },
  { id: 6, sku: "OIL-HYD-ISO46", name: "Hydraulic Fluid ISO 46 (20L)", category: "Consumables", stock: 8, reorderPoint: 15, price: 75.0, status: "Low Stock" },
];

export default function InventoryPage() {
  const [items, setItems] = useState<InventoryProduct[]>(INITIAL_PRODUCTS);
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("all");
  const [statusTab, setStatusTab] = useState("all");
  const [isLoading, setIsLoading] = useState(false);
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [alertInfo, setAlertInfo] = useState<{ type: "success" | "destructive"; msg: string } | null>(null);

  // New Product Form State
  const [formData, setFormData] = useState({
    sku: "",
    name: "",
    category: "Hardware",
    stock: "10",
    reorderPoint: "5",
    price: "99.00",
  });

  const fetchInventory = async () => {
    try {
      setIsLoading(true);
      const res = await fetch("/inventory/", {
        method: "GET",
        headers: { "Content-Type": "application/json", Accept: "application/json" },
      });
      const contentType = res.headers.get("content-type");
      if (res.ok && contentType && contentType.includes("application/json")) {
        const data = await res.json();
        if (data.items && data.items.length > 0) {
          setItems(data.items);
        }
      } else if (!res.ok) {
        console.warn("Inventory backend returned status", res.status, "- maintaining local state");
      }
    } catch (err) {
      console.warn("Inventory API offline, active fallback in use:", err);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchInventory();
  }, []);

  const handleCreateProduct = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.sku || !formData.name) return;

    const payload = {
      sku: formData.sku.toUpperCase(),
      name: formData.name,
      category: formData.category,
      stock: parseInt(formData.stock) || 0,
      reorderPoint: parseInt(formData.reorderPoint) || 0,
      price: parseFloat(formData.price) || 0,
    };

    try {
      const res = await fetch("/inventory/", {
        method: "POST",
        headers: { "Content-Type": "application/json", Accept: "application/json" },
        body: JSON.stringify(payload),
      });

      const contentType = res.headers.get("content-type");
      if (res.ok && contentType && contentType.includes("application/json")) {
        const data = await res.json();
        setItems((prev) => [data.item, ...prev]);
        setAlertInfo({ type: "success", msg: `Product ${payload.sku} created successfully!` });
      } else {
        // Optimistic local add if backend is unreachable
        const status = payload.stock <= 0 ? "Out of Stock" : payload.stock <= payload.reorderPoint ? "Low Stock" : "In Stock";
        const newItem: InventoryProduct = { id: Date.now(), ...payload, status };
        setItems((prev) => [newItem, ...prev]);
        setAlertInfo({ type: "success", msg: `Product ${payload.sku} added to catalog.` });
      }
    } catch {
      const status = payload.stock <= 0 ? "Out of Stock" : payload.stock <= payload.reorderPoint ? "Low Stock" : "In Stock";
      const newItem: InventoryProduct = { id: Date.now(), ...payload, status };
      setItems((prev) => [newItem, ...prev]);
      setAlertInfo({ type: "success", msg: `Product ${payload.sku} added to catalog.` });
    } finally {
      setIsDialogOpen(false);
      setFormData({ sku: "", name: "", category: "Hardware", stock: "10", reorderPoint: "5", price: "99.00" });
    }
  };

  const handleDeleteItem = async (id: number) => {
    try {
      await fetch("/inventory/", {
        method: "DELETE",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id }),
      });
    } catch (err) {
      console.warn("Delete call failed:", err);
    }
    setItems((prev) => prev.filter((item) => item.id !== id));
    setAlertInfo({ type: "success", msg: "Inventory item removed." });
  };

  const filteredItems = items.filter((item) => {
    const matchesSearch =
      item.sku.toLowerCase().includes(searchQuery.toLowerCase()) ||
      item.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      item.category.toLowerCase().includes(searchQuery.toLowerCase());

    const matchesCategory =
      selectedCategory === "all" || item.category.toLowerCase() === selectedCategory.toLowerCase();

    const matchesStatus =
      statusTab === "all" ||
      (statusTab === "in-stock" && item.status === "In Stock") ||
      (statusTab === "low-stock" && item.status === "Low Stock") ||
      (statusTab === "out-of-stock" && item.status === "Out of Stock");

    return matchesSearch && matchesCategory && matchesStatus;
  });

  const totalValuation = items.reduce((acc, curr) => acc + curr.stock * curr.price, 0);
  const lowStockCount = items.filter((i) => i.status === "Low Stock").length;
  const outOfStockCount = items.filter((i) => i.status === "Out of Stock").length;

  return (
    <Shell title="Inventory Catalog">
        {/* Header with Title and Add Button */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2">
              <Boxes className="size-6 text-primary" />
              <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-foreground">
                Inventory Management
              </h1>
            </div>
            <p className="text-sm text-muted-foreground mt-1">
              Live stock levels, SKU catalogs, reorder thresholds, and warehouse valuation.
            </p>
          </div>

          <div className="flex items-center gap-2">
            <Button
              variant="outline"
              size="sm"
              onClick={fetchInventory}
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
                  <span>Add Product</span>
                </Button>
              } />
              <DialogContent className="sm:max-w-md">
                <DialogHeader>
                  <DialogTitle>Create Inventory Product</DialogTitle>
                  <DialogDescription>
                    Add a new item to warehouse stock with SKU and reorder triggers.
                  </DialogDescription>
                </DialogHeader>

                <form onSubmit={handleCreateProduct} className="space-y-4 py-2">
                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-1.5">
                      <Label htmlFor="sku">SKU Code</Label>
                      <Input
                        id="sku"
                        placeholder="e.g. BRG-6204"
                        value={formData.sku}
                        onChange={(e) => setFormData({ ...formData, sku: e.target.value })}
                        required
                      />
                    </div>

                    <div className="space-y-1.5">
                      <Label htmlFor="category">Category</Label>
                      <Select
                        value={formData.category}
                        onValueChange={(val) => val && setFormData({ ...formData, category: val })}
                      >
                        <SelectTrigger id="category">
                          <SelectValue placeholder="Category" />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="Hardware">Hardware</SelectItem>
                          <SelectItem value="Machinery">Machinery</SelectItem>
                          <SelectItem value="Electronics">Electronics</SelectItem>
                          <SelectItem value="Consumables">Consumables</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                  </div>

                  <div className="space-y-1.5">
                    <Label htmlFor="name">Product Name</Label>
                    <Input
                      id="name"
                      placeholder="e.g. Deep Groove Ball Bearing 20mm"
                      value={formData.name}
                      onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                      required
                    />
                  </div>

                  <div className="grid grid-cols-3 gap-3">
                    <div className="space-y-1.5">
                      <Label htmlFor="stock">Initial Stock</Label>
                      <Input
                        id="stock"
                        type="number"
                        min="0"
                        value={formData.stock}
                        onChange={(e) => setFormData({ ...formData, stock: e.target.value })}
                        required
                      />
                    </div>
                    <div className="space-y-1.5">
                      <Label htmlFor="reorder">Reorder Point</Label>
                      <Input
                        id="reorder"
                        type="number"
                        min="0"
                        value={formData.reorderPoint}
                        onChange={(e) => setFormData({ ...formData, reorderPoint: e.target.value })}
                        required
                      />
                    </div>
                    <div className="space-y-1.5">
                      <Label htmlFor="price">Price ($)</Label>
                      <Input
                        id="price"
                        type="number"
                        step="0.01"
                        min="0"
                        value={formData.price}
                        onChange={(e) => setFormData({ ...formData, price: e.target.value })}
                        required
                      />
                    </div>
                  </div>

                  <DialogFooter className="pt-3">
                    <DialogClose render={<Button variant="outline" type="button">Cancel</Button>} />
                    <Button type="submit">Save Product</Button>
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

        {/* Inventory KPI Summary Cards */}
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <Card className="border-border/60 shadow-xs">
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-xs font-semibold uppercase text-muted-foreground tracking-wider">
                Total Products
              </CardTitle>
              <Boxes className="size-4 text-primary" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold tracking-tight">{items.length}</div>
              <p className="text-xs text-muted-foreground mt-1">Catalog items tracked</p>
            </CardContent>
          </Card>

          <Card className="border-border/60 shadow-xs">
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-xs font-semibold uppercase text-muted-foreground tracking-wider">
                Warehouse Valuation
              </CardTitle>
              <DollarSign className="size-4 text-emerald-600" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold tracking-tight">
                ${totalValuation.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
              </div>
              <p className="text-xs text-muted-foreground mt-1">Computed by stock × unit price</p>
            </CardContent>
          </Card>

          <Card className="border-border/60 shadow-xs">
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-xs font-semibold uppercase text-muted-foreground tracking-wider">
                Low Stock Warning
              </CardTitle>
              <AlertTriangle className="size-4 text-amber-600" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold tracking-tight text-amber-600">{lowStockCount}</div>
              <p className="text-xs text-muted-foreground mt-1">At or below reorder threshold</p>
            </CardContent>
          </Card>

          <Card className="border-border/60 shadow-xs">
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-xs font-semibold uppercase text-muted-foreground tracking-wider">
                Out of Stock
              </CardTitle>
              <TrendingDown className="size-4 text-destructive" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold tracking-tight text-destructive">{outOfStockCount}</div>
              <p className="text-xs text-muted-foreground mt-1">Immediate PO replenishment needed</p>
            </CardContent>
          </Card>
        </div>

        {/* Filter Bar & Tabs */}
        <Card className="border-border/60 shadow-xs">
          <CardHeader className="pb-4">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
              {/* Search & Category */}
              <div className="flex flex-1 flex-col sm:flex-row items-stretch sm:items-center gap-3">
                <div className="relative flex-1">
                  <Search className="absolute left-2.5 top-2.5 size-4 text-muted-foreground" />
                  <Input
                    placeholder="Search by SKU, Product Name, Category..."
                    className="pl-8 text-sm"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                  />
                </div>

                <Select value={selectedCategory} onValueChange={(v) => v && setSelectedCategory(v)}>
                  <SelectTrigger className="w-full sm:w-44">
                    <SlidersHorizontal className="size-3.5 mr-2 text-muted-foreground" />
                    <SelectValue placeholder="All Categories" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All Categories</SelectItem>
                    <SelectItem value="Hardware">Hardware</SelectItem>
                    <SelectItem value="Machinery">Machinery</SelectItem>
                    <SelectItem value="Electronics">Electronics</SelectItem>
                    <SelectItem value="Consumables">Consumables</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              {/* Status Tabs */}
              <Tabs value={statusTab} onValueChange={setStatusTab}>
                <TabsList>
                  <TabsTrigger value="all" className="text-xs">All ({items.length})</TabsTrigger>
                  <TabsTrigger value="in-stock" className="text-xs">In Stock</TabsTrigger>
                  <TabsTrigger value="low-stock" className="text-xs">Low Stock</TabsTrigger>
                  <TabsTrigger value="out-of-stock" className="text-xs">Out of Stock</TabsTrigger>
                </TabsList>
              </Tabs>
            </div>
          </CardHeader>

          <CardContent className="p-0">
            <div className="rounded-b-2xl border-t border-border/50 overflow-x-auto">
              <Table>
                <TableHeader className="bg-muted/30">
                  <TableRow>
                    <TableHead className="font-semibold">SKU</TableHead>
                    <TableHead className="font-semibold">Product Name</TableHead>
                    <TableHead className="font-semibold">Category</TableHead>
                    <TableHead className="font-semibold">Stock Level</TableHead>
                    <TableHead className="font-semibold">Reorder Point</TableHead>
                    <TableHead className="font-semibold">Unit Price</TableHead>
                    <TableHead className="font-semibold">Status</TableHead>
                    <TableHead className="text-right font-semibold">Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filteredItems.length === 0 ? (
                    <TableRow>
                      <TableCell colSpan={8} className="text-center py-12 text-muted-foreground">
                        No inventory products match your query.
                      </TableCell>
                    </TableRow>
                  ) : (
                    filteredItems.map((item) => (
                      <TableRow key={item.id} className="hover:bg-muted/30 transition-colors">
                        <TableCell className="font-mono text-xs font-semibold text-primary">
                          {item.sku}
                        </TableCell>
                        <TableCell className="font-medium max-w-xs truncate">
                          {item.name}
                        </TableCell>
                        <TableCell>
                          <Badge variant="outline" className="text-xs font-normal">
                            {item.category}
                          </Badge>
                        </TableCell>
                        <TableCell className="font-semibold">
                          {item.stock} <span className="text-xs text-muted-foreground font-normal">units</span>
                        </TableCell>
                        <TableCell className="text-muted-foreground">
                          {item.reorderPoint} units
                        </TableCell>
                        <TableCell className="font-semibold">
                          ${Number(item.price).toFixed(2)}
                        </TableCell>
                        <TableCell>
                          {item.status === "In Stock" && (
                            <Badge className="bg-emerald-500/15 text-emerald-700 border-emerald-500/20">In Stock</Badge>
                          )}
                          {item.status === "Low Stock" && (
                            <Badge className="bg-amber-500/15 text-amber-700 border-amber-500/20">Low Stock</Badge>
                          )}
                          {item.status === "Out of Stock" && (
                            <Badge variant="destructive">Out of Stock</Badge>
                          )}
                        </TableCell>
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
                                onClick={() => {
                                  setItems((prev) =>
                                    prev.map((p) => (p.id === item.id ? { ...p, stock: p.stock + 10, status: "In Stock" } : p))
                                  );
                                  setAlertInfo({ type: "success", msg: `Restocked 10 units to ${item.sku}.` });
                                }}
                                className="cursor-pointer"
                              >
                                Quick Restock (+10)
                              </DropdownMenuItem>
                              <DropdownMenuSeparator />
                              <DropdownMenuItem
                                onClick={() => handleDeleteItem(item.id)}
                                className="cursor-pointer text-destructive focus:text-destructive gap-2"
                              >
                                <Trash2 className="size-3.5" />
                                <span>Delete Item</span>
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
