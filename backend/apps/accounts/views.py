import json
from django.contrib.auth import authenticate, login as auth_login, get_user_model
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
            email_input = str(data.get('email') or data.get('username') or '').strip()
            password = str(data.get('password', ''))

            if not email_input or not password:
                response = JsonResponse({
                    'message': 'Please provide both email address and password.'
                }, status=400)
                response["Access-Control-Allow-Origin"] = "*"
                return response

            # Authenticate via Email or Username
            User = get_user_model()
            user = None
            try:
                # 1. Try matching by email
                user_obj = User.objects.filter(email__iexact=email_input).first()
                if user_obj:
                    user = authenticate(request, username=user_obj.username, password=password)

                # 2. Try matching by username directly
                if user is None:
                    user = authenticate(request, username=email_input, password=password)
            except Exception:
                user = None

            if user is None:
                response = JsonResponse({
                    'message': 'Invalid email address or password. Access denied.'
                }, status=401)
                response["Access-Control-Allow-Origin"] = "*"
                return response

            # Log user in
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
                'message': 'Invalid JSON request payload'
            }, status=400)
            response["Access-Control-Allow-Origin"] = "*"
            return response

    response = JsonResponse({
        'message': 'Method not allowed. POST required.'
    }, status=405)
    response["Access-Control-Allow-Origin"] = "*"
    return response