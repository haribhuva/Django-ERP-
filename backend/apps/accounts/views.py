import json
from django.contrib.auth import authenticate, login as auth_login
from django.http import HttpResponse, JsonResponse
from django.views.decorators.csrf import csrf_exempt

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

            user = authenticate(request, username=username, password=password)
            if user is None:
                response = JsonResponse({
                    'message': 'Invalid username or password'
                }, status=401)
                response["Access-Control-Allow-Origin"] = "*"
                return response

            auth_login(request, user)
            response = JsonResponse({
                'message': 'Login successful',
                'user': {
                    'username': user.username,
                    'first_name': user.first_name,
                    'last_name': user.last_name,
                    'email': user.email,
                }
            }, status=200)
            response["Access-Control-Allow-Origin"] = "*"
            return response
        except json.JSONDecodeError:
            response = JsonResponse({
                'message': 'Invalid JSON body'
            }, status=400)
            response["Access-Control-Allow-Origin"] = "*"
            return response
    
    response = JsonResponse({
        'message': 'login failed - POST method required'
    }, status=400)
    response["Access-Control-Allow-Origin"] = "*"
    return response