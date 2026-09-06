from django.core.management.base import BaseCommand
from apps.common.models import DropdownOption


class Command(BaseCommand):
    help = "Seeds starter dropdown enum options for categories, units, locations, and statuses"

    def handle(self, *args, **options):
        initial_enums = [
            # Product Categories
            ("product_category", "Hardware", "Hardware", 1),
            ("product_category", "Machinery", "Machinery", 2),
            ("product_category", "Electronics", "Electronics", 3),
            ("product_category", "Consumables", "Consumables", 4),
            ("product_category", "Raw Materials", "Raw Materials", 5),
            ("product_category", "Spare Parts", "Spare Parts", 6),

            # Units of Measure
            ("unit_of_measure", "Pieces (pcs)", "Pieces", 1),
            ("unit_of_measure", "Boxes (bx)", "Boxes", 2),
            ("unit_of_measure", "Pallets (plt)", "Pallets", 3),
            ("unit_of_measure", "Kilograms (kg)", "Kilograms", 4),
            ("unit_of_measure", "Liters (L)", "Liters", 5),
            ("unit_of_measure", "Meters (m)", "Meters", 6),

            # Warehouse Locations
            ("warehouse_location", "Main Warehouse - Rack A", "Rack A", 1),
            ("warehouse_location", "Main Warehouse - Zone B", "Zone B", 2),
            ("warehouse_location", "Cold Storage Bay", "Cold Storage", 3),
            ("warehouse_location", "Bulk Yard C", "Bulk Yard C", 4),
            ("warehouse_location", "In Transit", "In Transit", 5),

            # Payment Methods
            ("payment_method", "Wire Transfer", "Wire Transfer", 1),
            ("payment_method", "Corporate Card", "Corporate Card", 2),
            ("payment_method", "Net 30 Terms", "Net 30 Terms", 3),
            ("payment_method", "Cash on Delivery", "Cash on Delivery", 4),

            # Order Statuses
            ("order_status", "Pending", "Pending", 1),
            ("order_status", "Confirmed", "Confirmed", 2),
            ("order_status", "Shipped", "Shipped", 3),
            ("order_status", "Delivered", "Delivered", 4),
            ("order_status", "Cancelled", "Cancelled", 5),
        ]

        count = 0
        for category, label, value, order in initial_enums:
            _, created = DropdownOption.objects.get_or_create(
                category=category,
                value=value,
                defaults={"label": label, "order": order, "is_active": True},
            )
            if created:
                count += 1

        self.stdout.write(
            self.style.SUCCESS(f"Successfully seeded {count} dropdown enum options.")
        )
