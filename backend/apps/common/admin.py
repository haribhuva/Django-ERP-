from django.contrib import admin
from .models import DropdownOption, PageColumnSchema, PageDialogConfig, PageRecord


@admin.register(DropdownOption)
class DropdownOptionAdmin(admin.ModelAdmin):
    list_display = ("category", "label", "value", "order", "is_active", "updated_at")
    list_filter = ("category", "is_active")
    search_fields = ("label", "value", "category")
    list_editable = ("order", "is_active")
    ordering = ("category", "order", "label")


@admin.register(PageColumnSchema)
class PageColumnSchemaAdmin(admin.ModelAdmin):
    list_display = ("id", "page", "label", "name", "field_type", "max_length", "is_required", "show_in_table", "display_order", "is_active", "updated_at")
    list_filter = ("page", "field_type", "is_required", "show_in_table", "is_active")
    search_fields = ("label", "name", "page", "placeholder")
    list_editable = ("show_in_table", "display_order", "is_active")
    ordering = ("page", "display_order", "id")


@admin.register(PageDialogConfig)
class PageDialogConfigAdmin(admin.ModelAdmin):
    list_display = ("id", "page", "dialog_title", "submit_label", "updated_at")
    search_fields = ("page", "dialog_title", "dialog_description")


@admin.register(PageRecord)
class PageRecordAdmin(admin.ModelAdmin):
    list_display = ("id", "page", "get_data_summary", "has_image", "created_at", "updated_at")
    list_filter = ("page", "created_at")
    search_fields = ("page", "data")
    readonly_fields = ("created_at", "updated_at")

    @admin.display(description="Data Summary")
    def get_data_summary(self, obj):
        if not obj.data:
            return "—"
        items = [f"{k}: {v}" for k, v in list(obj.data.items())[:3]]
        summary = ", ".join(items)
        if len(obj.data) > 3:
            summary += f" (+{len(obj.data) - 3} more)"
        return summary

    @admin.display(boolean=True, description="Has Image")
    def has_image(self, obj):
        return bool(obj.image)
