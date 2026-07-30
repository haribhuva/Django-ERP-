from django.shortcuts import render
from django.views import View
from django.http import HttpResponse, JsonResponse
from django.views.decorators.csrf import csrf_exempt
import json

@csrf_exempt
def login_view(request):
    # Handle preflight OPTIONS request
    if request.method == "OPTIONS":
        response = HttpResponse()
        response["Access-Control-Allow-Origin"] = "*"
        response["Access-Control-Allow-Methods"] = "POST, OPTIONS"
        response["Access-Control-Allow-Headers"] = "Content-Type"
        return response

    if request.method == "POST":
        try:
            data = json.loads(request.body)
            username = data.get('username', '')
            password = data.get('password', '')

            # TODO: Authenticate user against database/auth model
            res = JsonResponse({
                'message': 'Login successfully'
            }, status=200)
            res["Access-Control-Allow-Origin"] = "*"
            return res
        except json.JSONDecodeError:
            res = JsonResponse({
                'message': 'Invalid JSON body'
            }, status=400)
            res["Access-Control-Allow-Origin"] = "*"
            return res
    
    res = JsonResponse({
        'message': 'login failed - POST method required'
    }, status=400)
    res["Access-Control-Allow-Origin"] = "*"
    return res