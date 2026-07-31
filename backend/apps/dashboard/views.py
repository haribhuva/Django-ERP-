from django.shortcuts import render
from django.http import HttpResponse, JsonResponse
from django.views.decorators.csrf import csrf_exempt
from django.views.decorators.http import require_http_methods

@csrf_exempt
@require_http_methods(["GET"])
def homepage_view(request):
    return JsonResponse(
        {
            "status": "success",
            "message": "Dashboard data loaded successfully from Django!"
        },
        status=200
    )