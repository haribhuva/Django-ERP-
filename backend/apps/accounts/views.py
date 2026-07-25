from django.shortcuts import render
from django.views import View

class all_accounts(View):
    def get(self, request):
        return render(request, '../frontend/index.html')

    def post(self, request):
        pass
 