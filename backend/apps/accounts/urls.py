from django.urls import path
from . import views

urlpatterns = [
    path('', views.all_accounts.as_view(), name = 'all_accounts')
]
