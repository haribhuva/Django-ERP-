from django.db import models
from django.utils.translation import gettext_lazy as _
from django.urls import reverse


class InventoryFieldSchema(models.Model):
    FIELD_TYPES = (
        ("text", _("Text")),
        ("number", _("Integer Number")),
        ("decimal", _("Decimal / Price")),
        ("date", _("Date")),
        ("boolean", _("Yes/No (Boolean)")),
        ("select", _("Dropdown Select")),
        ("textarea", _("Multi-line Text")),
    )

    name = models.CharField(
        _("field identifier"),
        max_length=50,
        unique=True,
        help_text=_("Unique programmatic key e.g. batch_number, expiry_date, bin_location"),
    )
    label = models.CharField(
        _("display label"),
        max_length=100,
        help_text=_("Human-readable label shown on table column header and form fields"),
    )
    field_type = models.CharField(
        _("field type"),
        max_length=20,
        choices=FIELD_TYPES,
        default="text",
    )
    options = models.JSONField(
        _("dropdown options"),
        default=list,
        blank=True,
        help_text=_("List of options for select dropdowns, e.g. ['Warehouse A', 'Warehouse B']"),
    )
    is_required = models.BooleanField(_("is required"), default=False)
    default_value = models.CharField(_("default value"), max_length=255, blank=True, default="")
    placeholder = models.CharField(_("placeholder"), max_length=255, blank=True, default="")
    show_in_table = models.BooleanField(
        _("show column in table"),
        default=True,
        help_text=_("Display this field as a dynamic column in the inventory table"),
    )
    display_order = models.PositiveIntegerField(_("display order"), default=0)
    is_active = models.BooleanField(_("is active"), default=True)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        verbose_name = _("Inventory Column / Schema Field")
        verbose_name_plural = _("Inventory Columns / Schema Fields")
        ordering = ["display_order", "id"]

    def __str__(self):
        return f"{self.label} ({self.name}) [{self.field_type}]"


import os
import re


def inventory_image_upload_to(instance, filename):
    """
    Saves image into upload/products/ keeping the proper original filename
    without random hash encryption. Automatically creates directory if missing.
    """
    from django.conf import settings
    clean_name = re.sub(r'[^\w\.-]', '_', os.path.basename(filename))
    target_dir = os.path.join(settings.MEDIA_ROOT, 'products')
    os.makedirs(target_dir, exist_ok=True)
    return f"products/{clean_name}"


class Inventory(models.Model):

    serial_number: str = models.CharField(_("serial number"), max_length=50, blank=True, default="")
    product_code: str = models.CharField(_("product code"), max_length=50, blank=True, default="")
    product_name: str = models.CharField(_("product name"), max_length=150, blank=True, default="")
    image = models.ImageField(_("image"), upload_to=inventory_image_upload_to, blank=True, null=True)
    sku: str = models.CharField(_("SKU"), max_length=50, unique=True)
    name: str = models.CharField(_("name"), max_length=150)
    category: str = models.CharField(_("category"), max_length=80)
    description: str = models.TextField(_("description"), blank=True, default="")
    stock: int = models.PositiveIntegerField(_("stock"), default=0)
    reorder_point: int = models.PositiveIntegerField(_("reorder point"), default=0)
    price = models.DecimalField(_("selling price"), max_digits=12, decimal_places=2, default=0)
    cost_price = models.DecimalField(_("cost price"), max_digits=12, decimal_places=2, default=0)
    custom_data = models.JSONField(_("custom fields data"), default=dict, blank=True)


    class Meta:
        verbose_name = _("Inventory")
        verbose_name_plural = _("Inventories")
        ordering = ["name"]

    def __str__(self):
        return self.name or self.product_name or self.sku

    @property
    def status(self):
        if self.stock <= 0:
            return "Out of Stock"
        if self.stock <= self.reorder_point:
            return "Low Stock"
        return "In Stock"

    def get_absolute_url(self):
        return reverse("inventory_detail", kwargs={"pk": self.pk}) 