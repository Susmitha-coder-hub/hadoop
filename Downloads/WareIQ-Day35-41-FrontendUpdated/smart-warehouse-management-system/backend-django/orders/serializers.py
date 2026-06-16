from django.contrib.auth.hashers import make_password
from rest_framework import serializers

from .models import (
    Customer,
    CustomerCart,
    CustomerCartItem,
    CustomerOrderItem,
    CustomerReturnRequest,
    CycleCountTask,
    DispatchRecord,
    Invoice,
    Order,
    Product,
    PurchaseOrder,
    PurchaseOrderItem,
    ReturnRecord,
    SalesHistory,
    ScannerSession,
    StockLog,
    Supplier,
    SupplierProductCode,
    SupplierShipment,
    SupplierShipmentItem,
    WarehouseUser,
)


class WarehouseUserSerializer(serializers.ModelSerializer):
    password = serializers.CharField(write_only=True, min_length=6, required=True)
    supplier_name = serializers.CharField(source='supplier.name', read_only=True)

    class Meta:
        model = WarehouseUser
        fields = ['id', 'name', 'email', 'password', 'role', 'supplier', 'supplier_name', 'customer', 'created_at']
        read_only_fields = ['id', 'created_at', 'supplier_name']

    def create(self, validated_data):
        password = validated_data.pop('password')
        validated_data['password_hash'] = make_password(password)
        return super().create(validated_data)


class SettingsSnapshotSerializer(serializers.Serializer):
    profile = serializers.DictField()
    warehouse = serializers.DictField()
    ai = serializers.DictField()


class LoginSerializer(serializers.Serializer):
    email = serializers.EmailField()
    password = serializers.CharField(write_only=True)


class RefreshSerializer(serializers.Serializer):
    refresh = serializers.CharField()


class SupplierSerializer(serializers.ModelSerializer):
    class Meta:
        model = Supplier
        fields = '__all__'


class CustomerSerializer(serializers.ModelSerializer):
    class Meta:
        model = Customer
        fields = '__all__'
        read_only_fields = ['created_at', 'updated_at']


class ProductSerializer(serializers.ModelSerializer):
    needs_reorder = serializers.BooleanField(read_only=True)
    lastUpdated = serializers.DateTimeField(source='updated_at', format='%Y-%m-%d %H:%M:%S', read_only=True)
    supplier_name = serializers.CharField(source='supplier.name', read_only=True)

    class Meta:
        model = Product
        fields = '__all__'
        read_only_fields = ['created_at', 'updated_at', 'needs_reorder', 'lastUpdated']
        read_only_fields = ['created_at', 'updated_at', 'needs_reorder', 'supplier_name']


class StockLogSerializer(serializers.ModelSerializer):
    product_name = serializers.CharField(source='product.name', read_only=True)
    staff_name = serializers.CharField(source='staff.name', read_only=True)

    class Meta:
        model = StockLog
        fields = '__all__'
        read_only_fields = ['timestamp']


class StockMovementSerializer(serializers.Serializer):
    product_id = serializers.IntegerField()
    quantity = serializers.IntegerField(min_value=1)
    note = serializers.CharField(required=False, allow_blank=True)


class MoveBinSerializer(serializers.Serializer):
    bin_location = serializers.CharField(max_length=30)
    zone = serializers.CharField(max_length=40, required=False)
    aisle = serializers.IntegerField(min_value=1, required=False)
    row = serializers.IntegerField(min_value=1, required=False)


class BarcodeConfirmSerializer(serializers.Serializer):
    confirm_pick = serializers.BooleanField(default=False)
    order_id = serializers.IntegerField(required=False)


class CustomerOrderItemSerializer(serializers.ModelSerializer):
    product_name = serializers.CharField(source='product.name', read_only=True)
    product_sku = serializers.CharField(source='product.sku', read_only=True)

    class Meta:
        model = CustomerOrderItem
        fields = ['id', 'product', 'product_name', 'product_sku', 'quantity', 'unit_price', 'line_total', 'created_at']
        read_only_fields = ['id', 'product_name', 'product_sku', 'created_at']


class OrderSerializer(serializers.ModelSerializer):
    customer_email = serializers.EmailField(source='customer.email', read_only=True)
    customer_display_name = serializers.CharField(source='customer.name', read_only=True)
    items = CustomerOrderItemSerializer(many=True, read_only=True)

    class Meta:
        model = Order
        fields = '__all__'
        read_only_fields = ['created_at', 'updated_at']

    def validate(self, attrs):
        order_number = attrs.get('order_number') or getattr(self.instance, 'order_number', None)
        if order_number:
            queryset = Order.objects.filter(order_number=order_number)
            if self.instance:
                queryset = queryset.exclude(id=self.instance.id)
            if queryset.exists():
                raise serializers.ValidationError({'order_number': 'Duplicate order number is not allowed.'})
        return attrs


class PurchaseOrderItemSerializer(serializers.ModelSerializer):
    product_id = serializers.IntegerField(source='product.id', read_only=True)
    name = serializers.CharField(source='product.name', read_only=True)
    sku = serializers.CharField(source='product.sku', read_only=True)
    barcode = serializers.CharField(source='product.barcode', read_only=True)

    class Meta:
        model = PurchaseOrderItem
        fields = ['id', 'product', 'product_id', 'name', 'sku', 'barcode', 'quantity', 'unit_price', 'received_quantity']


class PurchaseOrderSerializer(serializers.ModelSerializer):
    product_name = serializers.CharField(source='product.name', read_only=True)
    supplier_name = serializers.CharField(source='supplier.name', read_only=True)
    items = PurchaseOrderItemSerializer(many=True, read_only=True)

    class Meta:
        model = PurchaseOrder
        fields = '__all__'
        read_only_fields = ['created_at', 'approved_at', 'approved_by', 'order_number']


class SupplierPurchaseOrderSerializer(serializers.ModelSerializer):
    items = PurchaseOrderItemSerializer(many=True, read_only=True)
    total_items = serializers.SerializerMethodField()
    total_price = serializers.SerializerMethodField()
    supplier_name = serializers.CharField(source='supplier.name', read_only=True)

    class Meta:
        model = PurchaseOrder
        fields = [
            'id', 'order_number', 'supplier', 'supplier_name', 'status', 
            'wanted_date', 'expected_delivery_date', 'items', 'total_items', 
            'total_price', 'created_at', 'approved_at', 'approved_by'
        ]

    def get_total_items(self, obj):
        return sum(item.quantity for item in obj.items.all())

    def get_total_price(self, obj):
        return sum(item.quantity * item.unit_price for item in obj.items.all())


class SupplierShipmentItemSerializer(serializers.ModelSerializer):
    product_id = serializers.IntegerField(source='product.id', read_only=True)
    product_name = serializers.CharField(source='product.name', read_only=True)
    product_sku = serializers.CharField(source='product.sku', read_only=True)
    barcode = serializers.CharField(source='product.barcode', read_only=True)

    class Meta:
        model = SupplierShipmentItem
        fields = ['id', 'product', 'product_id', 'product_name', 'product_sku', 'barcode', 'expected_quantity', 'received_quantity']


class SupplierShipmentSerializer(serializers.ModelSerializer):
    items = SupplierShipmentItemSerializer(many=True, read_only=True)
    supplier_name = serializers.CharField(source='supplier.name', read_only=True)
    purchase_order_number = serializers.CharField(source='purchase_order.order_number', read_only=True)

    class Meta:
        model = SupplierShipment
        fields = [
            'id', 'shipment_code', 'purchase_order', 'purchase_order_number', 'supplier', 'supplier_name',
            'status', 'tracking_number', 'carrier', 'dispatched_at', 'expected_delivery_date',
            'shipment_qr_value', 'items', 'created_at', 'updated_at'
        ]
        read_only_fields = ['shipment_code', 'shipment_qr_value', 'created_at', 'updated_at']


class SupplierShipmentCreateItemSerializer(serializers.Serializer):
    product_id = serializers.IntegerField()
    expected_quantity = serializers.IntegerField(min_value=1)


class SupplierShipmentCreateSerializer(serializers.Serializer):
    tracking_number = serializers.CharField(required=False, allow_blank=True, default='')
    carrier = serializers.CharField(required=False, allow_blank=True, default='')
    expected_delivery_date = serializers.DateField(required=False, allow_null=True, default=None)
    items = SupplierShipmentCreateItemSerializer(many=True)


class ReceiveShipmentItemSerializer(serializers.Serializer):
    product_id = serializers.IntegerField()
    quantity = serializers.IntegerField(min_value=0)


class ReceiveShipmentSerializer(serializers.Serializer):
    items = ReceiveShipmentItemSerializer(many=True)


class InvoiceSerializer(serializers.ModelSerializer):
    order_number = serializers.CharField(source='order.order_number', read_only=True)

    class Meta:
        model = Invoice
        fields = '__all__'
        read_only_fields = ['created_at']


class DispatchRecordSerializer(serializers.ModelSerializer):
    order_number = serializers.CharField(source='order.order_number', read_only=True)
    invoice_number = serializers.CharField(source='invoice.invoice_number', read_only=True)

    class Meta:
        model = DispatchRecord
        fields = '__all__'
        read_only_fields = ['created_at']


class DispatchConfirmSerializer(serializers.Serializer):
    order_id = serializers.IntegerField()
    carrier = serializers.CharField(required=False, allow_blank=True)
    tracking_number = serializers.CharField(required=False, allow_blank=True)
    destination = serializers.CharField(required=False, allow_blank=True)
    tax_rate = serializers.DecimalField(max_digits=5, decimal_places=2, default=0)


class ReturnRecordSerializer(serializers.ModelSerializer):
    product_name = serializers.CharField(source='product.name', read_only=True)

    class Meta:
        model = ReturnRecord
        fields = '__all__'
        read_only_fields = ['created_at', 'resolved_at']


class ReturnClearanceSerializer(serializers.Serializer):
    restock = serializers.BooleanField(default=True)


class CycleCountTaskSerializer(serializers.ModelSerializer):
    class Meta:
        model = CycleCountTask
        fields = '__all__'
        read_only_fields = ['created_at', 'completed_at', 'expected_counts', 'status']


class CycleCountScanSerializer(serializers.Serializer):
    product_id = serializers.IntegerField()
    counted_quantity = serializers.IntegerField(min_value=0)


class SalesHistorySerializer(serializers.ModelSerializer):
    class Meta:
        model = SalesHistory
        fields = '__all__'


class ForecastSerializer(serializers.Serializer):
    product_id = serializers.IntegerField()
    product_name = serializers.CharField()
    sku = serializers.CharField()
    current_quantity = serializers.IntegerField()
    forecast_7_days = serializers.IntegerField()
    forecast_14_days = serializers.IntegerField()
    forecast_30_days = serializers.IntegerField()
    reorder_recommendation = serializers.IntegerField()
    confidence = serializers.FloatField()


class StockoutCalendarSerializer(serializers.Serializer):
    product_id = serializers.IntegerField()
    sku = serializers.CharField()
    product_name = serializers.CharField()
    current_quantity = serializers.IntegerField()
    predicted_daily_sales = serializers.FloatField()
    predicted_stockout_date = serializers.DateField(allow_null=True)
    days_until_stockout = serializers.IntegerField(allow_null=True)
    confidence = serializers.FloatField()


class SupplierPerformanceSerializer(serializers.Serializer):
    supplier_id = serializers.IntegerField()
    supplier_name = serializers.CharField()
    on_time_delivery_rate = serializers.FloatField()
    fill_rate = serializers.FloatField()
    average_lead_time_days = serializers.FloatField()
    lead_time_consistency = serializers.FloatField()
    performance_score = serializers.FloatField()


class DeadStockSerializer(serializers.Serializer):
    product_id = serializers.IntegerField()
    sku = serializers.CharField()
    product_name = serializers.CharField()
    zone = serializers.CharField()
    bin_location = serializers.CharField()
    current_quantity = serializers.IntegerField()
    unit_price = serializers.FloatField()
    stock_value = serializers.FloatField()
    last_movement_date = serializers.DateField(allow_null=True)
    days_since_movement = serializers.IntegerField()
    dead_30d = serializers.BooleanField()
    dead_60d = serializers.BooleanField()
    dead_90d = serializers.BooleanField()


class OrderBatchRouteItemSerializer(serializers.Serializer):
    product_id = serializers.IntegerField()
    sku = serializers.CharField()
    bin_location = serializers.CharField()
    zone = serializers.CharField()
    aisle = serializers.IntegerField()
    row = serializers.IntegerField()
    order_id = serializers.IntegerField()


class OrderBatchSerializer(serializers.Serializer):
    batch_id = serializers.IntegerField()
    order_ids = serializers.ListField(child=serializers.IntegerField())
    order_count = serializers.IntegerField()
    zones = serializers.ListField(child=serializers.CharField())
    total_items = serializers.IntegerField()
    optimized_route = OrderBatchRouteItemSerializer(many=True)
    optimized_distance = serializers.FloatField()


class BinSuggestionSerializer(serializers.Serializer):
    product_id = serializers.IntegerField()
    sku = serializers.CharField()
    product_name = serializers.CharField()
    suggested_bin = serializers.CharField()
    suggested_zone = serializers.CharField()
    suggested_aisle = serializers.IntegerField()
    suggested_row = serializers.IntegerField()
    current_bin = serializers.CharField()
    current_zone = serializers.CharField()
    incoming_quantity = serializers.IntegerField()
    bin_current_occupancy = serializers.IntegerField()
    confidence_score = serializers.IntegerField()
    reasons = serializers.ListField(child=serializers.CharField())
    same_bin_as_current = serializers.BooleanField()


class ScannerSessionSerializer(serializers.ModelSerializer):
    owner_name = serializers.CharField(source='owner.name', read_only=True)

    class Meta:
        model = ScannerSession
        fields = [
            'session_key',
            'secret',
            'owner_name',
            'mode',
            'quantity',
            'order_id',
            'is_active',
            'created_at',
            'last_used_at',
            'revoked_at',
        ]
        read_only_fields = ['session_key', 'secret', 'owner_name', 'created_at', 'last_used_at', 'revoked_at']


class ScannerSessionUpdateSerializer(serializers.Serializer):
    mode = serializers.ChoiceField(choices=['receive', 'pick'], required=False)
    quantity = serializers.IntegerField(min_value=1, required=False)
    order_id = serializers.IntegerField(min_value=1, required=False, allow_null=True)


class MobileScanSerializer(serializers.Serializer):
    secret = serializers.CharField()
    barcode = serializers.CharField()


class CustomerCatalogueProductSerializer(serializers.ModelSerializer):
    available_quantity = serializers.IntegerField(source='quantity', read_only=True)
    availability = serializers.SerializerMethodField()

    class Meta:
        model = Product
        fields = ['id', 'name', 'sku', 'unit_price', 'available_quantity', 'availability', 'expiry_date']

    def get_availability(self, product):
        if product.quantity <= 0:
            return 'Out of Stock'
        if product.quantity <= 20:
            return 'Limited Stock'
        return 'In Stock'


class CustomerCartItemSerializer(serializers.ModelSerializer):
    product = CustomerCatalogueProductSerializer(read_only=True)
    product_id = serializers.IntegerField(write_only=True)
    line_total = serializers.SerializerMethodField()

    class Meta:
        model = CustomerCartItem
        fields = ['id', 'product', 'product_id', 'quantity', 'line_total', 'created_at', 'updated_at']
        read_only_fields = ['id', 'product', 'line_total', 'created_at', 'updated_at']

    def get_line_total(self, item):
        return item.product.unit_price * item.quantity


class CustomerCartSerializer(serializers.ModelSerializer):
    items = CustomerCartItemSerializer(many=True, read_only=True)
    total_items = serializers.SerializerMethodField()
    total_amount = serializers.SerializerMethodField()

    class Meta:
        model = CustomerCart
        fields = ['id', 'items', 'total_items', 'total_amount', 'created_at', 'updated_at']
        read_only_fields = ['id', 'items', 'total_items', 'total_amount', 'created_at', 'updated_at']

    def get_total_items(self, cart):
        return sum(item.quantity for item in cart.items.all())

    def get_total_amount(self, cart):
        return sum(item.product.unit_price * item.quantity for item in cart.items.all())


class CustomerCartItemWriteSerializer(serializers.Serializer):
    product_id = serializers.IntegerField()
    quantity = serializers.IntegerField(min_value=1)


class CustomerOrderCreateSerializer(serializers.Serializer):
    items = serializers.ListField(child=serializers.DictField(), required=False, allow_empty=False)
    shipping_address = serializers.CharField(required=False, allow_blank=True)
    clear_cart = serializers.BooleanField(default=True)

    def validate_items(self, items):
        normalized = []
        for item in items:
            try:
                product_id = int(item.get('product_id'))
                quantity = int(item.get('quantity'))
            except (TypeError, ValueError):
                raise serializers.ValidationError('Each item must include numeric product_id and quantity.')
            if quantity < 1:
                raise serializers.ValidationError('Item quantity must be at least 1.')
            normalized.append({'product_id': product_id, 'quantity': quantity})
        return normalized


class CustomerInvoiceSerializer(serializers.ModelSerializer):
    order_number = serializers.CharField(source='order.order_number', read_only=True)

    class Meta:
        model = Invoice
        fields = ['id', 'invoice_number', 'order', 'order_number', 'subtotal', 'tax_amount', 'total_amount', 'status', 'issued_at', 'pdf_path', 'created_at']
        read_only_fields = ['id', 'invoice_number', 'order', 'order_number', 'subtotal', 'tax_amount', 'total_amount', 'status', 'issued_at', 'pdf_path', 'created_at']


class CustomerReturnRequestSerializer(serializers.ModelSerializer):
    product_name = serializers.CharField(source='product.name', read_only=True)
    product_sku = serializers.CharField(source='product.sku', read_only=True)
    order_number = serializers.CharField(source='order.order_number', read_only=True)

    class Meta:
        model = CustomerReturnRequest
        fields = '__all__'
        read_only_fields = ['return_number', 'customer', 'status', 'manager_note', 'created_at', 'updated_at', 'resolved_at', 'product_name', 'product_sku', 'order_number']


class CustomerReturnCreateSerializer(serializers.Serializer):
    order_id = serializers.IntegerField()
    product_id = serializers.IntegerField()
    quantity = serializers.IntegerField(min_value=1)
    reason = serializers.CharField()

