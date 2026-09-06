from django.db import models
from django.utils.translation import gettext_lazy as _
import os
import re


def sales_image_upload_to(instance, filename):
    from django.conf import settings
    clean_name = re.sub(r'[^\w\.-]', '_', os.path.basename(filename))
    target_dir = os.path.join(settings.MEDIA_ROOT, 'sales')
    os.makedirs(target_dir, exist_ok=True)
    return f"sales/{clean_name}"


class SaleInvoice(models.Model):
    class Status(models.TextChoices):
        PAID = 'Paid', _('Paid')
        PENDING = 'Pending', _('Pending')
        REFUNDED = 'Refunded', _('Refunded')

    invoice_number = models.CharField(_("invoice number"), max_length=50, unique=True)
    client_name = models.CharField(_("client / customer name"), max_length=150)
    items_description = models.TextField(_("items description"), blank=True, default="")
    amount = models.DecimalField(_("total amount"), max_digits=12, decimal_places=2, default=0)
    payment_status = models.CharField(_("payment status"), max_length=20, choices=Status.choices, default=Status.PENDING)
    payment_method = models.CharField(_("payment method"), max_length=80, default="Wire Transfer")
    image = models.ImageField(_("invoice image"), upload_to=sales_image_upload_to, blank=True, null=True)
    custom_data = models.JSONField(_("custom fields data"), default=dict, blank=True)
    invoice_date = models.DateTimeField(_("invoice date"), auto_now_add=True)

    class Meta:
        verbose_name = _("Sale Invoice")
        verbose_name_plural = _("Sale Invoices")
        ordering = ["-invoice_date"]

    def __str__(self):
        return f"{self.invoice_number} - {self.client_name}"
