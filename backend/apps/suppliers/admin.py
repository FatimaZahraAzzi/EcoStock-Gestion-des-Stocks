from django.contrib import admin
from .models import Supplier, PurchaseOrder, PurchaseOrderItem


class PurchaseOrderItemInline(admin.TabularInline):
    model = PurchaseOrderItem
    extra = 1


@admin.register(Supplier)
class SupplierAdmin(admin.ModelAdmin):
    list_display = ("name", "code", "contact_person", "phone", "email", "lead_time_days", "is_active")
    search_fields = ("name", "code", "email", "phone")
    ordering = ("name",)


@admin.register(PurchaseOrder)
class PurchaseOrderAdmin(admin.ModelAdmin):
    list_display = ("order_number", "supplier", "warehouse", "status", "order_date", "expected_delivery_date", "total_amount")
    list_filter = ("status", "warehouse", "order_date")
    search_fields = ("order_number", "supplier__name")
    inlines = [PurchaseOrderItemInline]
