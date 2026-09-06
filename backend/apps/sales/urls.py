from django.urls import path
from . import views

urlpatterns = [
    path("", views.sales_views, name="sales_views"),
]