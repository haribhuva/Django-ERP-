from django.db import models
from django.utils.translation import gettext_lazy as _
import os
import re


def page_record_image_upload_to(instance, filename):
    """
    Saves image into upload/<page>/ keeping the human-readable original filename
    without random hash encryption. Automatically creates the directory if not present.
    """
    from django.conf import settings
    clean_name = re.sub(r'[^\w\.-]', '_', os.path.basename(filename))
    page_folder = getattr(instance, 'page', 'general')
    target_dir = os.path.join(settings.MEDIA_ROOT, page_folder)
    os.makedirs(target_dir, exist_ok=True)
    return f"{page_folder}/{clean_name}"


class DropdownOption(models.Model):
    category = models.CharField(
        _("enum category"),
        max_length=60,
        help_text=_("e.g. product_category, unit_of_measure, warehouse_location, order_status, payment_method"),
        db_index=True,
    )
    label = models.CharField(_("display label"), max_length=120)
    value = models.CharField(_("option value"), max_length=120)
    order = models.PositiveIntegerField(_("display order"), default=0)
    is_active = models.BooleanField(_("is active"), default=True)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        verbose_name = _("Dropdown Enum Option")
        verbose_name_plural = _("Dropdown Enum Options")
        ordering = ["category", "order", "label"]
        unique_together = [("category", "value")]

    def __str__(self):
        return f"[{self.category}] {self.label} ({self.value})"


class PageColumnSchema(models.Model):
    """
    Dynamic column schema configured per page by the administrator.
    Supports data types, character lengths, dropdown enums, required rules,
    and display visibility in both tables and creation dialogs.
    """
    FIELD_TYPES = (
        ("text", _("Short Text")),
        ("number", _("Whole Number (Integer)")),
        ("decimal", _("Price / Decimal")),
        ("date", _("Date")),
        ("boolean", _("Yes / No (Boolean)")),
        ("select", _("Dropdown List")),
        ("textarea", _("Long Text / Notes")),
        ("image", _("Image Upload")),
    )

    page = models.CharField(
        _("page identifier"),
        max_length=60,
        db_index=True,
        help_text=_("The page key, e.g. 'inventory', 'products', 'orders', 'sales', 'procurement'"),
    )
    name = models.CharField(
        _("field identifier"),
        max_length=80,
        help_text=_("Programmatic key, e.g. 'batch_number', 'unit_price', 'customer_name'"),
    )
    label = models.CharField(
        _("display label"),
        max_length=120,
        help_text=_("Human-readable label shown in column header and input label"),
    )
    field_type = models.CharField(
        _("data type"),
        max_length=30,
        choices=FIELD_TYPES,
        default="text",
    )
    max_length = models.PositiveIntegerField(
        _("character length limit"),
        null=True,
        blank=True,
        default=255,
        help_text=_("Maximum character length allowed for text or textarea fields"),
    )
    options = models.JSONField(
        _("dropdown options"),
        default=list,
        blank=True,
        help_text=_("List of options for select dropdowns, e.g. ['Draft', 'Confirmed', 'Delivered']"),
    )
    enum_category = models.CharField(
        _("linked enum category"),
        max_length=80,
        blank=True,
        default="",
        help_text=_("Optional link to DropdownOption category"),
    )
    is_required = models.BooleanField(_("is required"), default=False)
    default_value = models.CharField(_("default value"), max_length=255, blank=True, default="")
    placeholder = models.CharField(_("placeholder"), max_length=255, blank=True, default="")
    show_in_table = models.BooleanField(
        _("show in table"),
        default=True,
        help_text=_("Whether this column is displayed in the main table"),
    )
    show_in_dialog = models.BooleanField(
        _("show in dialog"),
        default=True,
        help_text=_("Whether this column is displayed in the add-entry dialog"),
    )
    display_order = models.PositiveIntegerField(_("display order"), default=0)
    is_active = models.BooleanField(_("is active"), default=True)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        verbose_name = _("Page Column Schema")
        verbose_name_plural = _("Page Column Schemas")
        ordering = ["page", "display_order", "id"]
        unique_together = [("page", "name")]

    def __str__(self):
        return f"[{self.page}] {self.label} ({self.name}) - {self.field_type}"


class PageDialogConfig(models.Model):
    """
    Customizable dialog configuration per page.
    Allows administrators to configure dialog title, instructions, and submit labels.
    """
    page = models.CharField(_("page identifier"), max_length=60, unique=True)
    dialog_title = models.CharField(_("dialog title"), max_length=150, default="Create New Entry")
    dialog_description = models.CharField(
        _("dialog description"),
        max_length=255,
        default="Fill in the required information below to save a new record.",
    )
    submit_label = models.CharField(_("submit button label"), max_length=60, default="Save Record")
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        verbose_name = _("Page Dialog Config")
        verbose_name_plural = _("Page Dialog Configs")

    def __str__(self):
        return f"DialogConfig for {self.page}: {self.dialog_title}"


class PageRecord(models.Model):
    """
    Flexible data record model storing dynamic row data for each page.
    Supports unencrypted image uploads and JSON key-value store for all configured columns.
    """
    page = models.CharField(_("page identifier"), max_length=60, db_index=True)
    data = models.JSONField(_("record data"), default=dict, blank=True)
    image = models.ImageField(
        _("record image"),
        upload_to=page_record_image_upload_to,
        blank=True,
        null=True,
    )
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        verbose_name = _("Page Record")
        verbose_name_plural = _("Page Records")
        ordering = ["-id"]

    def __str__(self):
        return f"Record #{self.id} on {self.page}"
