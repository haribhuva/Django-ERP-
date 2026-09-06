"""
URL configuration for config project.

The `urlpatterns` list routes URLs to views. For more information please see:
    https://docs.djangoproject.com/en/6.0/topics/http/urls/
Examples:
Function views
    1. Add an import:  from my_app import views
    2. Add a URL to urlpatterns:  path('', views.home, name='home')
Class-based views
    1. Add an import:  from other_app.views import Home
    2. Add a URL to urlpatterns:  path('', Home.as_view(), name='home')
Including another URLconf
    1. Import the include() function: from django.urls import include, path
    2. Add a URL to urlpatterns:  path('blog/', include('blog.urls'))
"""
from django.contrib import admin
from django.urls import path, include, re_path
from django.conf import settings
from django.views.static import serve
from apps.common.views import health_check_view
from apps.common import schema_views


urlpatterns = [
    path('admin/', admin.site.urls),

    # Dynamic Universal Page Engine APIs
    path("api/schema/", schema_views.api_page_schema_views, name="root_api_page_schema"),
    path("api/schema", schema_views.api_page_schema_views, name="root_api_page_schema_no_slash"),
    path("api/dialog-config/", schema_views.api_page_dialog_views, name="root_api_page_dialog"),
    path("api/dialog-config", schema_views.api_page_dialog_views, name="root_api_page_dialog_no_slash"),
    path("api/records/", schema_views.api_page_record_views, name="root_api_page_records"),
    path("api/records", schema_views.api_page_record_views, name="root_api_page_records_no_slash"),

    # Dedicated /api/ endpoints (unambiguous, no overlap with Next.js page paths)
    path("api/health/", health_check_view, name="api_health_check"),
    path("api/health", health_check_view, name="api_health_check_no_slash"),
    path("api/login/", include("apps.accounts.urls")),
    path("api/login", include("apps.accounts.urls")),
    path("api/orders/", include("apps.orders.urls")),
    path("api/orders", include("apps.orders.urls")),
    path("api/common/", include("apps.common.urls")),
    path("api/common", include("apps.common.urls")),
    path("api/dashboard/", include("apps.dashboard.urls")),
    path("api/dashboard", include("apps.dashboard.urls")),
    path("api/finance/", include("apps.finance.urls")),
    path("api/finance", include("apps.finance.urls")),
    path("api/hr/", include("apps.hr.urls")),
    path("api/hr", include("apps.hr.urls")),
    path("api/inventory/", include("apps.inventory.urls")),
    path("api/inventory", include("apps.inventory.urls")),
    path("api/procurment/", include("apps.procurment.urls")),
    path("api/procurment", include("apps.procurment.urls")),
    path("api/report/", include("apps.report.urls")),
    path("api/report", include("apps.report.urls")),
    path("api/sales/", include("apps.sales.urls")),
    path("api/sales", include("apps.sales.urls")),

    # Direct roots (for backward compatibility)
    path("health/", health_check_view, name="health_check"),
    path("health", health_check_view, name="health_check_no_slash"),
    path("login/", include("apps.accounts.urls")),
    path("orders/", include("apps.orders.urls")),
    path("common/", include("apps.common.urls")),
    path("dashboard/", include("apps.dashboard.urls")),
    path("finance/", include("apps.finance.urls")),
    path("hr/", include("apps.hr.urls")),
    path("inventory/", include("apps.inventory.urls")),
    path("procurment/", include("apps.procurment.urls")),
    path("report/", include("apps.report.urls")),
    path("sales/", include("apps.sales.urls")),
    re_path(r'^upload/(?P<path>.*)$', serve, {'document_root': settings.MEDIA_ROOT}),
]


