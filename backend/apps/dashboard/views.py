from django.http import HttpResponse, JsonResponse
from django.views.decorators.csrf import csrf_exempt
from django.views.decorators.http import require_http_methods
from django.db.models import Sum, F

from apps.inventory.models import Inventory
from apps.orders.models import Order
from apps.sales.models import SaleInvoice
from apps.procurment.models import ProcurementOrder


@csrf_exempt
@require_http_methods(["GET", "OPTIONS"])
def dashboard_stats_view(request):
    if request.method == "OPTIONS":
        response = HttpResponse(status=200)
        response["Access-Control-Allow-Origin"] = "*"
        response["Access-Control-Allow-Methods"] = "GET, OPTIONS"
        response["Access-Control-Allow-Headers"] = "Content-Type, Authorization"
        return response

    inventory_items = Inventory.objects.all()
    inventory_count = inventory_items.count()

    total_valuation = 0.0
    low_stock_count = 0
    out_of_stock_count = 0

    for item in inventory_items:
        total_valuation += float(item.stock * item.price)
        if item.stock <= 0:
            out_of_stock_count += 1
        elif item.stock <= item.reorder_point:
            low_stock_count += 1

    orders = Order.objects.all()
    order_count = orders.count()
    total_order_value = float(orders.aggregate(total=Sum('total_amount'))['total'] or 0.0)

    sales = SaleInvoice.objects.all()
    sales_count = sales.count()
    total_revenue = float(sales.filter(payment_status='Paid').aggregate(total=Sum('amount'))['total'] or 0.0)

    procurements = ProcurementOrder.objects.all()
    procurement_count = procurements.count()

    recent_products = [
        {
            "id": i.id,
            "sku": i.sku,
            "name": i.name,
            "category": i.category,
            "stock": i.stock,
            "price": float(i.price),
            "status": i.status,
            "imageUrl": f"/upload/{i.image}" if i.image else None,
        }
        for i in inventory_items.order_by("-id")[:5]
    ]

    recent_orders = [
        {
            "id": o.id,
            "orderNumber": o.order_number,
            "customerName": o.customer_name,
            "status": o.status,
            "totalAmount": float(o.total_amount),
            "orderDate": o.order_date.isoformat(),
        }
        for o in orders.order_by("-order_date")[:5]
    ]

    data = {
        "stats": {
            "inventoryCount": inventory_count,
            "totalValuation": round(total_valuation, 2),
            "lowStockCount": low_stock_count,
            "outOfStockCount": out_of_stock_count,
            "orderCount": order_count,
            "totalOrderValue": round(total_order_value, 2),
            "salesCount": sales_count,
            "totalRevenue": round(total_revenue, 2),
            "procurementCount": procurement_count,
        },
        "inventoryCount": inventory_count,
        "totalValuation": round(total_valuation, 2),
        "lowStockCount": low_stock_count,
        "outOfStockCount": out_of_stock_count,
        "orderCount": order_count,
        "totalOrderValue": round(total_order_value, 2),
        "salesCount": sales_count,
        "totalRevenue": round(total_revenue, 2),
        "procurementCount": procurement_count,
        "featuredInventory": recent_products,
        "recentProducts": recent_products,
        "recentOrders": recent_orders,
    }

    response = JsonResponse(data, status=200)
    response["Access-Control-Allow-Origin"] = "*"
    return response