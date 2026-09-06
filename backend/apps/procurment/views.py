import json
from django.http import HttpResponse, JsonResponse
from django.views.decorators.csrf import csrf_exempt
from django.views.decorators.http import require_http_methods

from .models import ProcurementOrder


def serialize_procurement(order: ProcurementOrder) -> dict:
    return {
        "id": order.id,
        "orderNumber": order.order_number,
        "vendorName": order.vendor_name,
        "itemsSummary": order.items_summary,
        "totalAmount": float(order.total_amount),
        "status": order.status,
        "requestDate": order.request_date.isoformat(),
    }


@csrf_exempt
@require_http_methods(["GET", "POST", "PATCH", "DELETE", "OPTIONS"])
def procurement_views(request):
    if request.method == "OPTIONS":
        response = HttpResponse(status=200)
        response["Access-Control-Allow-Origin"] = "*"
        response["Access-Control-Allow-Methods"] = "GET, POST, PATCH, DELETE, OPTIONS"
        response["Access-Control-Allow-Headers"] = "Content-Type, Authorization"
        return response

    if request.method == "GET":
        orders = [serialize_procurement(p) for p in ProcurementOrder.objects.all()]
        response = JsonResponse({"orders": orders, "count": len(orders)}, status=200)
        response["Access-Control-Allow-Origin"] = "*"
        return response

    if request.method == "DELETE":
        po_id = request.GET.get("id")
        if not po_id:
            try:
                b = json.loads(request.body or "{}")
                po_id = b.get("id")
            except Exception:
                pass
        if not po_id:
            response = JsonResponse({"message": "Procurement id required"}, status=400)
            response["Access-Control-Allow-Origin"] = "*"
            return response

        deleted_count, _ = ProcurementOrder.objects.filter(id=po_id).delete()
        if deleted_count == 0:
            response = JsonResponse({"message": "Procurement order not found"}, status=404)
            response["Access-Control-Allow-Origin"] = "*"
            return response

        response = JsonResponse({"message": "Procurement order deleted"}, status=200)
        response["Access-Control-Allow-Origin"] = "*"
        return response

    try:
        payload = json.loads(request.body or "{}")
    except json.JSONDecodeError:
        response = JsonResponse({"message": "Invalid JSON body"}, status=400)
        response["Access-Control-Allow-Origin"] = "*"
        return response

    if request.method == "PATCH":
        po_id = payload.get("id")
        if not po_id:
            response = JsonResponse({"message": "Procurement id required"}, status=400)
            response["Access-Control-Allow-Origin"] = "*"
            return response
        try:
            po = ProcurementOrder.objects.get(id=po_id)
            if "status" in payload:
                po.status = payload["status"]
            po.save()
            response = JsonResponse({"order": serialize_procurement(po)}, status=200)
            response["Access-Control-Allow-Origin"] = "*"
            return response
        except ProcurementOrder.DoesNotExist:
            response = JsonResponse({"message": "Procurement order not found"}, status=404)
            response["Access-Control-Allow-Origin"] = "*"
            return response

    if request.method == "POST":
        order_number = str(payload.get("orderNumber", "")).strip()
        vendor_name = str(payload.get("vendorName", "")).strip()
        items_summary = str(payload.get("itemsSummary", "")).strip()
        total_amount = payload.get("totalAmount", 0)
        status = str(payload.get("status", "Pending")).strip()

        if not order_number or not vendor_name:
            response = JsonResponse({"message": "Order number and vendor name are required"}, status=400)
            response["Access-Control-Allow-Origin"] = "*"
            return response

        po = ProcurementOrder.objects.create(
            order_number=order_number,
            vendor_name=vendor_name,
            items_summary=items_summary,
            total_amount=total_amount,
            status=status,
        )
        response = JsonResponse({"order": serialize_procurement(po)}, status=201)
        response["Access-Control-Allow-Origin"] = "*"
        return response
