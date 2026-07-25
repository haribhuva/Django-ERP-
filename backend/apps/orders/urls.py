from django.urls import path
from . import views

urlpatterns = [
    path('', views.all_orders.as_view(), name='all_orders')
]