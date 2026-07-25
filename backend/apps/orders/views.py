from django.shortcuts import render
from django.views import View
# Create your views here.


class all_orders(View):
    def get(self, request):
        return render(request, '../../../frontend/index.html')

    def post(self, request):
        pass
