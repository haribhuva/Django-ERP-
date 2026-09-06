import json
import re
from django.http import JsonResponse
from django.views.decorators.csrf import csrf_exempt
from django.db import transaction
from .models import PageColumnSchema, PageDialogConfig, PageRecord, DropdownOption


def serialize_page_column(schema: PageColumnSchema) -> dict:
    return {
        "id": schema.id,
        "page": schema.page,
        "name": schema.name,
        "label": schema.label,
        "fieldType": schema.field_type,
        "maxLength": schema.max_length,
        "options": schema.options or [],
        "enumCategory": schema.enum_category or "",
        "isRequired": schema.is_required,
        "defaultValue": schema.default_value or "",
        "placeholder": schema.placeholder or "",
        "showInTable": schema.show_in_table,
        "showInDialog": schema.show_in_dialog,
        "displayOrder": schema.display_order,
        "isActive": schema.is_active,
        "createdAt": schema.created_at.isoformat() if schema.created_at else None,
        "updatedAt": schema.updated_at.isoformat() if schema.updated_at else None,
    }


def serialize_page_record(record: PageRecord, request=None) -> dict:
    image_url = None
    if record.image:
        try:
            if request:
                image_url = request.build_absolute_uri(record.image.url)
            else:
                image_url = record.image.url
        except Exception:
            image_url = None

    return {
        "id": record.id,
        "page": record.page,
        "data": record.data or {},
        "imageUrl": image_url,
        "imagePath": record.image.name if record.image else None,
        "createdAt": record.created_at.isoformat() if record.created_at else None,
        "updatedAt": record.updated_at.isoformat() if record.updated_at else None,
    }


@csrf_exempt
def api_page_schema_views(request):
    """
    CRUD API for dynamic columns / schemas per page.
    Endpoints:
      GET    /api/schema/?page=<page>
      POST   /api/schema/
      PATCH  /api/schema/
      DELETE /api/schema/?id=<id> or ?page=<page>&name=<name>
    """
    if request.method == "GET":
        page = request.GET.get("page", "inventory").strip()
        schemas = PageColumnSchema.objects.filter(page=page, is_active=True).order_by("display_order", "id")
        return JsonResponse({
            "status": "success",
            "page": page,
            "schemas": [serialize_page_column(s) for s in schemas],
        }, status=200)

    elif request.method == "POST":
        try:
            body = json.loads(request.body.decode("utf-8")) if request.body else {}
        except json.JSONDecodeError:
            return JsonResponse({"status": "error", "message": "Invalid JSON body"}, status=400)

        page = body.get("page", "inventory").strip()
        label = body.get("label", "").strip()
        if not label:
            return JsonResponse({"status": "error", "message": "Column label is required."}, status=400)

        # Generate or sanitize programmatic key
        raw_name = body.get("name", "").strip() or label
        name = re.sub(r"[^\w]", "_", raw_name.lower()).strip("_")
        if not name:
            name = f"col_{PageColumnSchema.objects.filter(page=page).count() + 1}"

        # Ensure unique name within page
        base_name = name
        counter = 1
        while PageColumnSchema.objects.filter(page=page, name=name).exists():
            name = f"{base_name}_{counter}"
            counter += 1

        field_type = body.get("fieldType", body.get("field_type", "text")).strip()
        valid_types = [t[0] for t in PageColumnSchema.FIELD_TYPES]
        if field_type not in valid_types:
            field_type = "text"

        # Character length (max_length)
        raw_max_len = body.get("maxLength", body.get("max_length"))
        max_length = 255
        if raw_max_len is not None:
            try:
                max_length = int(raw_max_len)
                if max_length <= 0:
                    max_length = 255
            except (ValueError, TypeError):
                max_length = 255

        # Dropdown options
        raw_options = body.get("options", [])
        if isinstance(raw_options, str):
            options = [opt.strip() for opt in raw_options.split(",") if opt.strip()]
        elif isinstance(raw_options, list):
            options = [str(opt).strip() for opt in raw_options if str(opt).strip()]
        else:
            options = []

        enum_category = body.get("enumCategory", body.get("enum_category", "")).strip()
        # If an enum_category is given and options are empty, load active choices from DropdownOption
        if enum_category and not options:
            enum_opts = DropdownOption.objects.filter(category=enum_category, is_active=True).order_by("order", "label")
            options = [opt.label for opt in enum_opts]

        is_required = bool(body.get("isRequired", body.get("is_required", False)))
        default_value = str(body.get("defaultValue", body.get("default_value", ""))).strip()
        placeholder = str(body.get("placeholder", "")).strip()
        show_in_table = bool(body.get("showInTable", body.get("show_in_table", True)))
        show_in_dialog = bool(body.get("showInDialog", body.get("show_in_dialog", True)))

        order = PageColumnSchema.objects.filter(page=page).count() + 1

        schema = PageColumnSchema.objects.create(
            page=page,
            name=name,
            label=label,
            field_type=field_type,
            max_length=max_length,
            options=options,
            enum_category=enum_category,
            is_required=is_required,
            default_value=default_value,
            placeholder=placeholder,
            show_in_table=show_in_table,
            show_in_dialog=show_in_dialog,
            display_order=order,
            is_active=True,
        )

        all_schemas = [
            serialize_page_column(s)
            for s in PageColumnSchema.objects.filter(page=page, is_active=True).order_by("display_order", "id")
        ]

        return JsonResponse({
            "status": "success",
            "message": f"Column '{schema.label}' added to {page}.",
            "schema": serialize_page_column(schema),
            "schemas": all_schemas,
        }, status=201)

    elif request.method == "PATCH":
        try:
            body = json.loads(request.body.decode("utf-8")) if request.body else {}
        except json.JSONDecodeError:
            return JsonResponse({"status": "error", "message": "Invalid JSON body"}, status=400)

        schema_id = body.get("id")
        if not schema_id:
            return JsonResponse({"status": "error", "message": "Schema id is required for update."}, status=400)

        schema = PageColumnSchema.objects.filter(id=schema_id).first()
        if not schema:
            return JsonResponse({"status": "error", "message": "Column schema not found."}, status=404)

        if "showInTable" in body:
            schema.show_in_table = bool(body["showInTable"])
        if "show_in_table" in body:
            schema.show_in_table = bool(body["show_in_table"])
        if "showInDialog" in body:
            schema.show_in_dialog = bool(body["showInDialog"])
        if "show_in_dialog" in body:
            schema.show_in_dialog = bool(body["show_in_dialog"])
        if "label" in body and body["label"].strip():
            schema.label = body["label"].strip()
        if "options" in body:
            raw_opts = body["options"]
            if isinstance(raw_opts, list):
                schema.options = [str(o).strip() for o in raw_opts if str(o).strip()]
            elif isinstance(raw_opts, str):
                schema.options = [o.strip() for o in raw_opts.split(",") if o.strip()]
        if "maxLength" in body:
            try:
                schema.max_length = int(body["maxLength"])
            except (ValueError, TypeError):
                pass
        if "displayOrder" in body:
            try:
                schema.display_order = int(body["displayOrder"])
            except (ValueError, TypeError):
                pass

        schema.save()

        all_schemas = [
            serialize_page_column(s)
            for s in PageColumnSchema.objects.filter(page=schema.page, is_active=True).order_by("display_order", "id")
        ]

        return JsonResponse({
            "status": "success",
            "message": f"Column '{schema.label}' updated successfully.",
            "schema": serialize_page_column(schema),
            "schemas": all_schemas,
        }, status=200)

    elif request.method == "DELETE":
        schema_id = request.GET.get("id")
        field_name = request.GET.get("name")
        page = request.GET.get("page")

        if not schema_id and request.body:
            try:
                body = json.loads(request.body.decode("utf-8"))
                schema_id = body.get("id")
                field_name = field_name or body.get("name")
                page = page or body.get("page")
            except Exception:
                pass

        target = None
        if schema_id:
            try:
                target = PageColumnSchema.objects.filter(id=int(schema_id)).first()
            except (ValueError, TypeError):
                pass

        if not target and field_name:
            query = PageColumnSchema.objects.filter(name=field_name)
            if page:
                query = query.filter(page=page)
            target = query.first()

        if not target:
            return JsonResponse({"status": "error", "message": "Column not found to delete."}, status=404)

        target_name = target.name
        target_label = target.label
        target_page = target.page

        with transaction.atomic():
            # Delete schema
            target.delete()

            # Cleanse dynamic row data across records for this page
            records = PageRecord.objects.filter(page=target_page)
            for rec in records:
                if rec.data and target_name in rec.data:
                    del rec.data[target_name]
                    rec.save(update_fields=["data"])

        remaining_schemas = [
            serialize_page_column(s)
            for s in PageColumnSchema.objects.filter(page=target_page, is_active=True).order_by("display_order", "id")
        ]

        return JsonResponse({
            "status": "success",
            "message": f"Column '{target_label}' ({target_name}) deleted permanently from database.",
            "schemas": remaining_schemas,
        }, status=200)

    return JsonResponse({"status": "error", "message": "Method not allowed"}, status=405)


@csrf_exempt
def api_page_dialog_views(request):
    """
    CRUD API for page dialog configuration.
    Endpoints:
      GET  /api/dialog-config/?page=<page>
      POST /api/dialog-config/
    """
    if request.method == "GET":
        page = request.GET.get("page", "inventory").strip()
        config, _ = PageDialogConfig.objects.get_or_create(
            page=page,
            defaults={
                "dialog_title": f"Create {page.capitalize()} Entry",
                "dialog_description": f"Fill in the form fields below to add a new record to {page}.",
                "submit_label": f"Save {page.capitalize()} Record",
            },
        )
        return JsonResponse({
            "status": "success",
            "config": {
                "id": config.id,
                "page": config.page,
                "dialogTitle": config.dialog_title,
                "dialogDescription": config.dialog_description,
                "submitLabel": config.submit_label,
            }
        }, status=200)

    elif request.method == "POST":
        try:
            body = json.loads(request.body.decode("utf-8")) if request.body else {}
        except json.JSONDecodeError:
            return JsonResponse({"status": "error", "message": "Invalid JSON body"}, status=400)

        page = body.get("page", "inventory").strip()
        config, _ = PageDialogConfig.objects.get_or_create(page=page)

        if "dialogTitle" in body and body["dialogTitle"].strip():
            config.dialog_title = body["dialogTitle"].strip()
        if "dialogDescription" in body:
            config.dialog_description = body["dialogDescription"].strip()
        if "submitLabel" in body and body["submitLabel"].strip():
            config.submit_label = body["submitLabel"].strip()

        config.save()

        return JsonResponse({
            "status": "success",
            "message": "Dialog configuration updated.",
            "config": {
                "id": config.id,
                "page": config.page,
                "dialogTitle": config.dialog_title,
                "dialogDescription": config.dialog_description,
                "submitLabel": config.submit_label,
            }
        }, status=200)

    return JsonResponse({"status": "error", "message": "Method not allowed"}, status=405)


@csrf_exempt
def api_page_record_views(request):
    """
    CRUD API for dynamic page records.
    Endpoints:
      GET    /api/records/?page=<page>&q=<query>
      POST   /api/records/  (supports JSON or multipart form with unencrypted image)
      DELETE /api/records/?id=<id>
    """
    if request.method == "GET":
        page = request.GET.get("page", "inventory").strip()
        query = request.GET.get("q", "").strip().lower()

        records = PageRecord.objects.filter(page=page).order_by("-id")
        serialized = []
        for r in records:
            item = serialize_page_record(r, request)
            if query:
                # Search inside record data strings
                data_str = " ".join([str(v).lower() for v in item["data"].values()])
                if query not in data_str:
                    continue
            serialized.append(item)

        return JsonResponse({
            "status": "success",
            "page": page,
            "count": len(serialized),
            "records": serialized,
        }, status=200)

    elif request.method == "POST":
        image_file = None
        data = {}
        page = "inventory"

        content_type = request.headers.get("Content-Type", "")
        if "multipart/form-data" in content_type:
            page = request.POST.get("page", "inventory").strip()
            raw_data = request.POST.get("data")
            if raw_data:
                try:
                    data = json.loads(raw_data)
                except Exception:
                    data = {}
            else:
                # Read all POST fields other than page
                for k, v in request.POST.items():
                    if k != "page":
                        data[k] = v

            image_file = request.FILES.get("image")
        else:
            try:
                body = json.loads(request.body.decode("utf-8")) if request.body else {}
            except json.JSONDecodeError:
                return JsonResponse({"status": "error", "message": "Invalid JSON body"}, status=400)

            page = body.get("page", "inventory").strip()
            data = body.get("data", {})

        record = PageRecord(page=page, data=data)
        if image_file:
            record.image = image_file
        record.save()

        return JsonResponse({
            "status": "success",
            "message": f"Record created successfully on {page}.",
            "record": serialize_page_record(record, request),
        }, status=201)

    elif request.method == "DELETE":
        record_id = request.GET.get("id")
        if not record_id and request.body:
            try:
                body = json.loads(request.body.decode("utf-8"))
                record_id = body.get("id")
            except Exception:
                pass

        if not record_id:
            return JsonResponse({"status": "error", "message": "Record id is required."}, status=400)

        record = PageRecord.objects.filter(id=record_id).first()
        if not record:
            return JsonResponse({"status": "error", "message": "Record not found."}, status=404)

        record.delete()
        return JsonResponse({
            "status": "success",
            "message": f"Record #{record_id} deleted successfully.",
        }, status=200)

    return JsonResponse({"status": "error", "message": "Method not allowed"}, status=405)
