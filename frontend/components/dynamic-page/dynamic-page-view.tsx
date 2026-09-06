"use client";

import React, { useEffect, useState, useRef } from "react";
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
import { Textarea } from "@/components/ui/textarea";
import { Checkbox } from "@/components/ui/checkbox";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
  DialogClose,
} from "@/components/ui/dialog";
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
  Plus,
  Search,
  Trash2,
  Columns3,
  Eye,
  EyeOff,
  CheckCircle2,
  SlidersHorizontal,
  Image as ImageIcon,
  Type,
  Hash,
  DollarSign,
  Calendar,
  ToggleLeft,
  ListFilter,
  FileText,
  Upload,
  X,
  Sparkles,
  Info,
  Check,
  AlertTriangle,
  LucideIcon,
  RefreshCw,
} from "lucide-react";

export interface ColumnSchemaItem {
  id: number;
  page: string;
  name: string;
  label: string;
  fieldType: "text" | "number" | "decimal" | "date" | "boolean" | "select" | "textarea" | "image";
  maxLength?: number | null;
  options: string[];
  enumCategory?: string;
  isRequired: boolean;
  defaultValue?: string;
  placeholder?: string;
  showInTable: boolean;
  showInDialog: boolean;
  displayOrder: number;
  isActive: boolean;
}

export interface PageRecordItem {
  id: number;
  page: string;
  data: Record<string, any>;
  imageUrl?: string | null;
  imagePath?: string | null;
  createdAt?: string | null;
}

export interface PageDialogConfigData {
  id?: number;
  page: string;
  dialogTitle: string;
  dialogDescription: string;
  submitLabel: string;
}

interface DynamicPageViewProps {
  page: string;
  pageTitle: string;
  pageDescription: string;
  pageIcon?: LucideIcon;
  badgeText?: string;
}

export function DynamicPageView({
  page,
  pageTitle,
  pageDescription,
  pageIcon: PageIcon = Columns3,
  badgeText = "Dynamic Schema",
}: DynamicPageViewProps) {
  // Main Data States
  const [columns, setColumns] = useState<ColumnSchemaItem[]>([]);
  const [records, setRecords] = useState<PageRecordItem[]>([]);
  const [dialogConfig, setDialogConfig] = useState<PageDialogConfigData>({
    page,
    dialogTitle: `Create ${pageTitle} Entry`,
    dialogDescription: `Fill in the form fields below to add a new record to ${pageTitle}.`,
    submitLabel: `Save ${pageTitle} Record`,
  });

  // Loading States
  const [isLoading, setIsLoading] = useState(false);
  const [isSavingRecord, setIsSavingRecord] = useState(false);
  const [isSavingColumn, setIsSavingColumn] = useState(false);

  // Modal Open States
  const [isAddColumnOpen, setIsAddColumnOpen] = useState(false);
  const [isManageColumnsOpen, setIsManageColumnsOpen] = useState(false);
  const [isAddRecordOpen, setIsAddRecordOpen] = useState(false);
  const [previewImageModal, setPreviewImageModal] = useState<string | null>(null);

  // Search query
  const [searchQuery, setSearchQuery] = useState("");
  const [alertInfo, setAlertInfo] = useState<{ type: "success" | "destructive"; msg: string } | null>(null);

  // Enum Categories from DB
  const [enumCategories, setEnumCategories] = useState<{ category: string; count: number }[]>([]);

  // -------------------------------------------------------------
  // NEW COLUMN FORM STATE (Designed for Non-Technical Persons)
  // -------------------------------------------------------------
  const [colLabel, setColLabel] = useState("");
  const [colType, setColType] = useState<ColumnSchemaItem["fieldType"]>("text");
  const [colMaxLength, setColMaxLength] = useState<number>(255);
  const [colMaxLengthPreset, setColMaxLengthPreset] = useState<string>("255");
  const [colIsRequired, setColIsRequired] = useState(false);
  const [colShowInTable, setColShowInTable] = useState(true);
  const [colPlaceholder, setColPlaceholder] = useState("");
  const [colDefaultValue, setColDefaultValue] = useState("");
  const [colEnumMode, setColEnumMode] = useState<"preset" | "custom">("preset");
  const [colSelectedCategory, setColSelectedCategory] = useState<string>("");
  const [colCustomOptions, setColCustomOptions] = useState("");

  // -------------------------------------------------------------
  // NEW RECORD FORM STATE
  // -------------------------------------------------------------
  const [recordFormData, setRecordFormData] = useState<Record<string, any>>({});
  const [recordImageFile, setRecordImageFile] = useState<File | null>(null);
  const [recordImagePreview, setRecordImagePreview] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // -------------------------------------------------------------
  // FETCH DATA
  // -------------------------------------------------------------
  const fetchAllData = async () => {
    try {
      setIsLoading(true);

      // 1. Fetch Columns
      const colRes = await fetch(`/api/schema/?page=${page}`, {
        headers: { Accept: "application/json" },
      });
      if (colRes.ok) {
        const colData = await colRes.json();
        setColumns(colData.schemas || []);
      }

      // 2. Fetch Records
      const recRes = await fetch(`/api/records/?page=${page}`, {
        headers: { Accept: "application/json" },
      });
      if (recRes.ok) {
        const recData = await recRes.json();
        setRecords(recData.records || []);
      }

      // 3. Fetch Dialog Config
      const cfgRes = await fetch(`/api/dialog-config/?page=${page}`, {
        headers: { Accept: "application/json" },
      });
      if (cfgRes.ok) {
        const cfgData = await cfgRes.json();
        if (cfgData.config) {
          setDialogConfig(cfgData.config);
        }
      }

      // 4. Fetch Enum Categories for Dropdown Setup
      const enumRes = await fetch(`/api/common/enums/`, {
        headers: { Accept: "application/json" },
      });
      if (enumRes.ok) {
        const enumData = await enumRes.json();
        const grouped = (enumData.categories || []).map((cat: any) => ({
          category: cat.category,
          count: cat.count || 0,
        }));
        setEnumCategories(grouped);
        if (grouped.length > 0 && !colSelectedCategory) {
          setColSelectedCategory(grouped[0].category);
        }
      }
    } catch (err) {
      console.warn("Error fetching dynamic page data:", err);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchAllData();
  }, [page]);

  // -------------------------------------------------------------
  // NON-TECH DATA TYPE METADATA
  // -------------------------------------------------------------
  const DATA_TYPES = [
    {
      type: "text" as const,
      label: "Short Text",
      icon: Type,
      description: "Names, codes, SKU numbers, or single-line titles",
      color: "text-blue-600 bg-blue-500/10 border-blue-500/20",
    },
    {
      type: "number" as const,
      label: "Whole Number",
      icon: Hash,
      description: "Quantities, counts, units in stock",
      color: "text-indigo-600 bg-indigo-500/10 border-indigo-500/20",
    },
    {
      type: "decimal" as const,
      label: "Price / Money",
      icon: DollarSign,
      description: "Currency amounts with decimals (e.g. $49.99)",
      color: "text-emerald-600 bg-emerald-500/10 border-emerald-500/20",
    },
    {
      type: "date" as const,
      label: "Calendar Date",
      icon: Calendar,
      description: "Dates for deadlines, orders, or expiration",
      color: "text-purple-600 bg-purple-500/10 border-purple-500/20",
    },
    {
      type: "select" as const,
      label: "Dropdown Choice",
      icon: ListFilter,
      description: "Select one option from a predefined list",
      color: "text-amber-600 bg-amber-500/10 border-amber-500/20",
    },
    {
      type: "boolean" as const,
      label: "Yes / No Toggle",
      icon: ToggleLeft,
      description: "Switch for yes/no, active/inactive questions",
      color: "text-teal-600 bg-teal-500/10 border-teal-500/20",
    },
    {
      type: "textarea" as const,
      label: "Long Text / Notes",
      icon: FileText,
      description: "Multi-line paragraph for descriptions and notes",
      color: "text-slate-600 bg-slate-500/10 border-slate-500/20",
    },
    {
      type: "image" as const,
      label: "Picture / Image",
      icon: ImageIcon,
      description: "Upload an unencrypted product photo or document",
      color: "text-pink-600 bg-pink-500/10 border-pink-500/20",
    },
  ];

  // -------------------------------------------------------------
  // CREATE COLUMN HANDLER
  // -------------------------------------------------------------
  const handleCreateColumn = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!colLabel.trim()) {
      setAlertInfo({ type: "destructive", msg: "Please enter a column label." });
      return;
    }

    setIsSavingColumn(true);
    setAlertInfo(null);

    // Prepare dropdown options
    let optionsList: string[] = [];
    let enumCat = "";
    if (colType === "select") {
      if (colEnumMode === "preset" && colSelectedCategory) {
        enumCat = colSelectedCategory;
      } else if (colCustomOptions.trim()) {
        optionsList = colCustomOptions
          .split(",")
          .map((s) => s.trim())
          .filter(Boolean);
      }
    }

    const payload = {
      page,
      label: colLabel.trim(),
      fieldType: colType,
      maxLength: colType === "text" || colType === "textarea" ? colMaxLength : 255,
      options: optionsList,
      enumCategory: enumCat,
      isRequired: colIsRequired,
      showInTable: colShowInTable,
      showInDialog: true,
      placeholder: colPlaceholder.trim(),
      defaultValue: colDefaultValue.trim(),
    };

    try {
      const res = await fetch("/api/schema/", {
        method: "POST",
        headers: { "Content-Type": "application/json", Accept: "application/json" },
        body: JSON.stringify(payload),
      });

      if (res.ok) {
        const data = await res.json();
        setColumns(data.schemas || []);
        setAlertInfo({
          type: "success",
          msg: `Column "${payload.label}" successfully created in database!`,
        });

        // Reset form
        setColLabel("");
        setColType("text");
        setColMaxLength(255);
        setColMaxLengthPreset("255");
        setColIsRequired(false);
        setColShowInTable(true);
        setColPlaceholder("");
        setColDefaultValue("");
        setColCustomOptions("");
        setIsAddColumnOpen(false);
      } else {
        const err = await res.json().catch(() => ({}));
        setAlertInfo({
          type: "destructive",
          msg: err.message || "Failed to create column.",
        });
      }
    } catch (err) {
      setAlertInfo({ type: "destructive", msg: `Network error: ${err}` });
    } finally {
      setIsSavingColumn(false);
    }
  };

  // -------------------------------------------------------------
  // TOGGLE COLUMN VISIBILITY
  // -------------------------------------------------------------
  const handleToggleColumnTable = async (col: ColumnSchemaItem) => {
    try {
      const updatedShow = !col.showInTable;
      const res = await fetch("/api/schema/", {
        method: "PATCH",
        headers: { "Content-Type": "application/json", Accept: "application/json" },
        body: JSON.stringify({ id: col.id, showInTable: updatedShow }),
      });
      if (res.ok) {
        const data = await res.json();
        setColumns(data.schemas || []);
      }
    } catch (err) {
      console.error("Failed to toggle column:", err);
    }
  };

  // -------------------------------------------------------------
  // DELETE COLUMN
  // -------------------------------------------------------------
  const handleDeleteColumn = async (col: ColumnSchemaItem) => {
    const confirmDelete = window.confirm(
      `Are you sure you want to delete column "${col.label}"?\n\nThis will permanently remove it from the database and clean up this attribute across all records.`
    );
    if (!confirmDelete) return;

    try {
      const res = await fetch(`/api/schema/?id=${col.id}`, {
        method: "DELETE",
        headers: { Accept: "application/json" },
      });
      if (res.ok) {
        const data = await res.json();
        setColumns(data.schemas || []);
        setAlertInfo({
          type: "success",
          msg: `Column "${col.label}" was deleted from the database.`,
        });
        // Refresh records to see updated data
        const recRes = await fetch(`/api/records/?page=${page}`);
        if (recRes.ok) {
          const recData = await recRes.json();
          setRecords(recData.records || []);
        }
      } else {
        const err = await res.json().catch(() => ({}));
        setAlertInfo({
          type: "destructive",
          msg: err.message || "Failed to delete column.",
        });
      }
    } catch (err) {
      setAlertInfo({ type: "destructive", msg: `Network error: ${err}` });
    }
  };

  // -------------------------------------------------------------
  // CREATE RECORD HANDLER
  // -------------------------------------------------------------
  const handleCreateRecord = async (e: React.FormEvent) => {
    e.preventDefault();

    // Check required fields & lengths
    for (const col of columns) {
      if (col.isRequired) {
        const val = recordFormData[col.name];
        if (val === undefined || val === null || val === "") {
          setAlertInfo({
            type: "destructive",
            msg: `Field "${col.label}" is required. Please fill it in.`,
          });
          return;
        }
      }

      if (col.maxLength && recordFormData[col.name]) {
        const strVal = String(recordFormData[col.name]);
        if (strVal.length > col.maxLength) {
          setAlertInfo({
            type: "destructive",
            msg: `Field "${col.label}" exceeds character limit of ${col.maxLength} characters.`,
          });
          return;
        }
      }
    }

    setIsSavingRecord(true);
    setAlertInfo(null);

    try {
      let res: Response;
      if (recordImageFile) {
        // Multipart Form
        const formData = new FormData();
        formData.append("page", page);
        formData.append("data", JSON.stringify(recordFormData));
        formData.append("image", recordImageFile, recordImageFile.name);

        res = await fetch("/api/records/", {
          method: "POST",
          body: formData,
        });
      } else {
        // JSON Form
        res = await fetch("/api/records/", {
          method: "POST",
          headers: { "Content-Type": "application/json", Accept: "application/json" },
          body: JSON.stringify({ page, data: recordFormData }),
        });
      }

      if (res.ok) {
        const data = await res.json();
        setRecords((prev) => [data.record, ...prev]);
        setAlertInfo({
          type: "success",
          msg: `New entry saved to database!${
            data.record.imageUrl ? ` Image stored as ${data.record.imagePath}` : ""
          }`,
        });

        // Reset form
        setRecordFormData({});
        setRecordImageFile(null);
        setRecordImagePreview(null);
        if (fileInputRef.current) fileInputRef.current.value = "";
        setIsAddRecordOpen(false);
      } else {
        const err = await res.json().catch(() => ({}));
        setAlertInfo({
          type: "destructive",
          msg: err.message || "Failed to save record.",
        });
      }
    } catch (err) {
      setAlertInfo({ type: "destructive", msg: `Network error: ${err}` });
    } finally {
      setIsSavingRecord(false);
    }
  };

  // -------------------------------------------------------------
  // DELETE RECORD HANDLER
  // -------------------------------------------------------------
  const handleDeleteRecord = async (id: number) => {
    const confirmDel = window.confirm(`Are you sure you want to delete this record (#${id})?`);
    if (!confirmDel) return;

    try {
      const res = await fetch(`/api/records/?id=${id}`, {
        method: "DELETE",
        headers: { Accept: "application/json" },
      });
      if (res.ok) {
        setRecords((prev) => prev.filter((r) => r.id !== id));
        setAlertInfo({
          type: "success",
          msg: `Record #${id} deleted from database.`,
        });
      }
    } catch (err) {
      setAlertInfo({ type: "destructive", msg: `Failed to delete record: ${err}` });
    }
  };

  // Image Selection
  const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setRecordImageFile(file);
      const reader = new FileReader();
      reader.onloadend = () => {
        setRecordImagePreview(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  // Filtered Records based on search
  const filteredRecords = records.filter((rec) => {
    if (!searchQuery.trim()) return true;
    const q = searchQuery.toLowerCase();
    const dataStr = Object.values(rec.data || {}).join(" ").toLowerCase();
    return dataStr.includes(q);
  });

  const activeTableColumns = columns.filter((c) => c.showInTable && c.isActive);

  return (
    <Shell title={pageTitle}>
      <div className="space-y-6">
        {/* Top Header & Admin Action Controls */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="space-y-1">
            <div className="flex items-center gap-2">
              <PageIcon className="size-5 text-primary" />
              <h1 className="text-2xl font-bold tracking-tight">{pageTitle}</h1>
              <Badge variant="outline" className="text-xs font-normal">
                {badgeText}
              </Badge>
            </div>
            <p className="text-sm text-muted-foreground">{pageDescription}</p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {/* 1. Add Column (Admin Authority) */}
            <Button
              variant="outline"
              size="sm"
              onClick={() => setIsAddColumnOpen(true)}
              className="gap-1.5 shadow-xs border-primary/30 text-primary hover:bg-primary/10"
            >
              <Plus className="size-4" />
              <span>Add Column</span>
            </Button>

            {/* 2. Manage Columns */}
            {columns.length > 0 && (
              <Button
                variant="outline"
                size="sm"
                onClick={() => setIsManageColumnsOpen(true)}
                className="gap-1.5 shadow-xs"
              >
                <Columns3 className="size-4" />
                <span>Manage Columns ({columns.length})</span>
              </Button>
            )}

            {/* Add Entry (Dynamic Dialog) */}
            <Button
              size="sm"
              onClick={() => {
                // Initialize default values
                const init: Record<string, any> = {};
                columns.forEach((c) => {
                  if (c.defaultValue) init[c.name] = c.defaultValue;
                });
                setRecordFormData(init);
                setIsAddRecordOpen(true);
              }}
              disabled={columns.length === 0}
              className="gap-1.5 shadow-xs bg-primary hover:bg-primary/90 text-primary-foreground"
            >
              <Plus className="size-4" />
              <span>{dialogConfig.dialogTitle || "Add Entry"}</span>
            </Button>
          </div>
        </div>

        {/* Status Alerts */}
        {alertInfo && (
          <Alert
            variant={alertInfo.type === "destructive" ? "destructive" : "default"}
            className={
              alertInfo.type === "success"
                ? "border-emerald-500/30 text-emerald-700 bg-emerald-50/50 dark:bg-emerald-950/20"
                : ""
            }
          >
            <AlertTitle>{alertInfo.type === "success" ? "Success" : "Notice"}</AlertTitle>
            <AlertDescription>{alertInfo.msg}</AlertDescription>
          </Alert>
        )}

        {/* -------------------------------------------------------------
            CASE 1: ZERO COLUMNS - CLEAN USER-FRIENDLY EMPTY STATE
            ------------------------------------------------------------- */}
        {columns.length === 0 ? (
          <Card className="border-border/60 border-dashed bg-muted/10 shadow-xs">
            <CardContent className="flex flex-col items-center justify-center py-20 px-4 text-center space-y-5 max-w-xl mx-auto">
              <div className="size-16 rounded-2xl bg-primary/10 flex items-center justify-center text-primary shadow-xs ring-1 ring-primary/20">
                <Columns3 className="size-8" />
              </div>

              <div className="space-y-2">
                <h2 className="text-xl font-bold tracking-tight">No Columns Configured Yet</h2>
                <p className="text-sm text-muted-foreground leading-relaxed">
                  This page currently has no preset columns. As an administrator, you have complete authority to design the table. Click below to add your first column with your preferred data type, character length limit, and dropdown options.
                </p>
              </div>

              <div className="pt-2 flex flex-col sm:flex-row items-center gap-3">
                <Button
                  onClick={() => setIsAddColumnOpen(true)}
                  className="gap-2 px-6 shadow-sm font-medium"
                >
                  <Plus className="size-4" />
                  <span>Create First Column</span>
                </Button>
              </div>
            </CardContent>
          </Card>
        ) : (
          /* -------------------------------------------------------------
             CASE 2: DYNAMIC COLUMNS TABLE (DATABASE LIVE DATA)
             ------------------------------------------------------------- */
          <Card className="border-border/60 shadow-xs">
            <CardHeader className="pb-4">
              <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div className="relative flex-1 max-w-md">
                  <Search className="absolute left-2.5 top-2.5 size-4 text-muted-foreground" />
                  <Input
                    placeholder={`Filter records across all columns...`}
                    className="pl-8 text-sm"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                  />
                </div>

                <div className="flex items-center gap-3">
                  <Badge variant="secondary" className="text-xs py-1 px-2.5">
                    {records.length} Records in DB
                  </Badge>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={fetchAllData}
                    className="gap-1 text-xs"
                    title="Refresh from Database"
                  >
                    <RefreshCw className={`size-3.5 ${isLoading ? "animate-spin" : ""}`} />
                    <span>Sync</span>
                  </Button>
                </div>
              </div>
            </CardHeader>

            <CardContent className="p-0">
              <div className="rounded-b-2xl border-t border-border/50 overflow-x-auto">
                <Table>
                  <TableHeader className="bg-muted/30">
                    <TableRow>
                      {/* Image Thumbnail Column if any image field exists */}
                      {columns.some((c) => c.fieldType === "image") && (
                        <TableHead className="w-16 text-center font-semibold">Image</TableHead>
                      )}

                      {/* Dynamic Column Headers Configured by Admin */}
                      {activeTableColumns.map((col) => (
                        <TableHead key={col.id} className="font-semibold whitespace-nowrap text-foreground">
                          <div className="flex items-center gap-1.5">
                            <span>{col.label}</span>
                            <span className="text-[10px] text-muted-foreground font-mono uppercase bg-muted/60 px-1 rounded">
                              {col.fieldType}
                            </span>
                          </div>
                        </TableHead>
                      ))}

                      <TableHead className="text-right font-semibold whitespace-nowrap">Actions</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {isLoading ? (
                      <TableRow>
                        <TableCell
                          colSpan={activeTableColumns.length + 2}
                          className="text-center py-16 text-muted-foreground"
                        >
                          <div className="flex flex-col items-center justify-center gap-2">
                            <Spinner className="size-6 text-primary animate-spin" />
                            <span className="text-sm">Loading database records...</span>
                          </div>
                        </TableCell>
                      </TableRow>
                    ) : filteredRecords.length === 0 ? (
                      <TableRow>
                        <TableCell
                          colSpan={activeTableColumns.length + 2}
                          className="text-center py-12 text-muted-foreground"
                        >
                          {searchQuery ? (
                            <span>No records match query &quot;{searchQuery}&quot;.</span>
                          ) : (
                            <div className="space-y-2">
                              <p>No records stored yet for {pageTitle}.</p>
                              <Button
                                size="sm"
                                variant="outline"
                                onClick={() => setIsAddRecordOpen(true)}
                                className="gap-1.5"
                              >
                                <Plus className="size-3.5" />
                                <span>Add First Record</span>
                              </Button>
                            </div>
                          )}
                        </TableCell>
                      </TableRow>
                    ) : (
                      filteredRecords.map((rec) => (
                        <TableRow key={rec.id} className="hover:bg-muted/30 transition-colors">
                          {/* Image Column */}
                          {columns.some((c) => c.fieldType === "image") && (
                            <TableCell className="w-16 text-center">
                              {rec.imageUrl ? (
                                <button
                                  type="button"
                                  onClick={() => setPreviewImageModal(rec.imageUrl || null)}
                                  className="relative size-10 rounded-md border border-border/60 overflow-hidden bg-muted flex items-center justify-center hover:opacity-80 transition cursor-pointer mx-auto shadow-xs"
                                  title="Click to preview full image"
                                >
                                  <img
                                    src={rec.imageUrl}
                                    alt="Record Attachment"
                                    className="size-full object-cover"
                                  />
                                </button>
                              ) : (
                                <div className="size-10 rounded-md border border-border/40 bg-muted/40 flex items-center justify-center text-muted-foreground/40 mx-auto">
                                  <ImageIcon className="size-4" />
                                </div>
                              )}
                            </TableCell>
                          )}

                          {/* Dynamic Values */}
                          {activeTableColumns.map((col) => {
                            const val = rec.data?.[col.name];
                            return (
                              <TableCell key={col.id} className="whitespace-nowrap text-sm text-foreground">
                                {val !== undefined && val !== null && val !== "" ? (
                                  col.fieldType === "boolean" ? (
                                    val === true || val === "true" || val === 1 ? (
                                      <Badge className="bg-emerald-500/15 text-emerald-700 border-emerald-500/20 text-xs">
                                        Yes
                                      </Badge>
                                    ) : (
                                      <Badge variant="outline" className="text-muted-foreground text-xs">
                                        No
                                      </Badge>
                                    )
                                  ) : col.fieldType === "select" ? (
                                    <Badge variant="secondary" className="text-xs font-normal">
                                      {String(val)}
                                    </Badge>
                                  ) : col.fieldType === "decimal" ? (
                                    <span className="font-semibold font-mono">
                                      ${Number(val).toFixed(2)}
                                    </span>
                                  ) : col.fieldType === "number" ? (
                                    <span className="font-mono">{String(val)}</span>
                                  ) : (
                                    <span className="max-w-xs truncate block">{String(val)}</span>
                                  )
                                ) : (
                                  <span className="text-muted-foreground/40 text-xs">—</span>
                                )}
                              </TableCell>
                            );
                          })}

                          {/* Row Actions */}
                          <TableCell className="text-right whitespace-nowrap">
                            <Button
                              variant="ghost"
                              size="icon-sm"
                              onClick={() => handleDeleteRecord(rec.id)}
                              title="Delete this record"
                              className="text-destructive hover:bg-destructive/10 hover:text-destructive"
                            >
                              <Trash2 className="size-3.5" />
                            </Button>
                          </TableCell>
                        </TableRow>
                      ))
                    )}
                  </TableBody>
                </Table>
              </div>
            </CardContent>
          </Card>
        )}

        {/* -------------------------------------------------------------
            MODAL 1: ADD COLUMN (USER-FRIENDLY FOR NON-TECH PERSONS)
            ------------------------------------------------------------- */}
        <Dialog open={isAddColumnOpen} onOpenChange={setIsAddColumnOpen}>
          <DialogContent className="sm:max-w-2xl max-h-[90vh] overflow-y-auto">
            <DialogHeader>
              <DialogTitle className="flex items-center gap-2">
                <Plus className="size-5 text-primary" />
                <span>Create New Column for {pageTitle}</span>
              </DialogTitle>
              <DialogDescription>
                Configure the column settings below. Choose what kind of information users will enter, limits, and display options.
              </DialogDescription>
            </DialogHeader>

            <form onSubmit={handleCreateColumn} className="space-y-5 py-2">
              {/* SECTION 1: COLUMN NAME */}
              <div className="space-y-2 p-3.5 rounded-xl bg-muted/20 border border-border/60">
                <Label htmlFor="col-label" className="text-sm font-semibold">
                  1. What do you want to call this column? <span className="text-destructive">*</span>
                </Label>
                <Input
                  id="col-label"
                  placeholder="e.g. Customer Name, Unit Price, Expiry Date, Serial Code"
                  value={colLabel}
                  onChange={(e) => setColLabel(e.target.value)}
                  required
                  className="bg-background text-base"
                />
                <p className="text-xs text-muted-foreground">
                  This title will be shown on the table header and next to the input field in the entry dialog.
                </p>
              </div>

              {/* SECTION 2: DATA TYPE SELECTION (VISUAL CARDS) */}
              <div className="space-y-2">
                <Label className="text-sm font-semibold">
                  2. Select the type of information users will enter:
                </Label>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
                  {DATA_TYPES.map((dt) => {
                    const Icon = dt.icon;
                    const isSelected = colType === dt.type;
                    return (
                      <button
                        key={dt.type}
                        type="button"
                        onClick={() => {
                          setColType(dt.type);
                          if (dt.type === "textarea") {
                            setColMaxLength(500);
                            setColMaxLengthPreset("500");
                          } else if (dt.type === "text") {
                            setColMaxLength(255);
                            setColMaxLengthPreset("255");
                          }
                        }}
                        className={`flex flex-col items-start p-3 rounded-xl border text-left transition-all cursor-pointer ${
                          isSelected
                            ? "border-primary bg-primary/10 ring-2 ring-primary/20 shadow-xs"
                            : "border-border/60 hover:bg-muted/30 hover:border-border"
                        }`}
                      >
                        <div className={`p-1.5 rounded-lg mb-2 ${dt.color}`}>
                          <Icon className="size-4" />
                        </div>
                        <span className="font-semibold text-xs text-foreground">{dt.label}</span>
                        <span className="text-[11px] text-muted-foreground mt-0.5 line-clamp-2 leading-tight">
                          {dt.description}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* SECTION 3: TYPE-SPECIFIC SETTINGS */}
              {(colType === "text" || colType === "textarea") && (
                <div className="space-y-3 p-3.5 rounded-xl bg-muted/20 border border-border/60">
                  <div className="flex items-center justify-between">
                    <Label htmlFor="col-maxlen" className="text-sm font-semibold">
                      3. Maximum Character Length Limit
                    </Label>
                    <Badge variant="outline" className="text-xs font-mono">
                      {colMaxLength} characters max
                    </Badge>
                  </div>
                  <p className="text-xs text-muted-foreground">
                    Prevents users from typing too much text. Pick a quick preset or type a custom limit.
                  </p>

                  <div className="flex flex-wrap gap-2">
                    {[
                      { label: "Short (50 chars)", val: "50", num: 50 },
                      { label: "Medium (100 chars)", val: "100", num: 100 },
                      { label: "Standard (255 chars)", val: "255", num: 255 },
                      { label: "Long (500 chars)", val: "500", num: 500 },
                    ].map((preset) => (
                      <button
                        key={preset.val}
                        type="button"
                        onClick={() => {
                          setColMaxLengthPreset(preset.val);
                          setColMaxLength(preset.num);
                        }}
                        className={`px-3 py-1 text-xs rounded-full border transition cursor-pointer ${
                          colMaxLengthPreset === preset.val
                            ? "bg-primary text-primary-foreground border-primary font-medium"
                            : "border-border hover:bg-muted/40"
                        }`}
                      >
                        {preset.label}
                      </button>
                    ))}
                  </div>

                  <div className="pt-1">
                    <Input
                      id="col-maxlen"
                      type="number"
                      min="1"
                      max="5000"
                      value={colMaxLength}
                      onChange={(e) => {
                        const v = parseInt(e.target.value) || 255;
                        setColMaxLength(v);
                        setColMaxLengthPreset("custom");
                      }}
                      className="w-40 bg-background text-sm"
                    />
                  </div>
                </div>
              )}

              {/* DROPDOWN ENUM OPTIONS */}
              {colType === "select" && (
                <div className="space-y-3 p-3.5 rounded-xl bg-muted/20 border border-border/60">
                  <Label className="text-sm font-semibold">3. Where should the dropdown choices come from?</Label>

                  <div className="grid grid-cols-2 gap-3">
                    <button
                      type="button"
                      onClick={() => setColEnumMode("preset")}
                      className={`p-3 rounded-lg border text-left transition cursor-pointer ${
                        colEnumMode === "preset"
                          ? "border-primary bg-primary/10 ring-1 ring-primary/30"
                          : "border-border/60 hover:bg-muted/20"
                      }`}
                    >
                      <span className="font-semibold text-xs block">Use Enum Category</span>
                      <span className="text-[11px] text-muted-foreground">
                        Connect with existing dropdowns in the database
                      </span>
                    </button>

                    <button
                      type="button"
                      onClick={() => setColEnumMode("custom")}
                      className={`p-3 rounded-lg border text-left transition cursor-pointer ${
                        colEnumMode === "custom"
                          ? "border-primary bg-primary/10 ring-1 ring-primary/30"
                          : "border-border/60 hover:bg-muted/20"
                      }`}
                    >
                      <span className="font-semibold text-xs block">Type Custom Options</span>
                      <span className="text-[11px] text-muted-foreground">
                        Enter comma-separated choices for this column
                      </span>
                    </button>
                  </div>

                  {colEnumMode === "preset" ? (
                    <div className="space-y-1.5 pt-1">
                      <Label htmlFor="enum-cat" className="text-xs font-medium">
                        Select Existing Enum Category:
                      </Label>
                      {enumCategories.length > 0 ? (
                        <Select
                          value={colSelectedCategory}
                          onValueChange={(v) => v && setColSelectedCategory(v)}
                        >
                          <SelectTrigger id="enum-cat" className="bg-background">
                            <SelectValue placeholder="Choose enum category" />
                          </SelectTrigger>
                          <SelectContent>
                            {enumCategories.map((cat) => (
                              <SelectItem key={cat.category} value={cat.category}>
                                {cat.category} ({cat.count} options)
                              </SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                      ) : (
                        <p className="text-xs text-muted-foreground">
                          No enum categories found. You can add them under &quot;Enums &amp; Options&quot; or choose &quot;Type Custom Options&quot;.
                        </p>
                      )}
                    </div>
                  ) : (
                    <div className="space-y-1.5 pt-1">
                      <Label htmlFor="custom-opts" className="text-xs font-medium">
                        Custom Options (Separated by commas):
                      </Label>
                      <Input
                        id="custom-opts"
                        placeholder="e.g. Standard, Express, Priority, Overnight"
                        value={colCustomOptions}
                        onChange={(e) => setColCustomOptions(e.target.value)}
                        className="bg-background"
                      />
                    </div>
                  )}
                </div>
              )}

              {/* SECTION 4: VALIDATION & DISPLAY RULES */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 p-3.5 rounded-xl bg-muted/20 border border-border/60">
                <div className="space-y-1.5">
                  <Label htmlFor="col-placeholder" className="text-xs font-medium">
                    Helper Hint / Placeholder (Optional)
                  </Label>
                  <Input
                    id="col-placeholder"
                    placeholder="e.g. Enter full name or code"
                    value={colPlaceholder}
                    onChange={(e) => setColPlaceholder(e.target.value)}
                    className="bg-background text-sm"
                  />
                </div>

                <div className="space-y-1.5">
                  <Label htmlFor="col-default" className="text-xs font-medium">
                    Default Initial Value (Optional)
                  </Label>
                  <Input
                    id="col-default"
                    placeholder="e.g. In Stock or 0"
                    value={colDefaultValue}
                    onChange={(e) => setColDefaultValue(e.target.value)}
                    className="bg-background text-sm"
                  />
                </div>

                <div className="flex items-center gap-2 pt-2">
                  <Checkbox
                    id="col-req"
                    checked={colIsRequired}
                    onCheckedChange={(checked) => setColIsRequired(Boolean(checked))}
                  />
                  <Label htmlFor="col-req" className="text-xs font-medium cursor-pointer">
                    Is this field required? (Users must fill it in)
                  </Label>
                </div>

                <div className="flex items-center gap-2 pt-2">
                  <Checkbox
                    id="col-show-table"
                    checked={colShowInTable}
                    onCheckedChange={(checked) => setColShowInTable(Boolean(checked))}
                  />
                  <Label htmlFor="col-show-table" className="text-xs font-medium cursor-pointer">
                    Show as column in main table
                  </Label>
                </div>
              </div>

              {/* SECTION 5: LIVE INTERACTIVE PREVIEW */}
              <div className="p-3.5 rounded-xl bg-muted/10 border border-border/40 space-y-2">
                <div className="flex items-center gap-1.5 text-xs font-semibold text-muted-foreground uppercase tracking-wider">
                  <Sparkles className="size-3.5 text-primary" />
                  <span>Live Preview: How this field will look in the entry form</span>
                </div>
                <div className="p-3 rounded-lg bg-background border border-border/60">
                  <Label className="text-xs font-medium mb-1.5 block">
                    {colLabel.trim() || "Field Label"}{" "}
                    {colIsRequired && <span className="text-destructive">*</span>}
                  </Label>
                  {colType === "textarea" ? (
                    <Textarea
                      placeholder={colPlaceholder || "Enter detailed description..."}
                      disabled
                      rows={2}
                    />
                  ) : colType === "select" ? (
                    <Select disabled>
                      <SelectTrigger>
                        <SelectValue placeholder={colPlaceholder || "Select an option..."} />
                      </SelectTrigger>
                    </Select>
                  ) : colType === "boolean" ? (
                    <div className="flex items-center gap-2 py-1">
                      <Checkbox disabled />
                      <span className="text-xs text-muted-foreground">Yes / Checked</span>
                    </div>
                  ) : colType === "image" ? (
                    <div className="p-3 border border-dashed rounded-md text-center text-xs text-muted-foreground">
                      Click to upload image file
                    </div>
                  ) : (
                    <Input
                      type={colType === "number" || colType === "decimal" ? "number" : "text"}
                      placeholder={colPlaceholder || `Enter ${colLabel || "value"}...`}
                      disabled
                    />
                  )}
                </div>
              </div>

              <DialogFooter className="pt-2">
                <DialogClose render={<Button variant="outline" type="button">Cancel</Button>} />
                <Button type="submit" disabled={isSavingColumn} className="gap-2">
                  {isSavingColumn ? (
                    <>
                      <Spinner className="size-4" />
                      <span>Saving to DB...</span>
                    </>
                  ) : (
                    <>
                      <CheckCircle2 className="size-4" />
                      <span>Add Column to Database</span>
                    </>
                  )}
                </Button>
              </DialogFooter>
            </form>
          </DialogContent>
        </Dialog>

        {/* -------------------------------------------------------------
            MODAL 2: MANAGE COLUMNS (REORDER, TOGGLE VISIBILITY, DELETE)
            ------------------------------------------------------------- */}
        <Dialog open={isManageColumnsOpen} onOpenChange={setIsManageColumnsOpen}>
          <DialogContent className="sm:max-w-xl max-h-[85vh] overflow-y-auto">
            <DialogHeader>
              <DialogTitle className="flex items-center gap-2">
                <Columns3 className="size-5 text-primary" />
                <span>Manage Columns for {pageTitle}</span>
              </DialogTitle>
              <DialogDescription>
                View all custom columns stored in PostgreSQL. You can toggle table visibility or delete columns.
              </DialogDescription>
            </DialogHeader>

            <div className="space-y-3 py-2">
              <div className="rounded-xl border border-border/60 divide-y divide-border/60">
                {columns.map((col) => (
                  <div
                    key={col.id}
                    className="flex items-center justify-between p-3.5 hover:bg-muted/20 transition-colors"
                  >
                    <div className="space-y-1">
                      <div className="flex items-center gap-2">
                        <span className="font-semibold text-sm">{col.label}</span>
                        <Badge variant="secondary" className="text-[10px] uppercase font-mono">
                          {col.fieldType}
                        </Badge>
                        {col.maxLength && (
                          <Badge variant="outline" className="text-[10px] font-mono">
                            max {col.maxLength}
                          </Badge>
                        )}
                        {col.isRequired && (
                          <Badge variant="outline" className="text-[10px] text-amber-600 border-amber-500/30">
                            Required
                          </Badge>
                        )}
                      </div>
                      <p className="text-xs text-muted-foreground font-mono">
                        key: {col.name}
                        {col.options?.length > 0 && ` • options: [${col.options.join(", ")}]`}
                      </p>
                    </div>

                    <div className="flex items-center gap-2">
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => handleToggleColumnTable(col)}
                        title={col.showInTable ? "Hide from table" : "Show in table"}
                        className="gap-1 text-xs"
                      >
                        {col.showInTable ? (
                          <>
                            <Eye className="size-3.5 text-emerald-600" />
                            <span className="hidden sm:inline text-xs text-emerald-700">In Table</span>
                          </>
                        ) : (
                          <>
                            <EyeOff className="size-3.5 text-muted-foreground" />
                            <span className="hidden sm:inline text-xs text-muted-foreground">Hidden</span>
                          </>
                        )}
                      </Button>

                      <Button
                        variant="ghost"
                        size="icon-sm"
                        onClick={() => handleDeleteColumn(col)}
                        title="Delete column from database"
                        className="text-destructive hover:bg-destructive/10 hover:text-destructive"
                      >
                        <Trash2 className="size-3.5" />
                      </Button>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <DialogFooter className="pt-2">
              <Button
                variant="outline"
                size="sm"
                onClick={() => {
                  setIsManageColumnsOpen(false);
                  setIsAddColumnOpen(true);
                }}
                className="gap-1.5 mr-auto"
              >
                <Plus className="size-3.5" />
                <span>Add Another Column</span>
              </Button>
              <DialogClose render={<Button type="button">Done</Button>} />
            </DialogFooter>
          </DialogContent>
        </Dialog>

        {/* -------------------------------------------------------------
            MODAL 3: DYNAMIC "ADD ENTRY" DIALOG
            ------------------------------------------------------------- */}
        <Dialog open={isAddRecordOpen} onOpenChange={setIsAddRecordOpen}>
          <DialogContent className="sm:max-w-xl max-h-[85vh] overflow-y-auto">
            <DialogHeader>
              <DialogTitle>{dialogConfig.dialogTitle || "Add New Entry"}</DialogTitle>
              <DialogDescription>
                {dialogConfig.dialogDescription || "Fill out the fields below."}
              </DialogDescription>
            </DialogHeader>

            <form onSubmit={handleCreateRecord} className="space-y-4 py-2">
              {columns.map((col) => (
                <div key={col.id} className="space-y-1.5">
                  <div className="flex items-center justify-between">
                    <Label htmlFor={`record-${col.name}`}>
                      {col.label} {col.isRequired && <span className="text-destructive">*</span>}
                    </Label>
                    {col.maxLength && (col.fieldType === "text" || col.fieldType === "textarea") && (
                      <span className="text-[11px] text-muted-foreground font-mono">
                        {String(recordFormData[col.name] || "").length} / {col.maxLength}
                      </span>
                    )}
                  </div>

                  {col.fieldType === "textarea" ? (
                    <Textarea
                      id={`record-${col.name}`}
                      placeholder={col.placeholder || `Enter ${col.label}`}
                      maxLength={col.maxLength || undefined}
                      value={recordFormData[col.name] || ""}
                      onChange={(e) =>
                        setRecordFormData((prev) => ({ ...prev, [col.name]: e.target.value }))
                      }
                      required={col.isRequired}
                      rows={3}
                    />
                  ) : col.fieldType === "select" ? (
                    <Select
                      value={recordFormData[col.name] || ""}
                      onValueChange={(v) =>
                        setRecordFormData((prev) => ({ ...prev, [col.name]: v }))
                      }
                    >
                      <SelectTrigger id={`record-${col.name}`}>
                        <SelectValue placeholder={col.placeholder || "Select option"} />
                      </SelectTrigger>
                      <SelectContent>
                        {col.options.map((opt) => (
                          <SelectItem key={opt} value={opt}>
                            {opt}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  ) : col.fieldType === "boolean" ? (
                    <div className="flex items-center gap-2 pt-1">
                      <Checkbox
                        id={`record-${col.name}`}
                        checked={Boolean(recordFormData[col.name])}
                        onCheckedChange={(checked) =>
                          setRecordFormData((prev) => ({ ...prev, [col.name]: Boolean(checked) }))
                        }
                      />
                      <label htmlFor={`record-${col.name}`} className="text-xs cursor-pointer">
                        {col.placeholder || "Yes / Active"}
                      </label>
                    </div>
                  ) : col.fieldType === "image" ? (
                    <div className="space-y-2">
                      <input
                        ref={fileInputRef}
                        type="file"
                        accept="image/*"
                        onChange={handleImageChange}
                        className="hidden"
                      />
                      {recordImagePreview ? (
                        <div className="relative size-24 rounded-lg border border-border/80 overflow-hidden group">
                          <img
                            src={recordImagePreview}
                            alt="Selected"
                            className="size-full object-cover"
                          />
                          <button
                            type="button"
                            onClick={() => {
                              setRecordImageFile(null);
                              setRecordImagePreview(null);
                              if (fileInputRef.current) fileInputRef.current.value = "";
                            }}
                            className="absolute top-1 right-1 p-1 bg-background/90 rounded-full shadow text-destructive hover:bg-destructive hover:text-destructive-foreground transition"
                          >
                            <X className="size-3" />
                          </button>
                        </div>
                      ) : (
                        <button
                          type="button"
                          onClick={() => fileInputRef.current?.click()}
                          className="w-full flex items-center justify-center gap-2 p-4 border border-dashed border-border/80 rounded-lg hover:bg-muted/20 transition cursor-pointer text-xs text-muted-foreground"
                        >
                          <Upload className="size-4 text-primary" />
                          <span>Click to select unencrypted photo</span>
                        </button>
                      )}
                    </div>
                  ) : col.fieldType === "date" ? (
                    <Input
                      id={`record-${col.name}`}
                      type="date"
                      value={recordFormData[col.name] || ""}
                      onChange={(e) =>
                        setRecordFormData((prev) => ({ ...prev, [col.name]: e.target.value }))
                      }
                      required={col.isRequired}
                    />
                  ) : col.fieldType === "decimal" ? (
                    <div className="relative">
                      <span className="absolute left-3 top-2.5 text-xs text-muted-foreground">$</span>
                      <Input
                        id={`record-${col.name}`}
                        type="number"
                        step="0.01"
                        placeholder={col.placeholder || "0.00"}
                        value={recordFormData[col.name] || ""}
                        onChange={(e) =>
                          setRecordFormData((prev) => ({ ...prev, [col.name]: e.target.value }))
                        }
                        required={col.isRequired}
                        className="pl-7"
                      />
                    </div>
                  ) : col.fieldType === "number" ? (
                    <Input
                      id={`record-${col.name}`}
                      type="number"
                      placeholder={col.placeholder || "0"}
                      value={recordFormData[col.name] || ""}
                      onChange={(e) =>
                        setRecordFormData((prev) => ({ ...prev, [col.name]: e.target.value }))
                      }
                      required={col.isRequired}
                    />
                  ) : (
                    <Input
                      id={`record-${col.name}`}
                      type="text"
                      maxLength={col.maxLength || undefined}
                      placeholder={col.placeholder || `Enter ${col.label}`}
                      value={recordFormData[col.name] || ""}
                      onChange={(e) =>
                        setRecordFormData((prev) => ({ ...prev, [col.name]: e.target.value }))
                      }
                      required={col.isRequired}
                    />
                  )}
                </div>
              ))}

              <DialogFooter className="pt-3">
                <DialogClose render={<Button variant="outline" type="button">Cancel</Button>} />
                <Button type="submit" disabled={isSavingRecord} className="gap-2">
                  {isSavingRecord ? (
                    <>
                      <Spinner className="size-4" />
                      <span>Saving...</span>
                    </>
                  ) : (
                    <>
                      <CheckCircle2 className="size-4" />
                      <span>{dialogConfig.submitLabel || "Save Record"}</span>
                    </>
                  )}
                </Button>
              </DialogFooter>
            </form>
          </DialogContent>
        </Dialog>

        {/* MODAL 5: ENLARGED IMAGE PREVIEW */}
        {previewImageModal && (
          <Dialog open={Boolean(previewImageModal)} onOpenChange={() => setPreviewImageModal(null)}>
            <DialogContent className="sm:max-w-lg p-3">
              <div className="relative rounded-lg overflow-hidden max-h-[80vh] flex items-center justify-center bg-black/5">
                <img
                  src={previewImageModal}
                  alt="Full preview"
                  className="max-h-[75vh] w-auto object-contain rounded-md"
                />
              </div>
            </DialogContent>
          </Dialog>
        )}
      </div>
    </Shell>
  );
}
