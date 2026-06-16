from django.db import models
from django.utils import timezone


class Customer(models.Model):
    name = models.CharField(max_length=160)
    email = models.EmailField(unique=True)
    phone = models.CharField(max_length=30, blank=True)
    billing_address = models.TextField(blank=True)
    shipping_address = models.TextField(blank=True)
    city = models.CharField(max_length=80, blank=True)
    state = models.CharField(max_length=80, blank=True)
    postal_code = models.CharField(max_length=20, blank=True)
    is_active = models.BooleanField(default=True)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    def __str__(self):
        return self.name


class WarehouseUser(models.Model):
    ROLE_ADMIN_MANAGER = 'Admin/Manager'
    ROLE_STAFF = 'Staff'
    ROLE_SUPPLIER = 'Supplier'
    ROLE_CUSTOMER = 'Customer'

    ROLE_CHOICES = [
        (ROLE_ADMIN_MANAGER, 'Admin/Manager'),
        (ROLE_STAFF, 'Staff'),
        (ROLE_SUPPLIER, 'Supplier'),
        (ROLE_CUSTOMER, 'Customer'),
    ]

    name = models.CharField(max_length=120)
    email = models.EmailField(unique=True)
    password_hash = models.CharField(max_length=255)
    role = models.CharField(max_length=20, choices=ROLE_CHOICES)
    supplier = models.ForeignKey('Supplier', null=True, blank=True, on_delete=models.SET_NULL)
    customer = models.ForeignKey(Customer, null=True, blank=True, on_delete=models.SET_NULL)
    created_at = models.DateTimeField(auto_now_add=True)

    @property
    def is_authenticated(self):
        return True

    def __str__(self):
        return f'{self.name} ({self.role})'

    class Meta:
        indexes = [
            models.Index(fields=['role'], name='idx_users_role'),
        ]


class Supplier(models.Model):
    name = models.CharField(max_length=160)
    email = models.EmailField(blank=True)
    phone = models.CharField(max_length=30, blank=True)
    on_time_delivery_rate = models.DecimalField(max_digits=5, decimal_places=2, default=0)
    fill_rate = models.DecimalField(max_digits=5, decimal_places=2, default=0)
    average_lead_time_days = models.PositiveIntegerField(default=7)

    def __str__(self):
        return self.name


class Product(models.Model):
    name = models.CharField(max_length=160)
    sku = models.CharField(max_length=80, unique=True)
    barcode = models.CharField(max_length=120, unique=True)
    bin_location = models.CharField(max_length=30)
    zone = models.CharField(max_length=40)
    aisle = models.PositiveIntegerField(default=1)
    row = models.PositiveIntegerField(default=1)
    quantity = models.IntegerField(default=0)
    reorder_level = models.PositiveIntegerField(default=10)
    category = models.CharField(max_length=120, blank=True, default='General')

    STATUS_ACTIVE = 'Active'
    STATUS_LOW_STOCK = 'Low Stock'
    STATUS_OUT_OF_STOCK = 'Out of Stock'

    STATUS_CHOICES = [
        (STATUS_ACTIVE, 'Active'),
        (STATUS_LOW_STOCK, 'Low Stock'),
        (STATUS_OUT_OF_STOCK, 'Out of Stock'),
    ]

    status = models.CharField(max_length=20, choices=STATUS_CHOICES, default=STATUS_ACTIVE)
    expiry_date = models.DateField(null=True, blank=True)
    unit_price = models.DecimalField(max_digits=10, decimal_places=2, default=0)
    supplier = models.ForeignKey(Supplier, null=True, blank=True, on_delete=models.SET_NULL)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    @property
    def needs_reorder(self):
        return self.quantity <= self.reorder_level

    def __str__(self):
        return f'{self.sku} - {self.name}'

    class Meta:
        indexes = [
            models.Index(fields=['barcode'], name='idx_products_barcode'),
            models.Index(fields=['sku'], name='idx_products_sku'),
            models.Index(fields=['quantity', 'reorder_level'], name='idx_products_reorder'),
        ]


class StockLog(models.Model):
    ACTION_IN = 'IN'
    ACTION_OUT = 'OUT'
    ACTION_MOVE = 'MOVE'
    ACTION_SCAN_PICK = 'SCAN_PICK'
    ACTION_ADJUST = 'ADJUST'

    ACTION_CHOICES = [
        (ACTION_IN, 'Stock In'),
        (ACTION_OUT, 'Stock Out'),
        (ACTION_MOVE, 'Move Bin'),
        (ACTION_SCAN_PICK, 'Scan Pick'),
        (ACTION_ADJUST, 'Adjustment'),
    ]

    product = models.ForeignKey(Product, on_delete=models.CASCADE, related_name='stock_logs')
    action = models.CharField(max_length=20, choices=ACTION_CHOICES)
    quantity_change = models.IntegerField()
    staff = models.ForeignKey(WarehouseUser, null=True, blank=True, on_delete=models.SET_NULL)
    note = models.TextField(blank=True)
    timestamp = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ['-timestamp']
        indexes = [
            models.Index(fields=['timestamp'], name='idx_stock_logs_time'),
            models.Index(fields=['action', 'timestamp'], name='idx_stock_logs_action_time'),
        ]

    def __str__(self):
        return f'{self.product.sku} {self.action} {self.quantity_change}'


class PurchaseOrder(models.Model):
    STATUS_DRAFT = 'Draft'
    STATUS_APPROVED = 'Approved'
    STATUS_SENT = 'Sent'
    STATUS_ACCEPTED = 'Accepted'
    STATUS_REJECTED = 'Rejected'
    STATUS_PACKED = 'Packed'
    STATUS_SHIPPED = 'Shipped'
    STATUS_PARTIALLY_RECEIVED = 'Partially Received'
    STATUS_RECEIVED = 'Received'
    STATUS_CANCELLED = 'Cancelled'

    STATUS_CHOICES = [
        (STATUS_DRAFT, 'Draft'),
        (STATUS_APPROVED, 'Approved'),
        (STATUS_SENT, 'Sent'),
        (STATUS_ACCEPTED, 'Accepted'),
        (STATUS_REJECTED, 'Rejected'),
        (STATUS_PACKED, 'Packed'),
        (STATUS_SHIPPED, 'Shipped'),
        (STATUS_PARTIALLY_RECEIVED, 'Partially Received'),
        (STATUS_RECEIVED, 'Received'),
        (STATUS_CANCELLED, 'Cancelled'),
    ]

    order_number = models.CharField(max_length=40, unique=True, null=True, blank=True)
    product = models.ForeignKey(Product, null=True, blank=True, on_delete=models.CASCADE)
    supplier = models.ForeignKey(Supplier, null=True, blank=True, on_delete=models.SET_NULL)
    quantity = models.PositiveIntegerField(null=True, blank=True)
    actual_quantity_received = models.PositiveIntegerField(null=True, blank=True)
    status = models.CharField(max_length=20, choices=STATUS_CHOICES, default=STATUS_DRAFT)
    expected_delivery_date = models.DateField(null=True, blank=True)
    wanted_date = models.DateField(null=True, blank=True)
    received_at = models.DateTimeField(null=True, blank=True)
    approved_at = models.DateTimeField(null=True, blank=True)
    approved_by = models.ForeignKey(WarehouseUser, null=True, blank=True, on_delete=models.SET_NULL)
    created_at = models.DateTimeField(auto_now_add=True)

    def save(self, *args, **kwargs):
        if not self.order_number:
            year = timezone.now().year
            while True:
                count = PurchaseOrder.objects.filter(order_number__startswith=f"PO-{year}-").count() + 1
                code = f"PO-{year}-{count:04d}"
                if not PurchaseOrder.objects.filter(order_number=code).exists():
                    self.order_number = code
                    break
        super().save(*args, **kwargs)

        # Sync with PurchaseOrderItem for single-product PO (backward compatibility)
        if self.product and self.quantity:
            item, created = PurchaseOrderItem.objects.get_or_create(
                purchase_order=self,
                product=self.product,
                defaults={
                    'quantity': self.quantity,
                    'unit_price': getattr(self.product, 'unit_price', 0),
                }
            )
            if not created and item.quantity != self.quantity:
                item.quantity = self.quantity
                item.save(update_fields=['quantity'])


class PurchaseOrderItem(models.Model):
    purchase_order = models.ForeignKey(PurchaseOrder, on_delete=models.CASCADE, related_name='items')
    product = models.ForeignKey(Product, on_delete=models.CASCADE)
    quantity = models.PositiveIntegerField()
    unit_price = models.DecimalField(max_digits=10, decimal_places=2, default=0)
    received_quantity = models.PositiveIntegerField(default=0)

    def __str__(self):
        return f'{self.purchase_order.order_number or self.purchase_order.id} - {self.product.sku} ({self.quantity})'


class SupplierShipment(models.Model):
    STATUS_DRAFT = 'Draft'
    STATUS_PACKED = 'Packed'
    STATUS_DISPATCHED = 'Dispatched'
    STATUS_IN_TRANSIT = 'In Transit'
    STATUS_DELIVERED = 'Delivered'
    STATUS_PARTIALLY_RECEIVED = 'Partially Received'
    STATUS_RECEIVED = 'Received'
    STATUS_CANCELLED = 'Cancelled'

    STATUS_CHOICES = [
        (STATUS_DRAFT, 'Draft'),
        (STATUS_PACKED, 'Packed'),
        (STATUS_DISPATCHED, 'Dispatched'),
        (STATUS_IN_TRANSIT, 'In Transit'),
        (STATUS_DELIVERED, 'Delivered'),
        (STATUS_PARTIALLY_RECEIVED, 'Partially Received'),
        (STATUS_RECEIVED, 'Received'),
        (STATUS_CANCELLED, 'Cancelled'),
    ]

    shipment_code = models.CharField(max_length=40, unique=True, null=True, blank=True)
    purchase_order = models.ForeignKey(PurchaseOrder, on_delete=models.CASCADE, related_name='shipments')
    supplier = models.ForeignKey(Supplier, on_delete=models.CASCADE, related_name='shipments')
    status = models.CharField(max_length=20, choices=STATUS_CHOICES, default=STATUS_DRAFT)
    tracking_number = models.CharField(max_length=120, blank=True)
    carrier = models.CharField(max_length=120, blank=True)
    dispatched_at = models.DateTimeField(null=True, blank=True)
    expected_delivery_date = models.DateField(null=True, blank=True)
    shipment_qr_value = models.CharField(max_length=255, blank=True)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    def save(self, *args, **kwargs):
        if not self.shipment_code:
            year = timezone.now().year
            while True:
                count = SupplierShipment.objects.filter(shipment_code__startswith=f"ASN-{year}-").count() + 1
                code = f"ASN-{year}-{count:05d}"
                if not SupplierShipment.objects.filter(shipment_code=code).exists():
                    self.shipment_code = code
                    break
        if not self.shipment_qr_value:
            self.shipment_qr_value = self.shipment_code
        super().save(*args, **kwargs)

    def __str__(self):
        return f'{self.shipment_code} ({self.status})'


class SupplierShipmentItem(models.Model):
    shipment = models.ForeignKey(SupplierShipment, on_delete=models.CASCADE, related_name='items')
    product = models.ForeignKey(Product, on_delete=models.CASCADE)
    expected_quantity = models.PositiveIntegerField()
    received_quantity = models.PositiveIntegerField(default=0)

    def __str__(self):
        return f'{self.shipment.shipment_code} - {self.product.sku} ({self.expected_quantity})'


class SupplierProductCode(models.Model):
    supplier = models.ForeignKey(Supplier, on_delete=models.CASCADE, related_name='product_codes')
    product = models.ForeignKey(Product, on_delete=models.CASCADE, related_name='supplier_codes')
    supplier_sku = models.CharField(max_length=80, blank=True)
    supplier_barcode = models.CharField(max_length=120, blank=True)
    is_active = models.BooleanField(default=True)

    def __str__(self):
        return f'{self.supplier.name} - {self.product.sku} (Supplier SKU: {self.supplier_sku})'


class Order(models.Model):
    STATUS_PENDING = 'Pending'
    STATUS_PICKING = 'Picking'
    STATUS_PACKED = 'Packed'
    STATUS_DISPATCHED = 'Dispatched'
    STATUS_CANCELLED = 'Cancelled'
    STATUS_DELIVERED = 'Delivered'

    STATUS_CHOICES = [
        (STATUS_PENDING, 'Pending'),
        (STATUS_PICKING, 'Picking'),
        (STATUS_PACKED, 'Packed'),
        (STATUS_DISPATCHED, 'Dispatched'),
        (STATUS_CANCELLED, 'Cancelled'),
        (STATUS_DELIVERED, 'Delivered'),
    ]

    order_number = models.CharField(max_length=40, unique=True, null=True, blank=True)
    customer = models.ForeignKey(Customer, null=True, blank=True, on_delete=models.SET_NULL, related_name='orders')
    customer_name = models.CharField(max_length=100, blank=True)
    product_name = models.CharField(max_length=100, blank=True)
    quantity = models.IntegerField(default=0)
    status = models.CharField(max_length=50, choices=STATUS_CHOICES, default=STATUS_PENDING)
    picker = models.ForeignKey(WarehouseUser, null=True, blank=True, on_delete=models.SET_NULL)
    pick_list = models.JSONField(default=list, blank=True)
    total_items = models.PositiveIntegerField(default=0)
    shipping_address = models.TextField(blank=True)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    def __str__(self):
        return self.customer_name or f'Order #{self.pk}'

    class Meta:
        indexes = [
            models.Index(fields=['status'], name='idx_orders_status'),
            models.Index(fields=['created_at'], name='idx_orders_created_at'),
            models.Index(fields=['customer', 'status'], name='idx_orders_customer_status'),
        ]


class CustomerOrderItem(models.Model):
    order = models.ForeignKey(Order, on_delete=models.CASCADE, related_name='items')
    product = models.ForeignKey(Product, on_delete=models.PROTECT)
    quantity = models.PositiveIntegerField()
    unit_price = models.DecimalField(max_digits=10, decimal_places=2)
    line_total = models.DecimalField(max_digits=12, decimal_places=2)
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        indexes = [
            models.Index(fields=['order', 'product'], name='idx_order_items_product'),
        ]


class CustomerCart(models.Model):
    customer = models.OneToOneField(Customer, on_delete=models.CASCADE, related_name='cart')
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    def __str__(self):
        return f'Cart for {self.customer}'


class CustomerCartItem(models.Model):
    cart = models.ForeignKey(CustomerCart, on_delete=models.CASCADE, related_name='items')
    product = models.ForeignKey(Product, on_delete=models.CASCADE)
    quantity = models.PositiveIntegerField()
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        constraints = [
            models.UniqueConstraint(fields=['cart', 'product'], name='uniq_cart_product'),
        ]


class CustomerReturnRequest(models.Model):
    STATUS_REQUESTED = 'Requested'
    STATUS_APPROVED = 'Approved'
    STATUS_REJECTED = 'Rejected'
    STATUS_RECEIVED = 'Received'
    STATUS_RESTOCKED = 'Restocked'
    STATUS_CLOSED = 'Closed'

    STATUS_CHOICES = [
        (STATUS_REQUESTED, 'Requested'),
        (STATUS_APPROVED, 'Approved'),
        (STATUS_REJECTED, 'Rejected'),
        (STATUS_RECEIVED, 'Received'),
        (STATUS_RESTOCKED, 'Restocked'),
        (STATUS_CLOSED, 'Closed'),
    ]

    return_number = models.CharField(max_length=40, unique=True)
    customer = models.ForeignKey(Customer, on_delete=models.CASCADE, related_name='return_requests')
    order = models.ForeignKey(Order, on_delete=models.CASCADE, related_name='customer_return_requests')
    product = models.ForeignKey(Product, on_delete=models.PROTECT)
    quantity = models.PositiveIntegerField()
    reason = models.TextField()
    status = models.CharField(max_length=20, choices=STATUS_CHOICES, default=STATUS_REQUESTED)
    manager_note = models.TextField(blank=True)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)
    resolved_at = models.DateTimeField(null=True, blank=True)

    class Meta:
        indexes = [
            models.Index(fields=['customer', 'status'], name='idx_returns_customer_status'),
            models.Index(fields=['return_number'], name='idx_returns_number'),
        ]


class SalesHistory(models.Model):
    product = models.ForeignKey(Product, on_delete=models.CASCADE, related_name='sales_history')
    sold_quantity = models.PositiveIntegerField()
    sold_on = models.DateField(default=timezone.localdate)

    class Meta:
        ordering = ['sold_on']


class Invoice(models.Model):
    STATUS_DRAFT = 'Draft'
    STATUS_ISSUED = 'Issued'
    STATUS_PAID = 'Paid'
    STATUS_CANCELLED = 'Cancelled'

    STATUS_CHOICES = [
        (STATUS_DRAFT, 'Draft'),
        (STATUS_ISSUED, 'Issued'),
        (STATUS_PAID, 'Paid'),
        (STATUS_CANCELLED, 'Cancelled'),
    ]

    order = models.OneToOneField(Order, on_delete=models.CASCADE, related_name='invoice')
    invoice_number = models.CharField(max_length=40, unique=True)
    subtotal = models.DecimalField(max_digits=12, decimal_places=2, default=0)
    tax_amount = models.DecimalField(max_digits=12, decimal_places=2, default=0)
    total_amount = models.DecimalField(max_digits=12, decimal_places=2, default=0)
    status = models.CharField(max_length=20, choices=STATUS_CHOICES, default=STATUS_DRAFT)
    issued_at = models.DateTimeField(null=True, blank=True)
    pdf_path = models.CharField(max_length=255, blank=True)
    created_at = models.DateTimeField(auto_now_add=True)

    def __str__(self):
        return self.invoice_number


class DispatchRecord(models.Model):
    STATUS_PENDING = 'Pending'
    STATUS_PACKED = 'Packed'
    STATUS_SHIPPED = 'Shipped'
    STATUS_DELIVERED = 'Delivered'

    STATUS_CHOICES = [
        (STATUS_PENDING, 'Pending'),
        (STATUS_PACKED, 'Packed'),
        (STATUS_SHIPPED, 'Shipped'),
        (STATUS_DELIVERED, 'Delivered'),
    ]

    order = models.ForeignKey(Order, on_delete=models.CASCADE, related_name='dispatch_records')
    invoice = models.ForeignKey(Invoice, null=True, blank=True, on_delete=models.SET_NULL)
    packed_by = models.ForeignKey(WarehouseUser, null=True, blank=True, on_delete=models.SET_NULL)
    carrier = models.CharField(max_length=120, blank=True)
    tracking_number = models.CharField(max_length=120, blank=True)
    destination = models.CharField(max_length=255, blank=True)
    status = models.CharField(max_length=20, choices=STATUS_CHOICES, default=STATUS_PENDING)
    dispatched_at = models.DateTimeField(null=True, blank=True)
    dispatch_slip_path = models.CharField(max_length=255, blank=True)
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        indexes = [
            models.Index(fields=['status'], name='idx_dispatch_status'),
            models.Index(fields=['dispatched_at'], name='idx_dispatch_time'),
        ]


class CycleCountTask(models.Model):
    STATUS_OPEN = 'Open'
    STATUS_COMPLETED = 'Completed'
    STATUS_DISCREPANCY = 'Discrepancy'

    STATUS_CHOICES = [
        (STATUS_OPEN, 'Open'),
        (STATUS_COMPLETED, 'Completed'),
        (STATUS_DISCREPANCY, 'Discrepancy'),
    ]

    zone = models.CharField(max_length=40)
    scheduled_for = models.DateField()
    assigned_to = models.ForeignKey(WarehouseUser, null=True, blank=True, on_delete=models.SET_NULL)
    expected_counts = models.JSONField(default=dict, blank=True)
    scanned_counts = models.JSONField(default=dict, blank=True)
    status = models.CharField(max_length=20, choices=STATUS_CHOICES, default=STATUS_OPEN)
    completed_at = models.DateTimeField(null=True, blank=True)
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        indexes = [
            models.Index(fields=['zone', 'scheduled_for'], name='idx_cycle_zone_date'),
            models.Index(fields=['status'], name='idx_cycle_status'),
        ]


class ReturnRecord(models.Model):
    STATUS_RECEIVED = 'Received'
    STATUS_INSPECTION = 'Inspection'
    STATUS_RESTOCKED = 'Restocked'
    STATUS_REJECTED = 'Rejected'

    STATUS_CHOICES = [
        (STATUS_RECEIVED, 'Received'),
        (STATUS_INSPECTION, 'Inspection'),
        (STATUS_RESTOCKED, 'Restocked'),
        (STATUS_REJECTED, 'Rejected'),
    ]

    order = models.ForeignKey(Order, null=True, blank=True, on_delete=models.SET_NULL)
    product = models.ForeignKey(Product, on_delete=models.CASCADE)
    quantity = models.PositiveIntegerField()
    reason = models.TextField(blank=True)
    status = models.CharField(max_length=20, choices=STATUS_CHOICES, default=STATUS_RECEIVED)
    inspected_by = models.ForeignKey(WarehouseUser, null=True, blank=True, on_delete=models.SET_NULL)
    created_at = models.DateTimeField(auto_now_add=True)
    resolved_at = models.DateTimeField(null=True, blank=True)


class ScannerSession(models.Model):
    MODE_RECEIVE = 'receive'
    MODE_PICK = 'pick'

    MODE_CHOICES = [
        (MODE_RECEIVE, 'Receive Stock'),
        (MODE_PICK, 'Pick / Dispatch'),
    ]

    session_key = models.CharField(max_length=64, unique=True)
    secret = models.CharField(max_length=96)
    owner = models.ForeignKey(WarehouseUser, null=True, blank=True, on_delete=models.SET_NULL)
    mode = models.CharField(max_length=20, choices=MODE_CHOICES, default=MODE_RECEIVE)
    quantity = models.PositiveIntegerField(default=1)
    order_id = models.PositiveIntegerField(null=True, blank=True)
    is_active = models.BooleanField(default=True)
    created_at = models.DateTimeField(auto_now_add=True)
    last_used_at = models.DateTimeField(null=True, blank=True)
    revoked_at = models.DateTimeField(null=True, blank=True)

    class Meta:
        indexes = [
            models.Index(fields=['session_key', 'is_active'], name='idx_scan_session_active'),
        ]

    def revoke(self):
        self.is_active = False
        self.revoked_at = timezone.now()
        self.save(update_fields=['is_active', 'revoked_at'])
