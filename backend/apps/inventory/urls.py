from django.urls import path
from . import views

urlpatterns = [
    path('schema/', views.inventory_schema_views, name='inventory_schema_views'),
    path('schema', views.inventory_schema_views, name='inventory_schema_views_noslash'),
    path('', views.inventory_views, name='inventory_views'),
]