from django.urls import path
from . import views

urlpatterns = [
    path('', views.inventory_views, name = 'inventory_views')
]