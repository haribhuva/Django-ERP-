import json
import re
from datetime import datetime, timezone
from django.http import HttpResponse, JsonResponse
from django.db import connection
from django.views.decorators.csrf import csrf_exempt
from django.views.decorators.http import require_http_methods

from .models import DropdownOption


@csrf_exempt
@require_http_methods(["GET", "HEAD", "OPTIONS"])
def health_check_view(request):
    """
    Lightweight health check endpoint for monitoring, load balancers,
    and 5-minute keep-alive ping requests.
    """
    if request.method == "OPTIONS":
        response = JsonResponse({}, status=200)
        response["Access-Control-Allow-Origin"] = "*"
        response["Access-Control-Allow-Methods"] = "GET, HEAD, OPTIONS"
        return response

    db_status = "healthy"
    try:
        with connection.cursor() as cursor:
            cursor.execute("SELECT 1;")
    except Exception as e:
        db_status = f"unhealthy: {str(e)}"

    is_healthy = db_status == "healthy"
    status_code = 200 if is_healthy else 503

    payload = {
        "status": "ok" if is_healthy else "unhealthy",
        "service": "django-erp-backend",
        "database": db_status,
        "timestamp": datetime.now(timezone.utc).isoformat(),
    }

    response = JsonResponse(payload, status=status_code)
    response["Access-Control-Allow-Origin"] = "*"
    return response


def serialize_enum_option(opt: DropdownOption) -> dict:
    return {
        "id": opt.id,
        "category": opt.category,
        "label": opt.label,
        "value": opt.value,
        "order": opt.order,
        "isActive": opt.is_active,
        "updatedAt": opt.updated_at.isoformat() if opt.updated_at else None,
    }


@csrf_exempt
@require_http_methods(["GET", "POST", "DELETE", "OPTIONS"])
def enums_views(request):
    """
    API for managing dynamic enums and dropdown options across the ERP.
    Admins can list, add, edit, and delete dropdown choices dynamically.
    """
    if request.method == "OPTIONS":
        response = HttpResponse(status=200)
        response["Access-Control-Allow-Origin"] = "*"
        response["Access-Control-Allow-Methods"] = "GET, POST, DELETE, OPTIONS"
        response["Access-Control-Allow-Headers"] = "Content-Type, Authorization"
        return response

    if request.method == "GET":
        category = request.GET.get("category")
        query = DropdownOption.objects.filter(is_active=True)
        if category:
            query = query.filter(category=category)

        options = [serialize_enum_option(o) for o in query.order_by("category", "order", "label")]

        # Group by category for convenience
        by_category: dict[str, list] = {}
        all_categories = list(DropdownOption.objects.values_list("category", flat=True).distinct())
        for cat in all_categories:
            by_category[cat] = [
                serialize_enum_option(o)
                for o in DropdownOption.objects.filter(category=cat, is_active=True).order_by("order", "label")
            ]

        response = JsonResponse({
            "options": options,
            "byCategory": by_category,
            "categories": all_categories,
        }, status=200)
        response["Access-Control-Allow-Origin"] = "*"
        return response

    try:
        payload = json.loads(request.body or "{}")
    except json.JSONDecodeError:
        response = JsonResponse({"message": "Invalid JSON payload"}, status=400)
        response["Access-Control-Allow-Origin"] = "*"
        return response

    if request.method == "DELETE":
        opt_id = payload.get("id")
        category = payload.get("category")
        value = payload.get("value")

        query = DropdownOption.objects.none()
        if opt_id:
            query = DropdownOption.objects.filter(id=opt_id)
        elif category and value:
            query = DropdownOption.objects.filter(category=category, value=value)

        target = query.first()
        if not target:
            response = JsonResponse({"message": "Enum option not found"}, status=404)
            response["Access-Control-Allow-Origin"] = "*"
            return response

        label = target.label
        target.delete()
        response = JsonResponse({
            "message": f"Option '{label}' removed successfully.",
        }, status=200)
        response["Access-Control-Allow-Origin"] = "*"
        return response

    if request.method == "POST":
        opt_id = payload.get("id")
        category = str(payload.get("category", "")).strip().lower().replace(" ", "_")
        label = str(payload.get("label", "")).strip()
        raw_val = str(payload.get("value", "")).strip()
        order = int(payload.get("order", 0) or 0)
        is_active = bool(payload.get("isActive", True))

        if not category or not label:
            response = JsonResponse({"message": "Category and label are required"}, status=400)
            response["Access-Control-Allow-Origin"] = "*"
            return response

        value = raw_val or label.strip()

        if opt_id:
            opt = DropdownOption.objects.filter(id=opt_id).first()
            if not opt:
                response = JsonResponse({"message": "Option not found"}, status=404)
                response["Access-Control-Allow-Origin"] = "*"
                return response
            opt.category = category
            opt.label = label
            opt.value = value
            opt.order = order
            opt.is_active = is_active
            opt.save()
            status_code = 200
        else:
            opt, _ = DropdownOption.objects.update_or_create(
                category=category,
                value=value,
                defaults={
                    "label": label,
                    "order": order,
                    "is_active": is_active,
                },
            )
            status_code = 201

        response = JsonResponse({
            "message": f"Option '{opt.label}' saved.",
            "option": serialize_enum_option(opt),
        }, status=status_code)
        response["Access-Control-Allow-Origin"] = "*"
        return response
