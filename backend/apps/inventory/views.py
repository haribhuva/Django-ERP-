import json
import re

from django.http import HttpResponse, JsonResponse
from django.views.decorators.csrf import csrf_exempt
from django.views.decorators.http import require_http_methods

from .models import Inventory, InventoryFieldSchema


def slugify_name(text: str) -> str:
    s = text.strip().lower()
    s = re.sub(r'[^a-z0-9]+', '_', s)
    s = re.sub(r'^_+|_+$', '', s)
    return s or "field"


def serialize_schema(schema: InventoryFieldSchema) -> dict:
    return {
        'id': schema.id,
        'name': schema.name,
        'label': schema.label,
        'fieldType': schema.field_type,
        'options': schema.options if isinstance(schema.options, list) else [],
        'isRequired': schema.is_required,
        'defaultValue': schema.default_value,
        'placeholder': schema.placeholder,
        'showInTable': schema.show_in_table,
        'displayOrder': schema.display_order,
        'isActive': schema.is_active,
        'updatedAt': schema.updated_at.isoformat() if schema.updated_at else None,
    }


def serialize_inventory(item: Inventory) -> dict:
    image_url = None
    if item.image:
        image_name = str(item.image)
        if not image_name.startswith('/upload/'):
            image_url = f"/upload/{image_name}"
        else:
            image_url = image_name

    return {
        'id': item.id,
        'sku': item.sku,
        'name': item.name,
        'category': item.category,
        'stock': item.stock,
        'reorderPoint': item.reorder_point,
        'price': float(item.price),
        'costPrice': float(item.cost_price or 0),
        'description': item.description or '',
        'status': item.status,
        'imageUrl': image_url,
        'imagePath': str(item.image) if item.image else None,
        'customData': item.custom_data or {},
        'serialNumber': item.serial_number,
        'productCode': item.product_code,
        'productName': item.product_name,
    }



@csrf_exempt
@require_http_methods(["GET", "POST", "PATCH", "DELETE", "OPTIONS"])
def inventory_schema_views(request):
    """
    API for managing dynamic inventory columns and custom field schemas.
    Gives the admin full authority to list, add, edit, toggle, and delete columns.
    """
    if request.method == 'OPTIONS':
        response = HttpResponse(status=200)
        response['Access-Control-Allow-Origin'] = '*'
        response['Access-Control-Allow-Methods'] = 'GET, POST, PATCH, DELETE, OPTIONS'
        response['Access-Control-Allow-Headers'] = 'Content-Type, Authorization'
        return response

    if request.method == 'GET':
        schemas = InventoryFieldSchema.objects.all().order_by('display_order', 'id')
        response = JsonResponse({
            'schemas': [serialize_schema(s) for s in schemas],
            'count': schemas.count(),
        }, status=200)
        response['Access-Control-Allow-Origin'] = '*'
        return response

    try:
        payload = json.loads(request.body or '{}')
    except json.JSONDecodeError:
        response = JsonResponse({'message': 'Invalid JSON body'}, status=400)
        response['Access-Control-Allow-Origin'] = '*'
        return response

    # DELETE: Admin deletes a column / schema field
    if request.method == 'DELETE':
        schema_id = request.GET.get('id') or payload.get('id')
        field_name = request.GET.get('name') or payload.get('name')

        target = None
        if schema_id:
            try:
                target = InventoryFieldSchema.objects.filter(id=int(schema_id)).first()
            except (ValueError, TypeError):
                pass
        if not target and field_name:
            target = InventoryFieldSchema.objects.filter(name=field_name).first()

        if not target:
            response = JsonResponse({'message': 'Column / field schema not found in database'}, status=404)
            response['Access-Control-Allow-Origin'] = '*'
            return response

        deleted_id = target.id
        deleted_name = target.name
        deleted_label = target.label
        target.delete()

        # Clean up this dynamic field from all existing Inventory products' custom_data in PostgreSQL
        for item in Inventory.objects.filter(custom_data__has_key=deleted_name):
            if deleted_name in item.custom_data:
                del item.custom_data[deleted_name]
                item.save(update_fields=['custom_data'])

        remaining_schemas = [serialize_schema(s) for s in InventoryFieldSchema.objects.all().order_by('display_order', 'id')]
        response = JsonResponse({
            'message': f"Column '{deleted_label}' ({deleted_name}) deleted permanently from database.",
            'deletedName': deleted_name,
            'deletedId': deleted_id,
            'schemas': remaining_schemas,
        }, status=200)
        response['Access-Control-Allow-Origin'] = '*'
        return response

    # PATCH: Quick toggle for show_in_table, is_active, display_order
    if request.method == 'PATCH':
        schema_id = payload.get('id')
        if not schema_id:
            response = JsonResponse({'message': 'Schema id is required'}, status=400)
            response['Access-Control-Allow-Origin'] = '*'
            return response

        target = InventoryFieldSchema.objects.filter(id=schema_id).first()
        if not target:
            response = JsonResponse({'message': 'Schema not found'}, status=404)
            response['Access-Control-Allow-Origin'] = '*'
            return response

        if 'showInTable' in payload:
            target.show_in_table = bool(payload['showInTable'])
        if 'isActive' in payload:
            target.is_active = bool(payload['isActive'])
        if 'displayOrder' in payload:
            target.display_order = int(payload['displayOrder'])
        if 'label' in payload and payload['label']:
            target.label = str(payload['label']).strip()

        target.save()
        all_schemas = [serialize_schema(s) for s in InventoryFieldSchema.objects.all().order_by('display_order', 'id')]
        response = JsonResponse({
            'message': 'Column settings updated in database.',
            'schema': serialize_schema(target),
            'schemas': all_schemas,
        }, status=200)
        response['Access-Control-Allow-Origin'] = '*'
        return response

    # POST: Admin creates or updates a column / schema field
    if request.method == 'POST':
        schema_id = payload.get('id')
        label = str(payload.get('label', '')).strip()
        raw_name = str(payload.get('name', '')).strip()
        field_type = str(payload.get('fieldType', 'text')).strip().lower()
        options = payload.get('options', [])
        is_required = bool(payload.get('isRequired', False))
        placeholder = str(payload.get('placeholder', '')).strip()
        default_value = str(payload.get('defaultValue', '')).strip()
        show_in_table = bool(payload.get('showInTable', True))
        display_order = int(payload.get('displayOrder', 0) or 0)
        is_active = bool(payload.get('isActive', True))

        if not label:
            response = JsonResponse({'message': 'Column / field label is required'}, status=400)
            response['Access-Control-Allow-Origin'] = '*'
            return response

        name = slugify_name(raw_name or label)

        valid_types = [t[0] for t in InventoryFieldSchema.FIELD_TYPES]
        if field_type not in valid_types:
            field_type = 'text'

        if isinstance(options, str):
            options = [opt.strip() for opt in options.split(',') if opt.strip()]
        elif not isinstance(options, list):
            options = []

        if schema_id:
            schema = InventoryFieldSchema.objects.filter(id=schema_id).first()
            if not schema:
                response = JsonResponse({'message': 'Schema to update not found'}, status=404)
                response['Access-Control-Allow-Origin'] = '*'
                return response
            schema.label = label
            schema.field_type = field_type
            schema.options = options
            schema.is_required = is_required
            schema.placeholder = placeholder
            schema.default_value = default_value
            schema.show_in_table = show_in_table
            schema.display_order = display_order
            schema.is_active = is_active
            schema.save()
            action_desc = 'updated'
        else:
            # Ensure unique programmatic name
            base_name = name
            suffix = 1
            while InventoryFieldSchema.objects.filter(name=name).exists():
                name = f"{base_name}_{suffix}"
                suffix += 1

            schema = InventoryFieldSchema.objects.create(
                name=name,
                label=label,
                field_type=field_type,
                options=options,
                is_required=is_required,
                placeholder=placeholder,
                default_value=default_value,
                show_in_table=show_in_table,
                display_order=display_order,
                is_active=is_active,
            )
            action_desc = 'created'

        all_schemas = [serialize_schema(s) for s in InventoryFieldSchema.objects.all().order_by('display_order', 'id')]
        response = JsonResponse({
            'message': f"Column '{schema.label}' {action_desc} successfully in database.",
            'schema': serialize_schema(schema),
            'schemas': all_schemas,
        }, status=201 if action_desc == 'created' else 200)
        response['Access-Control-Allow-Origin'] = '*'
        return response


@csrf_exempt
@require_http_methods(["GET", "POST", "PUT", "DELETE", "OPTIONS"])
def inventory_views(request):
    if request.method == 'OPTIONS':
        response = HttpResponse(status=200)
        response['Access-Control-Allow-Origin'] = '*'
        response['Access-Control-Allow-Methods'] = 'GET, POST, PUT, DELETE, OPTIONS'
        response['Access-Control-Allow-Headers'] = 'Content-Type, Authorization'
        return response

    if request.method == 'GET':
        items = [serialize_inventory(item) for item in Inventory.objects.all()]
        response = JsonResponse({'items': items}, status=200)
        response['Access-Control-Allow-Origin'] = '*'
        return response

    payload = {}
    if request.content_type and 'multipart/form-data' in request.content_type:
        payload = request.POST.dict()
        if 'customData' in payload and isinstance(payload['customData'], str):
            try:
                payload['customData'] = json.loads(payload['customData'])
            except Exception:
                payload['customData'] = {}
    else:
        try:
            payload = json.loads(request.body or '{}')
        except json.JSONDecodeError:
            payload = {}

    if request.method in ('POST', 'PUT'):
        item_id = payload.get('id')
        sku = str(payload.get('sku', '')).strip().upper()
        name = str(payload.get('name', '')).strip()
        category = str(payload.get('category', '')).strip() or 'Hardware'
        description = str(payload.get('description', '')).strip()
        stock = int(payload.get('stock', 0) or 0)
        reorder_point = int(payload.get('reorderPoint', 0) or 0)
        price = payload.get('price', 0)
        cost_price = payload.get('costPrice', 0) or 0
        custom_data = payload.get('customData', {})
        if not isinstance(custom_data, dict):
            custom_data = {}

        if not sku or not name or price in ('', None):
            response = JsonResponse({'message': 'SKU, name, and price are required'}, status=400)
            response['Access-Control-Allow-Origin'] = '*'
            return response

        uploaded_image = request.FILES.get('image')

        if request.method == 'PUT' or (request.method == 'POST' and item_id):
            item = Inventory.objects.filter(id=item_id).first()
            if not item:
                response = JsonResponse({'message': 'Inventory item not found'}, status=404)
                response['Access-Control-Allow-Origin'] = '*'
                return response
            item.sku = sku
            item.name = name
            item.product_name = name
            item.category = category
            item.description = description
            item.stock = stock
            item.reorder_point = reorder_point
            item.price = price
            item.cost_price = cost_price
            item.custom_data = custom_data
            if uploaded_image:
                item.image = uploaded_image
            item.save()
            status_code = 200
        else:
            item = Inventory.objects.create(
                serial_number=sku,
                product_code=sku,
                product_name=name,
                sku=sku,
                name=name,
                category=category,
                description=description,
                stock=stock,
                reorder_point=reorder_point,
                price=price,
                cost_price=cost_price,
                custom_data=custom_data,
            )
            if uploaded_image:
                item.image = uploaded_image
                item.save()
            status_code = 201

        response = JsonResponse({'item': serialize_inventory(item)}, status=status_code)
        response['Access-Control-Allow-Origin'] = '*'
        return response

    # DELETE item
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