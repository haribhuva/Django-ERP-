from django.contrib import admin
from .models import Order


@admin.register(Order)
class OrderAdmin(admin.ModelAdmin):
    list_display = ('order_number', 'customer_name', 'status', 'total_amount', 'item_count', 'has_image', 'order_date')
    search_fields = ('order_number', 'customer_name')
    list_filter = ('status',)

    @admin.display(boolean=True, description="Has Image")
    def has_image(self, obj):
        return bool(obj.image)
