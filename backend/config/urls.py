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
from django.urls import include
from django.contrib import admin
from django.urls import path

urlpatterns = [
    path('admin/', admin.site.urls),
    path("accounts/", include("apps.accounts.urls")),
    path("orders/", include("apps.orders.urls")),
    path("common/", include("apps.common.urls")),
    path("dashboard/", include("apps.dashboard.urls")),
    path("finance/", include("apps.finance.urls")),
    path("hr/", include("apps.hr.urls")),
    path("inventory/", include("apps.inventory.urls")),
    path("procurment/", include("apps.procurment.urls")),
    path("report/", include("apps.report.urls")),
    path("sales/", include("apps.sales.urls"))
]
