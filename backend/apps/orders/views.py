import json

from django.http import HttpResponse, JsonResponse
from django.views.decorators.csrf import csrf_exempt
from django.views.decorators.http import require_http_methods

from .models import Order


def serialize_order(order: Order) -> dict:
    return {
        'id': order.id,
        'orderNumber': order.order_number,
        'customerName': order.customer_name,
        'status': order.status,
        'totalAmount': float(order.total_amount),
        'itemCount': order.item_count,
        'orderDate': order.order_date.isoformat(),
    }


@csrf_exempt
@require_http_methods(["GET", "POST", "PATCH", "DELETE", "OPTIONS"])
def orders_view(request):
    if request.method == 'OPTIONS':
        response = HttpResponse(status=200)
        response['Access-Control-Allow-Origin'] = '*'
        response['Access-Control-Allow-Methods'] = 'GET, POST, PATCH, DELETE, OPTIONS'
        response['Access-Control-Allow-Headers'] = 'Content-Type'
        return response

    if request.method == 'GET':
        orders = [serialize_order(order) for order in Order.objects.all()]
        response = JsonResponse({'orders': orders}, status=200)
        response['Access-Control-Allow-Origin'] = '*'
        return response

    if request.method == 'DELETE':
        order_id = request.GET.get('id')
        if not order_id:
            try:
                body = json.loads(request.body or '{}')
                order_id = body.get('id')
            except Exception:
                order_id = None
        if not order_id:
            response = JsonResponse({'message': 'Order ID is required'}, status=400)
            response['Access-Control-Allow-Origin'] = '*'
            return response
        try:
            order = Order.objects.get(id=order_id)
            order.delete()
            response = JsonResponse({'message': 'Order deleted successfully'}, status=200)
            response['Access-Control-Allow-Origin'] = '*'
            return response
        except Order.DoesNotExist:
            response = JsonResponse({'message': 'Order not found'}, status=404)
            response['Access-Control-Allow-Origin'] = '*'
            return response

    try:
        payload = json.loads(request.body or '{}')
    except json.JSONDecodeError:
        response = JsonResponse({'message': 'Invalid JSON body'}, status=400)
        response['Access-Control-Allow-Origin'] = '*'
        return response

    if request.method == 'PATCH':
        order_id = payload.get('id')
        if not order_id:
            response = JsonResponse({'message': 'Order ID is required'}, status=400)
            response['Access-Control-Allow-Origin'] = '*'
            return response
        try:
            order = Order.objects.get(id=order_id)
            if 'status' in payload:
                order.status = payload['status']
            order.save()
            response = JsonResponse({'order': serialize_order(order)}, status=200)
            response['Access-Control-Allow-Origin'] = '*'
            return response
        except Order.DoesNotExist:
            response = JsonResponse({'message': 'Order not found'}, status=404)
            response['Access-Control-Allow-Origin'] = '*'
            return response

    order_number = str(payload.get('orderNumber', '')).strip()
    customer_name = str(payload.get('customerName', '')).strip()
    status = str(payload.get('status', Order.Status.PENDING)).strip() or Order.Status.PENDING
    total_amount = payload.get('totalAmount', 0)
    item_count = int(payload.get('itemCount', 0) or 0)

    if not order_number or not customer_name:
        response = JsonResponse({'message': 'Order number and customer name are required'}, status=400)
        response['Access-Control-Allow-Origin'] = '*'
        return response

    order = Order.objects.create(
        order_number=order_number,
        customer_name=customer_name,
        status=status,
        total_amount=total_amount,
        item_count=item_count,
    )
    response = JsonResponse({'order': serialize_order(order)}, status=201)
    response['Access-Control-Allow-Origin'] = '*'
    return response
