from django.urls import path
from . import views
from . import schema_views

urlpatterns = [
    path("health/", views.health_check_view, name="common_health_check"),
    path("health", views.health_check_view, name="common_health_check_noslash"),
    path("enums/", views.enums_views, name="enums_views"),
    path("enums", views.enums_views, name="enums_views_noslash"),
    path("schema/", schema_views.api_page_schema_views, name="page_schema_views"),
    path("schema", schema_views.api_page_schema_views, name="page_schema_views_noslash"),
    path("dialog-config/", schema_views.api_page_dialog_views, name="page_dialog_views"),
    path("dialog-config", schema_views.api_page_dialog_views, name="page_dialog_views_noslash"),
    path("records/", schema_views.api_page_record_views, name="page_record_views"),
    path("records", schema_views.api_page_record_views, name="page_record_views_noslash"),
]