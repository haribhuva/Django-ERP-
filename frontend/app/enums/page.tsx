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
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Alert, AlertTitle, AlertDescription } from "@/components/ui/alert";
import { Spinner } from "@/components/ui/spinner";
import {
  SlidersHorizontal,
  Plus,
  Trash2,
  RefreshCw,
  Layers,
  CheckCircle2,
  ListFilter,
} from "lucide-react";

export interface EnumOption {
  id: number;
  category: string;
  label: string;
  value: string;
  order: number;
  isActive: boolean;
}

const PRESET_CATEGORIES = [
  { key: "product_category", label: "Product Categories" },
  { key: "unit_of_measure", label: "Units of Measure (UOM)" },
  { key: "warehouse_location", label: "Warehouse Locations" },
  { key: "payment_method", label: "Payment Methods" },
  { key: "order_status", label: "Order Statuses" },
];

export default function EnumsPage() {
  const [enumsByCategory, setEnumsByCategory] = useState<Record<string, EnumOption[]>>({});
  const [allCategories, setAllCategories] = useState<string[]>([]);
  const [selectedCategory, setSelectedCategory] = useState("product_category");
  const [isLoading, setIsLoading] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [deletingId, setDeletingId] = useState<number | null>(null);
  const [alertInfo, setAlertInfo] = useState<{ type: "success" | "destructive"; msg: string } | null>(null);

  // New Enum Form
  const [newLabel, setNewLabel] = useState("");
  const [newValue, setNewValue] = useState("");
  const [customCategoryInput, setCustomCategoryInput] = useState("");
  const [isAddingNewCategory, setIsAddingNewCategory] = useState(false);

  const fetchEnums = async () => {
    try {
      setIsLoading(true);
      const res = await fetch("/api/common/enums/", {
        headers: { Accept: "application/json" },
      });
      if (res.ok) {
        const data = await res.json();
        setEnumsByCategory(data.byCategory || {});
        setAllCategories(data.categories || []);
      }
    } catch (err) {
      console.warn("Error fetching enums:", err);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchEnums();
  }, []);

  const handleCreateEnum = async (e: React.FormEvent) => {
    e.preventDefault();
    const cat = isAddingNewCategory ? customCategoryInput.trim() : selectedCategory;
    if (!cat || !newLabel.trim()) {
      setAlertInfo({ type: "destructive", msg: "Category and Option Label are required." });
      return;
    }

    setIsSubmitting(true);
    setAlertInfo(null);

    const slugValue = newValue.trim() || newLabel.trim();

    try {
      const res = await fetch("/api/common/enums/", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          category: cat,
          label: newLabel.trim(),
          value: slugValue,
          order: (enumsByCategory[cat]?.length || 0) + 1,
        }),
      });

      if (res.ok) {
        const data = await res.json();
        setAlertInfo({ type: "success", msg: `Option "${newLabel}" added successfully to ${cat}!` });
        setNewLabel("");
        setNewValue("");
        setCustomCategoryInput("");
        setIsAddingNewCategory(false);
        setSelectedCategory(cat);
        fetchEnums();
      } else {
        const errData = await res.json().catch(() => ({}));
        setAlertInfo({ type: "destructive", msg: errData.message || "Failed to save enum option." });
      }
    } catch (err) {
      setAlertInfo({ type: "destructive", msg: `Request failed: ${err}` });
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDeleteEnum = async (id: number, label: string) => {
    if (!confirm(`Are you sure you want to delete dropdown option "${label}"?`)) return;

    setDeletingId(id);
    try {
      const res = await fetch("/api/common/enums/", {
        method: "DELETE",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id }),
      });
      if (res.ok) {
        setAlertInfo({ type: "success", msg: `Option "${label}" removed.` });
        fetchEnums();
      }
    } catch (err) {
      console.warn("Delete enum failed:", err);
    } finally {
      setDeletingId(null);
    }
  };

  const currentOptions = enumsByCategory[selectedCategory] || [];

  return (
    <Shell title="Enums & Options Manager">
      <div className="space-y-6">
        {/* Header Title */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2">
              <SlidersHorizontal className="size-6 text-primary" />
              <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-foreground">
                Dropdown Enums &amp; Options
              </h1>
            </div>
            <p className="text-sm text-muted-foreground mt-1">
              Configure dynamic dropdown choices for Product Categories, Units of Measure, Locations, and Statuses.
            </p>
          </div>

          <Button
            variant="outline"
            size="sm"
            onClick={fetchEnums}
            disabled={isLoading}
            className="gap-1.5 self-start sm:self-auto"
          >
            {isLoading ? <Spinner className="size-3.5" /> : <RefreshCw className="size-3.5" />}
            <span>Refresh</span>
          </Button>
        </div>

        {alertInfo && (
          <Alert
            variant={alertInfo.type === "destructive" ? "destructive" : "default"}
            className={
              alertInfo.type === "success"
                ? "border-emerald-500/30 text-emerald-700 bg-emerald-50/50 dark:bg-emerald-950/20"
                : ""
            }
          >
            <AlertTitle>{alertInfo.type === "success" ? "Success" : "Error"}</AlertTitle>
            <AlertDescription>{alertInfo.msg}</AlertDescription>
          </Alert>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Left Column: Category Selector & Add Form */}
          <div className="space-y-6 lg:col-span-1">
            {/* Category Navigation Card */}
            <Card className="border-border/60 shadow-xs">
              <CardHeader className="pb-3">
                <CardTitle className="text-sm font-semibold uppercase text-muted-foreground tracking-wider flex items-center gap-2">
                  <ListFilter className="size-4 text-primary" />
                  <span>Enum Categories</span>
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-1.5 p-3 pt-0">
                {PRESET_CATEGORIES.map((cat) => {
                  const count = enumsByCategory[cat.key]?.length || 0;
                  const isSelected = selectedCategory === cat.key && !isAddingNewCategory;
                  return (
                    <button
                      key={cat.key}
                      type="button"
                      onClick={() => {
                        setSelectedCategory(cat.key);
                        setIsAddingNewCategory(false);
                      }}
                      className={`w-full flex items-center justify-between px-3 py-2.5 rounded-xl text-sm font-medium transition-colors ${
                        isSelected
                          ? "bg-primary text-primary-foreground shadow-xs"
                          : "hover:bg-muted text-foreground"
                      }`}
                    >
                      <span>{cat.label}</span>
                      <Badge
                        variant={isSelected ? "secondary" : "outline"}
                        className="text-[11px] font-mono px-2 py-0.5"
                      >
                        {count}
                      </Badge>
                    </button>
                  );
                })}

                {/* Additional custom categories */}
                {allCategories
                  .filter((c) => !PRESET_CATEGORIES.some((p) => p.key === c))
                  .map((cat) => {
                    const count = enumsByCategory[cat]?.length || 0;
                    const isSelected = selectedCategory === cat && !isAddingNewCategory;
                    return (
                      <button
                        key={cat}
                        type="button"
                        onClick={() => {
                          setSelectedCategory(cat);
                          setIsAddingNewCategory(false);
                        }}
                        className={`w-full flex items-center justify-between px-3 py-2.5 rounded-xl text-sm font-medium transition-colors ${
                          isSelected
                            ? "bg-primary text-primary-foreground shadow-xs"
                            : "hover:bg-muted text-foreground"
                        }`}
                      >
                        <span className="capitalize">{cat.replace(/_/g, " ")}</span>
                        <Badge
                          variant={isSelected ? "secondary" : "outline"}
                          className="text-[11px] font-mono px-2 py-0.5"
                        >
                          {count}
                        </Badge>
                      </button>
                    );
                  })}
              </CardContent>
            </Card>

            {/* Add New Option Card */}
            <Card className="border-border/60 shadow-xs">
              <CardHeader className="pb-3">
                <CardTitle className="text-sm font-semibold flex items-center gap-2">
                  <Plus className="size-4 text-primary" />
                  <span>Add Dropdown Option</span>
                </CardTitle>
                <CardDescription className="text-xs">
                  Adds a new choice for {isAddingNewCategory ? "a new category" : selectedCategory}.
                </CardDescription>
              </CardHeader>
              <CardContent>
                <form onSubmit={handleCreateEnum} className="space-y-4">
                  {isAddingNewCategory ? (
                    <div className="space-y-1.5">
                      <Label htmlFor="custom-cat" className="text-xs">New Category Key *</Label>
                      <Input
                        id="custom-cat"
                        placeholder="e.g. shipping_carrier, tax_rate"
                        value={customCategoryInput}
                        onChange={(e) => setCustomCategoryInput(e.target.value)}
                        required
                      />
                      <button
                        type="button"
                        onClick={() => setIsAddingNewCategory(false)}
                        className="text-xs text-primary hover:underline"
                      >
                        Cancel new category
                      </button>
                    </div>
                  ) : (
                    <div className="flex items-center justify-between text-xs">
                      <span className="text-muted-foreground font-mono">Category: {selectedCategory}</span>
                      <button
                        type="button"
                        onClick={() => setIsAddingNewCategory(true)}
                        className="text-primary hover:underline font-medium"
                      >
                        + New Category
                      </button>
                    </div>
                  )}

                  <div className="space-y-1.5">
                    <Label htmlFor="opt-label" className="text-xs">Option Display Label *</Label>
                    <Input
                      id="opt-label"
                      placeholder="e.g. Heavy Duty Machinery"
                      value={newLabel}
                      onChange={(e) => {
                        setNewLabel(e.target.value);
                        if (!newValue) setNewValue(e.target.value);
                      }}
                      required
                    />
                  </div>

                  <div className="space-y-1.5">
                    <Label htmlFor="opt-val" className="text-xs">Stored Value / Code (Optional)</Label>
                    <Input
                      id="opt-val"
                      placeholder="e.g. heavy_duty_machinery"
                      value={newValue}
                      onChange={(e) => setNewValue(e.target.value)}
                    />
                  </div>

                  <Button type="submit" disabled={isSubmitting} className="w-full gap-2 text-xs">
                    {isSubmitting ? (
                      <>
                        <Spinner className="size-3.5" />
                        <span>Saving...</span>
                      </>
                    ) : (
                      <>
                        <CheckCircle2 className="size-3.5" />
                        <span>Add Option</span>
                      </>
                    )}
                  </Button>
                </form>
              </CardContent>
            </Card>
          </div>

          {/* Right Column: Active Enum Options Table */}
          <div className="lg:col-span-2">
            <Card className="border-border/60 shadow-xs">
              <CardHeader className="pb-3 border-b border-border/50">
                <div className="flex items-center justify-between">
                  <div>
                    <CardTitle className="text-base font-semibold capitalize flex items-center gap-2">
                      <Layers className="size-4 text-primary" />
                      <span>{selectedCategory.replace(/_/g, " ")} Options</span>
                    </CardTitle>
                    <CardDescription className="text-xs">
                      Active dropdown choices rendered across the ERP.
                    </CardDescription>
                  </div>
                  <Badge variant="secondary" className="font-mono text-xs">
                    {currentOptions.length} choices
                  </Badge>
                </div>
              </CardHeader>

              <CardContent className="p-0">
                <Table>
                  <TableHeader className="bg-muted/30">
                    <TableRow>
                      <TableHead className="w-16 text-center">Order</TableHead>
                      <TableHead>Label</TableHead>
                      <TableHead>Value / Key</TableHead>
                      <TableHead className="w-24 text-right">Action</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {isLoading ? (
                      <TableRow>
                        <TableCell colSpan={4} className="text-center py-12">
                          <div className="flex flex-col items-center gap-2">
                            <Spinner className="size-5 text-primary" />
                            <span className="text-xs text-muted-foreground">Loading enum options...</span>
                          </div>
                        </TableCell>
                      </TableRow>
                    ) : currentOptions.length === 0 ? (
                      <TableRow>
                        <TableCell colSpan={4} className="text-center py-12 text-muted-foreground text-sm">
                          No dropdown options found for this category. Add one using the form!
                        </TableCell>
                      </TableRow>
                    ) : (
                      currentOptions.map((opt, idx) => (
                        <TableRow key={opt.id} className="hover:bg-muted/30 transition-colors">
                          <TableCell className="text-center font-mono text-xs text-muted-foreground">
                            {opt.order || idx + 1}
                          </TableCell>
                          <TableCell className="font-medium text-sm">
                            {opt.label}
                          </TableCell>
                          <TableCell className="font-mono text-xs text-muted-foreground">
                            {opt.value}
                          </TableCell>
                          <TableCell className="text-right">
                            <Button
                              variant="ghost"
                              size="icon-sm"
                              disabled={deletingId === opt.id}
                              onClick={() => handleDeleteEnum(opt.id, opt.label)}
                              className="text-destructive hover:bg-destructive/10"
                              title="Delete option"
                            >
                              {deletingId === opt.id ? (
                                <Spinner className="size-3.5 text-destructive" />
                              ) : (
                                <Trash2 className="size-3.5" />
                              )}
                            </Button>
                          </TableCell>
                        </TableRow>
                      ))
                    )}
                  </TableBody>
                </Table>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </Shell>
  );
}
