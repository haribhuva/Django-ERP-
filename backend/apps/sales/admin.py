from django.contrib import admin
from .models import SaleInvoice


@admin.register(SaleInvoice)
class SaleInvoiceAdmin(admin.ModelAdmin):
    list_display = ("invoice_number", "client_name", "amount", "payment_status", "payment_method", "has_image", "invoice_date")
    list_filter = ("payment_status", "payment_method")
    search_fields = ("invoice_number", "client_name")
    ordering = ("-invoice_date",)

    @admin.display(boolean=True, description="Has Image")
    def has_image(self, obj):
        return bool(obj.image)
