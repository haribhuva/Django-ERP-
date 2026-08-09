from django.db import models
from django.utils.translation import gettext_lazy as _
from django.urls import reverse

# Create your models here.
class Inventory(models.Model):

    serial_number: str = models.CharField(_("serial number"), max_length=50, blank=True, default="")
    product_code: str = models.CharField(_("product code"), max_length=50, blank=True, default="")
    product_name: str = models.CharField(_("product name"), max_length=50, blank=True, default="")
    image = models.ImageField(_("image"), upload_to="inventory/", blank=True, null=True)
    sku: str = models.CharField(_("SKU"), max_length=50, unique=True)
    name: str = models.CharField(_("name"), max_length=150)
    category: str = models.CharField(_("category"), max_length=80)
    stock: int = models.PositiveIntegerField(_("stock"), default=0)
    reorder_point: int = models.PositiveIntegerField(_("reorder point"), default=0)
    price = models.DecimalField(_("price"), max_digits=12, decimal_places=2, default=0)
    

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