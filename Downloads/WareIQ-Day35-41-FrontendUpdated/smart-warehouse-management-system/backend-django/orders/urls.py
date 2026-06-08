from django.urls import path
from rest_framework.routers import DefaultRouter

from .views import (
    CustomerCartViewSet,
    CustomerCatalogueViewSet,
    CustomerInvoiceViewSet,
    CustomerOrderViewSet,
    CustomerProfileView,
    CustomerReturnRequestViewSet,
    CycleCountTaskViewSet,
    DispatchRecordViewSet,
    InvoiceViewSet,
    LoginView,
    OrderViewSet,
    ProductViewSet,
    PurchaseOrderViewSet,
    RefreshTokenView,
    RegisterView,
    ReturnRecordViewSet,
    SalesHistoryViewSet,
    ScannerSessionViewSet,
    StockLogViewSet,
    SupplierViewSet,
    SupplierShipmentViewSet,
    SupplierPortalProfileView,
    SupplierPortalPurchaseOrderViewSet,
    SupplierPortalShipmentViewSet,
    SupplierPortalPerformanceView,
    barcode_lookup,
    bin_suggestion,
    confirm_dispatch,
    dead_stock,
    demand_forecast,
    export_invoices,
    export_purchase_orders,
    export_stock_valuation,
    generate_reorder_pos,
    health_check,
    order_batches,
    settings_snapshot,
    stockout_calendar,
    stock_in,
    stock_out,
)

router = DefaultRouter()
router.register(r'products', ProductViewSet, basename='product')
router.register(r'orders', OrderViewSet, basename='order')
router.register(r'suppliers', SupplierViewSet, basename='supplier')
router.register(r'purchase-orders', PurchaseOrderViewSet, basename='purchase-order')
router.register(r'supplier-shipments', SupplierShipmentViewSet, basename='supplier-shipment')
router.register(r'invoices', InvoiceViewSet, basename='invoice')
router.register(r'dispatch-records', DispatchRecordViewSet, basename='dispatch-record')
router.register(r'returns', ReturnRecordViewSet, basename='return')
router.register(r'cycle-counts', CycleCountTaskViewSet, basename='cycle-count')
router.register(r'stock-logs', StockLogViewSet, basename='stock-log')
router.register(r'sales-history', SalesHistoryViewSet, basename='sales-history')
router.register(r'scanner-sessions', ScannerSessionViewSet, basename='scanner-session')
router.register(r'customer/portal/catalogue', CustomerCatalogueViewSet, basename='customer-catalogue')
router.register(r'customer/portal/cart', CustomerCartViewSet, basename='customer-cart')
router.register(r'customer/portal/orders', CustomerOrderViewSet, basename='customer-order')
router.register(r'customer/portal/invoices', CustomerInvoiceViewSet, basename='customer-invoice')
router.register(r'customer/portal/returns', CustomerReturnRequestViewSet, basename='customer-return')

urlpatterns = [
    path('auth/register/', RegisterView.as_view(), name='auth-register'),
    path('auth/login/', LoginView.as_view(), name='auth-login'),
    path('auth/refresh/', RefreshTokenView.as_view(), name='auth-refresh'),
    path('customer/portal/profile/', CustomerProfileView.as_view(), name='customer-profile'),
    path('health/', health_check, name='health-check'),
    path('stock/in/', stock_in, name='stock-in'),
    path('stock/out/', stock_out, name='stock-out'),
    path('dispatch/', confirm_dispatch, name='confirm-dispatch'),

    # Supplier Portal Endpoints
    path('supplier/portal/profile/', SupplierPortalProfileView.as_view(), name='supplier-portal-profile'),
    path('supplier/portal/performance/', SupplierPortalPerformanceView.as_view(), name='supplier-portal-performance'),
    path('supplier/portal/purchase-orders/', SupplierPortalPurchaseOrderViewSet.as_view({'get': 'list'}), name='supplier-portal-po-list'),
    path('supplier/portal/purchase-orders/<int:pk>/', SupplierPortalPurchaseOrderViewSet.as_view({'get': 'retrieve'}), name='supplier-portal-po-detail'),
    path('supplier/portal/purchase-orders/<int:pk>/accept/', SupplierPortalPurchaseOrderViewSet.as_view({'post': 'accept'}), name='supplier-portal-po-accept'),
    path('supplier/portal/purchase-orders/<int:pk>/reject/', SupplierPortalPurchaseOrderViewSet.as_view({'post': 'reject'}), name='supplier-portal-po-reject'),
    path('supplier/portal/purchase-orders/<int:pk>/shipments/', SupplierPortalPurchaseOrderViewSet.as_view({'post': 'create_shipment'}), name='supplier-portal-po-create-shipment'),
    path('supplier/portal/shipments/', SupplierPortalShipmentViewSet.as_view({'get': 'list'}), name='supplier-portal-shipment-list'),
    path('supplier/portal/shipments/<str:shipment_code>/', SupplierPortalShipmentViewSet.as_view({'get': 'retrieve'}), name='supplier-portal-shipment-detail'),
    path('supplier/portal/shipments/<str:shipment_code>/dispatch/', SupplierPortalShipmentViewSet.as_view({'patch': 'dispatch_shipment'}), name='supplier-portal-shipment-dispatch'),
    path('export/invoices/', export_invoices, name='export-invoices'),
    path('export/purchase-orders/', export_purchase_orders, name='export-purchase-orders'),
    path('export/stock-valuation/', export_stock_valuation, name='export-stock-valuation'),
    path('products/barcode/<str:barcode>/', barcode_lookup, name='barcode-lookup'),
    path('forecast/demand/', demand_forecast, name='demand-forecast'),
    path('forecast/stockout-calendar/', stockout_calendar, name='stockout-calendar'),
    path('purchase-orders/generate-reorders/', generate_reorder_pos, name='generate-reorder-pos'),
    # --- new smart features ---
    path('inventory/dead-stock/', dead_stock, name='dead-stock'),
    path('orders/batches/', order_batches, name='order-batches'),
    path('products/<int:product_id>/bin-suggestion/', bin_suggestion, name='bin-suggestion'),
    path('settings/', settings_snapshot, name='settings-snapshot'),
] + router.urls
