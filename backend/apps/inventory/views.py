import json

from django.http import HttpResponse, JsonResponse
from django.views.decorators.csrf import csrf_exempt
from django.views.decorators.http import require_http_methods

from .models import Inventory


def serialize_inventory(item: Inventory) -> dict:
    return {
        'id': item.id,
        'sku': item.sku,
        'name': item.name,
        'category': item.category,
        'stock': item.stock,
        'reorderPoint': item.reorder_point,
        'price': float(item.price),
        'status': item.status,
    }

@csrf_exempt
@require_http_methods(["GET", "POST", "DELETE", "OPTIONS"])
def inventory_views(request):
    if request.method == 'OPTIONS':
        response = HttpResponse(status=200)
        response['Access-Control-Allow-Origin'] = '*'
        response['Access-Control-Allow-Methods'] = 'GET, POST, DELETE, OPTIONS'
        response['Access-Control-Allow-Headers'] = 'Content-Type'
        return response

    if request.method == 'GET':
        items = [serialize_inventory(item) for item in Inventory.objects.all()]
        response = JsonResponse({'items': items}, status=200)
        response['Access-Control-Allow-Origin'] = '*'
        return response

    try:
        payload = json.loads(request.body or '{}')
    except json.JSONDecodeError:
        response = JsonResponse({'message': 'Invalid JSON body'}, status=400)
        response['Access-Control-Allow-Origin'] = '*'
        return response

    if request.method == 'POST':
        sku = str(payload.get('sku', '')).strip().upper()
        name = str(payload.get('name', '')).strip()
        category = str(payload.get('category', '')).strip() or 'Hardware'
        stock = int(payload.get('stock', 0) or 0)
        reorder_point = int(payload.get('reorderPoint', 0) or 0)
        price = payload.get('price', 0)

        if not sku or not name or price in ('', None):
            response = JsonResponse({'message': 'SKU, name, and price are required'}, status=400)
            response['Access-Control-Allow-Origin'] = '*'
            return response

        item = Inventory.objects.create(
            serial_number=sku,
            product_code=sku,
            product_name=name,
            sku=sku,
            name=name,
            category=category,
            stock=stock,
            reorder_point=reorder_point,
            price=price,
        )
        response = JsonResponse({'item': serialize_inventory(item)}, status=201)
        response['Access-Control-Allow-Origin'] = '*'
        return response

    item_id = payload.get('id')
    if not item_id:
        response = JsonResponse({'message': 'Item id is required'}, status=400)
        response['Access-Control-Allow-Origin'] = '*'
        return response

    deleted_count, _ = Inventory.objects.filter(id=item_id).delete()
    if deleted_count == 0:
        response = JsonResponse({'message': 'Inventory item not found'}, status=404)
        response['Access-Control-Allow-Origin'] = '*'
        return response

    response = JsonResponse({'message': 'Inventory item deleted'}, status=200)
    response['Access-Control-Allow-Origin'] = '*'
    return response