from decimal import Decimal

from django.db.models import DecimalField, ExpressionWrapper, F, Sum
from django.http import JsonResponse
from django.views.decorators.csrf import csrf_exempt
from django.views.decorators.http import require_http_methods

from apps.inventory.models import Inventory
from apps.orders.models import Order

@csrf_exempt
@require_http_methods(["GET"])
def homepage_view(request):
    valuation = Inventory.objects.aggregate(
        total=Sum(
            ExpressionWrapper(
                F('stock') * F('price'),
                output_field=DecimalField(max_digits=18, decimal_places=2),
            )
        )
    )['total'] or Decimal('0')

    inventory_items = Inventory.objects.order_by('-id')[:3]
    orders = Order.objects.order_by('-order_date')[:3]

    return JsonResponse(
        {
            "status": "success",
            "message": "Dashboard data loaded successfully from Django!",
            "stats": {
                "inventoryCount": Inventory.objects.count(),
                "totalValuation": float(valuation),
                "lowStockCount": Inventory.objects.filter(stock__gt=0, stock__lte=F('reorder_point')).count(),
                "outOfStockCount": Inventory.objects.filter(stock__lte=0).count(),
                "orderCount": Order.objects.count(),
            },
            "featuredInventory": [
                {
                    "id": item.id,
                    "name": item.name,
                    "sku": item.sku,
                    "stock": item.stock,
                    "status": item.status,
                }
                for item in inventory_items
            ],
            "recentOrders": [
                {
                    "id": order.id,
                    "orderNumber": order.order_number,
                    "customerName": order.customer_name,
                    "status": order.status,
                    "totalAmount": float(order.total_amount),
                    "itemCount": order.item_count,
                    "orderDate": order.order_date.isoformat(),
                }
                for order in orders
            ],
        },
        status=200
    )