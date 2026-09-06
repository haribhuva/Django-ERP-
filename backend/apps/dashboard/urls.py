from django.urls import path
from . import views

urlpatterns = [
    path("", views.dashboard_stats_view, name="dashboard_stats"),
]