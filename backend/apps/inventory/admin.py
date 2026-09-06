from django.contrib import admin
from .models import Inventory, InventoryFieldSchema


@admin.register(InventoryFieldSchema)
class InventoryFieldSchemaAdmin(admin.ModelAdmin):
    list_display = (
        "label",
        "name",
        "field_type",
        "is_required",
        "show_in_table",
        "display_order",
        "is_active",
        "updated_at",
    )
    list_filter = ("field_type", "is_required", "show_in_table", "is_active")
    search_fields = ("label", "name")
    list_editable = ("show_in_table", "display_order", "is_active")
    ordering = ("display_order", "id")
    fieldsets = (
        (None, {
            "fields": ("label", "name", "field_type", "options"),
        }),
        ("UI & Display", {
            "fields": ("placeholder", "default_value", "show_in_table", "display_order", "is_active"),
        }),
        ("Validation", {
            "fields": ("is_required",),
        }),
    )


@admin.register(Inventory)
class InventoryAdmin(admin.ModelAdmin):
    list_display = ("sku", "name", "category", "stock", "reorder_point", "price", "status")
    search_fields = ("sku", "name", "category", "product_code")
    list_filter = ("category",)
    readonly_fields = ("status",)

