import json
from django.http import HttpResponse, JsonResponse
from django.views.decorators.csrf import csrf_exempt
from django.views.decorators.http import require_http_methods

from .models import SaleInvoice


def serialize_sale(sale: SaleInvoice) -> dict:
    return {
        "id": sale.id,
        "invoiceNumber": sale.invoice_number,
        "clientName": sale.client_name,
        "itemsDescription": sale.items_description,
        "amount": float(sale.amount),
        "paymentStatus": sale.payment_status,
        "paymentMethod": sale.payment_method,
        "invoiceDate": sale.invoice_date.isoformat(),
    }


@csrf_exempt
@require_http_methods(["GET", "POST", "PATCH", "DELETE", "OPTIONS"])
def sales_views(request):
    if request.method == "OPTIONS":
        response = HttpResponse(status=200)
        response["Access-Control-Allow-Origin"] = "*"
        response["Access-Control-Allow-Methods"] = "GET, POST, PATCH, DELETE, OPTIONS"
        response["Access-Control-Allow-Headers"] = "Content-Type, Authorization"
        return response

    if request.method == "GET":
        sales = [serialize_sale(s) for s in SaleInvoice.objects.all()]
        response = JsonResponse({"sales": sales, "count": len(sales)}, status=200)
        response["Access-Control-Allow-Origin"] = "*"
        return response

    if request.method == "DELETE":
        sale_id = request.GET.get("id")
        if not sale_id:
            try:
                b = json.loads(request.body or "{}")
                sale_id = b.get("id")
            except Exception:
                pass
        if not sale_id:
            response = JsonResponse({"message": "Sale id required"}, status=400)
            response["Access-Control-Allow-Origin"] = "*"
            return response

        deleted_count, _ = SaleInvoice.objects.filter(id=sale_id).delete()
        if deleted_count == 0:
            response = JsonResponse({"message": "Sale invoice not found"}, status=404)
            response["Access-Control-Allow-Origin"] = "*"
            return response

        response = JsonResponse({"message": "Sale invoice deleted"}, status=200)
        response["Access-Control-Allow-Origin"] = "*"
        return response

    try:
        payload = json.loads(request.body or "{}")
    except json.JSONDecodeError:
        response = JsonResponse({"message": "Invalid JSON payload"}, status=400)
        response["Access-Control-Allow-Origin"] = "*"
        return response

    if request.method == "PATCH":
        sale_id = payload.get("id")
        if not sale_id:
            response = JsonResponse({"message": "Sale id required"}, status=400)
            response["Access-Control-Allow-Origin"] = "*"
            return response
        try:
            sale = SaleInvoice.objects.get(id=sale_id)
            if "paymentStatus" in payload:
                sale.payment_status = payload["paymentStatus"]
            sale.save()
            response = JsonResponse({"sale": serialize_sale(sale)}, status=200)
            response["Access-Control-Allow-Origin"] = "*"
            return response
        except SaleInvoice.DoesNotExist:
            response = JsonResponse({"message": "Sale invoice not found"}, status=404)
            response["Access-Control-Allow-Origin"] = "*"
            return response

    if request.method == "POST":
        invoice_number = str(payload.get("invoiceNumber", "")).strip()
        client_name = str(payload.get("clientName", "")).strip()
        items_description = str(payload.get("itemsDescription", "")).strip()
        amount = payload.get("amount", 0)
        payment_status = str(payload.get("paymentStatus", SaleInvoice.Status.PENDING)).strip()
        payment_method = str(payload.get("paymentMethod", "Wire Transfer")).strip()

        if not invoice_number or not client_name:
            response = JsonResponse({"message": "Invoice number and client name are required"}, status=400)
            response["Access-Control-Allow-Origin"] = "*"
            return response

        sale = SaleInvoice.objects.create(
            invoice_number=invoice_number,
            client_name=client_name,
            items_description=items_description,
            amount=amount,
            payment_status=payment_status,
            payment_method=payment_method,
        )
        response = JsonResponse({"sale": serialize_sale(sale)}, status=201)
        response["Access-Control-Allow-Origin"] = "*"
        return response
