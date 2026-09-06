from django.core.management.base import BaseCommand
from apps.inventory.models import InventoryFieldSchema


class Command(BaseCommand):
    help = "Seeds starter dynamic columns for the Inventory ERP"

    def handle(self, *args, **options):
        initial_fields = [
            {
                "name": "batch_number",
                "label": "Batch / Lot No.",
                "field_type": "text",
                "placeholder": "e.g. BATCH-2026-A",
                "is_required": False,
                "show_in_table": True,
                "display_order": 1,
            },
            {
                "name": "bin_location",
                "label": "Warehouse Bin",
                "field_type": "text",
                "placeholder": "e.g. Aisle 3, Rack B-12",
                "is_required": False,
                "show_in_table": True,
                "display_order": 2,
            },
            {
                "name": "unit_of_measure",
                "label": "Unit (UOM)",
                "field_type": "select",
                "options": ["Pieces", "Boxes", "Pallets", "Kilograms", "Liters", "Meters"],
                "default_value": "Pieces",
                "is_required": False,
                "show_in_table": True,
                "display_order": 3,
            },
            {
                "name": "supplier",
                "label": "Primary Supplier",
                "field_type": "text",
                "placeholder": "e.g. Apex Industrial Supplies",
                "is_required": False,
                "show_in_table": True,
                "display_order": 4,
            },
            {
                "name": "expiry_date",
                "label": "Expiry Date",
                "field_type": "date",
                "is_required": False,
                "show_in_table": False,
                "display_order": 5,
            },
        ]

        created_count = 0
        for f in initial_fields:
            _, created = InventoryFieldSchema.objects.get_or_create(
                name=f["name"],
                defaults=f,
            )
            if created:
                created_count += 1

        self.stdout.write(
            self.style.SUCCESS(
                f"Seeded {created_count} default columns into InventoryFieldSchema."
            )
        )
