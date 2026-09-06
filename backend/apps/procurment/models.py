from django.db import models
from django.utils.translation import gettext_lazy as _
import os
import re


def procurement_image_upload_to(instance, filename):
    from django.conf import settings
    clean_name = re.sub(r'[^\w\.-]', '_', os.path.basename(filename))
    target_dir = os.path.join(settings.MEDIA_ROOT, 'procurement')
    os.makedirs(target_dir, exist_ok=True)
    return f"procurement/{clean_name}"


class ProcurementOrder(models.Model):
    order_number = models.CharField(_("order number"), max_length=50, unique=True)
    vendor_name = models.CharField(_("vendor name"), max_length=150)
    items_summary = models.TextField(_("items summary"), blank=True, default="")
    total_amount = models.DecimalField(_("total amount"), max_digits=12, decimal_places=2, default=0)
    status = models.CharField(_("status"), max_length=30, default="Pending")
    image = models.ImageField(_("receipt/document image"), upload_to=procurement_image_upload_to, blank=True, null=True)
    custom_data = models.JSONField(_("custom fields data"), default=dict, blank=True)
    request_date = models.DateTimeField(_("request date"), auto_now_add=True)

    class Meta:
        verbose_name = _("Procurement Order")
        verbose_name_plural = _("Procurement Orders")
        ordering = ["-request_date"]

    def __str__(self):
        return f"{self.order_number} - {self.vendor_name}"
