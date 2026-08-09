from django.contrib import admin
from .models import Inventory

# Register your models here.
@admin.register(Inventory)
class InventoryAdmin(admin.ModelAdmin):
	list_display = ("sku", "name", "category", "stock", "reorder_point", "price", "status")
	search_fields = ("sku", "name", "category")
	list_filter = ("category",)
