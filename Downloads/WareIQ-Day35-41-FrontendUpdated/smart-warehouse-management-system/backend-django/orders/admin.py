from django.contrib import admin

from .models import CycleCountTask, DispatchRecord, Invoice, Order, Product, PurchaseOrder, ReturnRecord, SalesHistory, ScannerSession, StockLog, Supplier, WarehouseUser


@admin.register(WarehouseUser)
class WarehouseUserAdmin(admin.ModelAdmin):
    list_display = ('name', 'email', 'role', 'created_at')
    search_fields = ('name', 'email')
    list_filter = ('role',)


@admin.register(Product)
class ProductAdmin(admin.ModelAdmin):
    list_display = ('sku', 'name', 'barcode', 'zone', 'bin_location', 'quantity', 'reorder_level')
    search_fields = ('sku', 'name', 'barcode')
    list_filter = ('zone',)


admin.site.register(Supplier)
admin.site.register(Order)
admin.site.register(StockLog)
admin.site.register(PurchaseOrder)
admin.site.register(SalesHistory)
admin.site.register(Invoice)
admin.site.register(DispatchRecord)
admin.site.register(CycleCountTask)
admin.site.register(ReturnRecord)
admin.site.register(ScannerSession)
