from django.db import models
from django.utils.translation import gettext_lazy as _
import os
import re


def order_image_upload_to(instance, filename):
    from django.conf import settings
    clean_name = re.sub(r'[^\w\.-]', '_', os.path.basename(filename))
    target_dir = os.path.join(settings.MEDIA_ROOT, 'orders')
    os.makedirs(target_dir, exist_ok=True)
    return f"orders/{clean_name}"


class Order(models.Model):
    class Status(models.TextChoices):
        PENDING = 'Pending', 'Pending'
        CONFIRMED = 'Confirmed', 'Confirmed'
        SHIPPED = 'Shipped', 'Shipped'
        DELIVERED = 'Delivered', 'Delivered'
        CANCELLED = 'Cancelled', 'Cancelled'

    order_number = models.CharField(max_length=50, unique=True)
    customer_name = models.CharField(max_length=150)
    status = models.CharField(max_length=20, choices=Status.choices, default=Status.PENDING)
    total_amount = models.DecimalField(max_digits=12, decimal_places=2, default=0)
    item_count = models.PositiveIntegerField(default=0)
    image = models.ImageField(upload_to=order_image_upload_to, blank=True, null=True)
    custom_data = models.JSONField(default=dict, blank=True)
    order_date = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ['-order_date']

    def __str__(self):
        return f'{self.order_number} - {self.customer_name}'
