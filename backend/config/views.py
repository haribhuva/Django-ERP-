from django.shortcuts import render

def ERP(request):
    return render(request, '../../frontend/index.html')