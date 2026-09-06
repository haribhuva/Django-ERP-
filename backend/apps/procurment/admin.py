from django.contrib import admin
from .models import ProcurementOrder


@admin.register(ProcurementOrder)
class ProcurementOrderAdmin(admin.ModelAdmin):
    list_display = ("order_number", "vendor_name", "total_amount", "status", "has_image", "request_date")
    list_filter = ("status",)
    search_fields = ("order_number", "vendor_name")
    ordering = ("-request_date",)

    @admin.display(boolean=True, description="Has Image")
    def has_image(self, obj):
        return bool(obj.image)
