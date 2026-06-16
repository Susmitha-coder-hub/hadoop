import csv
import secrets
from decimal import Decimal

from django.db.models import Count, Max, Q, Sum
from django.contrib.auth.hashers import check_password
from django.http import HttpResponse
from django.db import transaction
from django.shortcuts import get_object_or_404
from django.utils import timezone
from rest_framework import status, viewsets
from rest_framework.decorators import action, api_view, permission_classes
from rest_framework.permissions import AllowAny
from rest_framework.response import Response
from rest_framework.views import APIView

from .authentication import WareIQTokenAuthentication, load_token, make_token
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
from .permissions import AdminManagerOnly, ManagerOrAdmin, StaffAndAbove, WarehouseTeam, SupplierOnly
from .permissions import AdminManagerOnly, CustomerOnly, ManagerOrAdmin, StaffAndAbove, WarehouseTeam
from .serializers import (
    BarcodeConfirmSerializer,
    BinSuggestionSerializer,
    CustomerCartItemWriteSerializer,
    CustomerCartSerializer,
    CustomerCatalogueProductSerializer,
    CustomerInvoiceSerializer,
    CustomerOrderCreateSerializer,
    CustomerReturnCreateSerializer,
    CustomerReturnRequestSerializer,
    CustomerSerializer,
    CycleCountScanSerializer,
    CycleCountTaskSerializer,
    DeadStockSerializer,
    DispatchConfirmSerializer,
    DispatchRecordSerializer,
    ForecastSerializer,
    InvoiceSerializer,
    LoginSerializer,
    MoveBinSerializer,
    OrderBatchSerializer,
    OrderSerializer,
    ProductSerializer,
    PurchaseOrderSerializer,
    PurchaseOrderItemSerializer,
    SupplierPurchaseOrderSerializer,
    SupplierShipmentSerializer,
    ReceiveShipmentSerializer,
    SupplierShipmentCreateSerializer,
    RefreshSerializer,
    ReturnClearanceSerializer,
    ReturnRecordSerializer,
    SalesHistorySerializer,
    MobileScanSerializer,
    ScannerSessionSerializer,
    ScannerSessionUpdateSerializer,
    SettingsSnapshotSerializer,
    StockLogSerializer,
    StockMovementSerializer,
    StockoutCalendarSerializer,
    SupplierPerformanceSerializer,
    SupplierSerializer,
    WarehouseUserSerializer,
)
from .services import (
    apply_stock_change,
    batch_orders_by_proximity,
    calculate_supplier_performance,
    dead_stock_report,
    forecast_for_product,
    generate_order_documents,
    generate_reorder_purchase_orders,
    optimize_pick_route,
    stockout_prediction_for_product,
    suggest_bin_for_product,
)
from .mongo import log_activity, log_audit_event


class RegisterView(APIView):
    authentication_classes = []
    permission_classes = [AllowAny]

    def post(self, request):
        serializer = WarehouseUserSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        user = serializer.save()
        return Response({
            'user': WarehouseUserSerializer(user).data,
            'access': make_token(user, 'access'),
            'refresh': make_token(user, 'refresh'),
        }, status=status.HTTP_201_CREATED)


class LoginView(APIView):
    authentication_classes = []
    permission_classes = [AllowAny]

    def post(self, request):
        serializer = LoginSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        try:
            user = WarehouseUser.objects.get(email=serializer.validated_data['email'])
        except WarehouseUser.DoesNotExist:
            return Response({'detail': 'Invalid email or password.'}, status=status.HTTP_401_UNAUTHORIZED)

        if not check_password(serializer.validated_data['password'], user.password_hash):
            return Response({'detail': 'Invalid email or password.'}, status=status.HTTP_401_UNAUTHORIZED)

        return Response({
            'user': WarehouseUserSerializer(user).data,
            'access': make_token(user, 'access'),
            'refresh': make_token(user, 'refresh'),
        })


class RefreshTokenView(APIView):
    authentication_classes = []
    permission_classes = [AllowAny]

    def post(self, request):
        serializer = RefreshSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        try:
            payload = load_token(serializer.validated_data['refresh'], expected_type='refresh')
            user = WarehouseUser.objects.get(id=payload['user_id'], email=payload['email'])
        except Exception:
            return Response({'detail': 'Invalid or expired refresh token.'}, status=status.HTTP_401_UNAUTHORIZED)

        return Response({
            'access': make_token(user, 'access'),
            'refresh': make_token(user, 'refresh'),
        })


class ProductViewSet(viewsets.ModelViewSet):
    queryset = Product.objects.select_related('supplier').all().order_by('sku')
    serializer_class = ProductSerializer

    def get_permissions(self):
        if self.action == 'destroy':
            return [AdminManagerOnly()]
        if self.action in ['create', 'update', 'partial_update', 'move_bin']:
            return [StaffAndAbove()]
        return [WarehouseTeam()]

    @action(detail=True, methods=['patch'], url_path='move-bin')
    def move_bin(self, request, pk=None):
        product = self.get_object()
        serializer = MoveBinSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        for field, value in serializer.validated_data.items():
            setattr(product, field, value)
        product.save()
        StockLog.objects.create(
            product=product,
            action=StockLog.ACTION_MOVE,
            quantity_change=0,
            staff=request.user,
            note=f'Moved to {product.bin_location}',
        )
        return Response(ProductSerializer(product).data)


class OrderViewSet(viewsets.ModelViewSet):
    queryset = Order.objects.select_related('picker', 'customer').prefetch_related('items__product').all().order_by('-created_at')
    serializer_class = OrderSerializer

    def get_permissions(self):
        if self.action in ['create', 'update', 'partial_update', 'destroy']:
            return [ManagerOrAdmin()]
        return [WarehouseTeam()]

    def get_queryset(self):
        queryset = super().get_queryset()
        status_filter = self.request.query_params.get('status')
        if status_filter:
            queryset = queryset.filter(status__iexact=status_filter)
        return queryset

    @action(detail=True, methods=['patch'], url_path='status')
    def update_status(self, request, pk=None):
        order = self.get_object()
        new_status = request.data.get('status')
        valid_statuses = [choice[0] for choice in Order.STATUS_CHOICES]
        if new_status not in valid_statuses:
            return Response({'detail': f'Status must be one of {valid_statuses}.'}, status=status.HTTP_400_BAD_REQUEST)
        order.status = new_status
        order.save(update_fields=['status', 'updated_at'])
        log_activity(request.user.id, 'order_status_update', 'orders', {'order_id': order.id, 'status': new_status})
        return Response(OrderSerializer(order).data)

    @action(detail=True, methods=['get'], url_path='picklist')
    def picklist(self, request, pk=None):
        order = self.get_object()
        product_ids = [item.get('product_id') for item in order.pick_list if item.get('product_id')]
        products = list(Product.objects.filter(id__in=product_ids))
        if not products:
            return Response({'detail': 'Order has no valid product IDs in pick_list.'}, status=status.HTTP_400_BAD_REQUEST)

        route, distance = optimize_pick_route(products)
        return Response({
            'order_id': order.id,
            'picker_id': order.picker_id,
            'optimized_distance': distance,
            'dispatch_start': {'aisle': 0, 'row': 0},
            'route': route,
        })


class SupplierViewSet(viewsets.ModelViewSet):
    queryset = Supplier.objects.all().order_by('name')
    serializer_class = SupplierSerializer
    permission_classes = [ManagerOrAdmin]

    @action(detail=False, methods=['get'], url_path='performance')
    def performance(self, request):
        metrics = calculate_supplier_performance()
        return Response(SupplierPerformanceSerializer(metrics, many=True).data)


class PurchaseOrderViewSet(viewsets.ModelViewSet):
    queryset = PurchaseOrder.objects.select_related('product', 'supplier').all().order_by('-created_at')
    serializer_class = PurchaseOrderSerializer
    permission_classes = [ManagerOrAdmin]

    @action(detail=True, methods=['patch'], url_path='approve')
    def approve(self, request, pk=None):
        purchase_order = self.get_object()
        purchase_order.status = PurchaseOrder.STATUS_APPROVED
        purchase_order.approved_by = request.user
        purchase_order.approved_at = timezone.now()
        purchase_order.save(update_fields=['status', 'approved_by', 'approved_at'])
        return Response(PurchaseOrderSerializer(purchase_order).data)

    @action(detail=True, methods=['post'], url_path='send-to-supplier')
    def send_to_supplier(self, request, pk=None):
        purchase_order = self.get_object()
        purchase_order.status = PurchaseOrder.STATUS_SENT
        purchase_order.save(update_fields=['status'])
        return Response(PurchaseOrderSerializer(purchase_order).data)


class InvoiceViewSet(viewsets.ModelViewSet):
    queryset = Invoice.objects.select_related('order').all().order_by('-created_at')
    serializer_class = InvoiceSerializer
    permission_classes = [ManagerOrAdmin]


class DispatchRecordViewSet(viewsets.ModelViewSet):
    queryset = DispatchRecord.objects.select_related('order', 'invoice', 'packed_by').all().order_by('-created_at')
    serializer_class = DispatchRecordSerializer
    permission_classes = [StaffAndAbove]


class ReturnRecordViewSet(viewsets.ModelViewSet):
    queryset = ReturnRecord.objects.select_related('order', 'product', 'inspected_by').all().order_by('-created_at')
    serializer_class = ReturnRecordSerializer
    permission_classes = [StaffAndAbove]

    @action(detail=True, methods=['patch'], url_path='clearance')
    def clearance(self, request, pk=None):
        return_record = self.get_object()
        serializer = ReturnClearanceSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        if serializer.validated_data['restock']:
            apply_stock_change(return_record.product, return_record.quantity, StockLog.ACTION_IN, request.user, 'Return clearance restock')
            return_record.status = ReturnRecord.STATUS_RESTOCKED
        else:
            return_record.status = ReturnRecord.STATUS_REJECTED
        return_record.inspected_by = request.user
        return_record.resolved_at = timezone.now()
        return_record.save(update_fields=['status', 'inspected_by', 'resolved_at'])
        log_audit_event('return_clearance', return_record.product_id, request.user.id, return_record.product.bin_location, return_record.order_id, {'status': return_record.status})
        return Response(ReturnRecordSerializer(return_record).data)


class CustomerPortalMixin:
    permission_classes = [CustomerOnly]

    def get_customer(self):
        customer = getattr(self.request.user, 'customer', None)
        if not customer:
            return None
        return customer


class CustomerProfileView(APIView):
    permission_classes = [CustomerOnly]

    def get(self, request):
        return Response(CustomerSerializer(request.user.customer).data)

    def patch(self, request):
        serializer = CustomerSerializer(request.user.customer, data=request.data, partial=True)
        serializer.is_valid(raise_exception=True)
        serializer.save()
        return Response(serializer.data)


class CustomerCatalogueViewSet(viewsets.ReadOnlyModelViewSet):
    serializer_class = CustomerCatalogueProductSerializer
    permission_classes = [CustomerOnly]

    def get_queryset(self):
        queryset = Product.objects.filter(quantity__gt=0).order_by('name')
        search = self.request.query_params.get('search')
        if search:
            queryset = queryset.filter(Q(name__icontains=search) | Q(sku__icontains=search))
        return queryset


class CustomerCartViewSet(viewsets.ViewSet):
    permission_classes = [CustomerOnly]

    def get_cart(self):
        cart, _ = CustomerCart.objects.get_or_create(customer=self.request.user.customer)
        return CustomerCart.objects.prefetch_related('items__product').get(id=cart.id)

    def list(self, request):
        return Response(CustomerCartSerializer(self.get_cart()).data)

    def create(self, request):
        return self.add_item(request)

    @action(detail=False, methods=['post'], url_path='items')
    def add_item(self, request):
        serializer = CustomerCartItemWriteSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        cart = self.get_cart()
        product = get_object_or_404(Product, id=serializer.validated_data['product_id'])
        quantity = serializer.validated_data['quantity']
        if product.quantity < quantity:
            return Response({'detail': 'Requested quantity exceeds available stock.'}, status=status.HTTP_400_BAD_REQUEST)
        item, created = CustomerCartItem.objects.get_or_create(cart=cart, product=product, defaults={'quantity': quantity})
        if not created:
            next_quantity = item.quantity + quantity
            if product.quantity < next_quantity:
                return Response({'detail': 'Requested quantity exceeds available stock.'}, status=status.HTTP_400_BAD_REQUEST)
            item.quantity = next_quantity
            item.save(update_fields=['quantity', 'updated_at'])
        return Response(CustomerCartSerializer(self.get_cart()).data, status=status.HTTP_201_CREATED)

    def partial_update(self, request, pk=None):
        serializer = CustomerCartItemWriteSerializer(data={**request.data, 'product_id': request.data.get('product_id', 0)})
        serializer.is_valid(raise_exception=True)
        cart = self.get_cart()
        item = get_object_or_404(CustomerCartItem, id=pk, cart=cart)
        if item.product.quantity < serializer.validated_data['quantity']:
            return Response({'detail': 'Requested quantity exceeds available stock.'}, status=status.HTTP_400_BAD_REQUEST)
        item.quantity = serializer.validated_data['quantity']
        item.save(update_fields=['quantity', 'updated_at'])
        return Response(CustomerCartSerializer(self.get_cart()).data)

    def destroy(self, request, pk=None):
        cart = self.get_cart()
        item = get_object_or_404(CustomerCartItem, id=pk, cart=cart)
        item.delete()
        return Response(status=status.HTTP_204_NO_CONTENT)

    @action(detail=False, methods=['post'], url_path='clear')
    def clear(self, request):
        self.get_cart().items.all().delete()
        return Response({'cleared': True})


class CustomerOrderViewSet(viewsets.ViewSet):
    permission_classes = [CustomerOnly]

    def get_queryset(self):
        return Order.objects.filter(customer=self.request.user.customer).prefetch_related('items__product').order_by('-created_at')

    def list(self, request):
        return Response(OrderSerializer(self.get_queryset(), many=True).data)

    def retrieve(self, request, pk=None):
        order = get_object_or_404(self.get_queryset(), id=pk)
        return Response(OrderSerializer(order).data)

    def create(self, request):
        serializer = CustomerOrderCreateSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        customer = request.user.customer
        items = serializer.validated_data.get('items')
        cart = CustomerCart.objects.prefetch_related('items__product').filter(customer=customer).first()
        if not items and cart:
            items = [{'product_id': item.product_id, 'quantity': item.quantity} for item in cart.items.all()]
        if not items:
            return Response({'detail': 'Order must include at least one item.'}, status=status.HTTP_400_BAD_REQUEST)

        with transaction.atomic():
            product_ids = [item['product_id'] for item in items]
            products = {product.id: product for product in Product.objects.select_for_update().filter(id__in=product_ids)}
            if len(products) != len(set(product_ids)):
                return Response({'detail': 'One or more products were not found.'}, status=status.HTTP_400_BAD_REQUEST)
            for item in items:
                product = products[item['product_id']]
                if product.quantity < item['quantity']:
                    return Response({'detail': f'Requested quantity exceeds available stock for {product.sku}.'}, status=status.HTTP_400_BAD_REQUEST)

            order = Order.objects.create(
                order_number=f'CUS-{int(timezone.now().timestamp())}-{customer.id}',
                customer=customer,
                customer_name=customer.name,
                product_name=', '.join(products[item['product_id']].name for item in items[:3]),
                quantity=sum(item['quantity'] for item in items),
                total_items=sum(item['quantity'] for item in items),
                shipping_address=serializer.validated_data.get('shipping_address') or customer.shipping_address,
                pick_list=[
                    {
                        'product_id': item['product_id'],
                        'quantity': item['quantity'],
                        'sku': products[item['product_id']].sku,
                        'name': products[item['product_id']].name,
                    }
                    for item in items
                ],
            )
            for item in items:
                product = products[item['product_id']]
                CustomerOrderItem.objects.create(
                    order=order,
                    product=product,
                    quantity=item['quantity'],
                    unit_price=product.unit_price,
                    line_total=product.unit_price * item['quantity'],
                )
            if serializer.validated_data.get('clear_cart', True) and cart:
                cart.items.all().delete()

        return Response(OrderSerializer(order).data, status=status.HTTP_201_CREATED)

    @action(detail=True, methods=['post'], url_path='cancel')
    def cancel(self, request, pk=None):
        order = get_object_or_404(self.get_queryset(), id=pk)
        if order.status not in [Order.STATUS_PENDING]:
            return Response({'detail': 'Only pending orders can be cancelled.'}, status=status.HTTP_400_BAD_REQUEST)
        order.status = Order.STATUS_CANCELLED
        order.save(update_fields=['status', 'updated_at'])
        return Response(OrderSerializer(order).data)


class CustomerInvoiceViewSet(viewsets.ReadOnlyModelViewSet):
    serializer_class = CustomerInvoiceSerializer
    permission_classes = [CustomerOnly]

    def get_queryset(self):
        return Invoice.objects.select_related('order').filter(order__customer=self.request.user.customer).order_by('-created_at')


class CustomerReturnRequestViewSet(viewsets.ViewSet):
    permission_classes = [CustomerOnly]

    def get_queryset(self):
        return CustomerReturnRequest.objects.select_related('order', 'product').filter(customer=self.request.user.customer).order_by('-created_at')

    def list(self, request):
        return Response(CustomerReturnRequestSerializer(self.get_queryset(), many=True).data)

    def retrieve(self, request, pk=None):
        return_request = get_object_or_404(self.get_queryset(), id=pk)
        return Response(CustomerReturnRequestSerializer(return_request).data)

    def create(self, request):
        serializer = CustomerReturnCreateSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        customer = request.user.customer
        order = get_object_or_404(Order.objects.prefetch_related('items'), id=serializer.validated_data['order_id'], customer=customer)
        if order.status not in [Order.STATUS_DISPATCHED, Order.STATUS_DELIVERED]:
            return Response({'detail': 'Returns can be requested only after dispatch.'}, status=status.HTTP_400_BAD_REQUEST)
        order_item = order.items.filter(product_id=serializer.validated_data['product_id']).first()
        if not order_item:
            return Response({'detail': 'Product is not part of this order.'}, status=status.HTTP_400_BAD_REQUEST)
        already_requested = CustomerReturnRequest.objects.filter(
            order=order,
            product_id=serializer.validated_data['product_id'],
        ).exclude(status=CustomerReturnRequest.STATUS_REJECTED).aggregate(total=Sum('quantity'))['total'] or 0
        if already_requested + serializer.validated_data['quantity'] > order_item.quantity:
            return Response({'detail': 'Return quantity exceeds ordered quantity.'}, status=status.HTTP_400_BAD_REQUEST)
        return_request = CustomerReturnRequest.objects.create(
            return_number=f'RET-{int(timezone.now().timestamp())}-{customer.id}',
            customer=customer,
            order=order,
            product_id=serializer.validated_data['product_id'],
            quantity=serializer.validated_data['quantity'],
            reason=serializer.validated_data['reason'],
        )
        return Response(CustomerReturnRequestSerializer(return_request).data, status=status.HTTP_201_CREATED)


class CycleCountTaskViewSet(viewsets.ModelViewSet):
    queryset = CycleCountTask.objects.select_related('assigned_to').all().order_by('-scheduled_for')
    serializer_class = CycleCountTaskSerializer
    permission_classes = [StaffAndAbove]

    def perform_create(self, serializer):
        zone = serializer.validated_data['zone']
        products = Product.objects.filter(zone=zone)
        expected = {str(product.id): product.quantity for product in products}
        serializer.save(expected_counts=expected)

    @action(detail=True, methods=['post'], url_path='scan')
    def scan(self, request, pk=None):
        task = self.get_object()
        serializer = CycleCountScanSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        product_id = str(serializer.validated_data['product_id'])
        scanned = dict(task.scanned_counts)
        scanned[product_id] = serializer.validated_data['counted_quantity']
        task.scanned_counts = scanned
        task.status = CycleCountTask.STATUS_DISCREPANCY if scanned.get(product_id) != task.expected_counts.get(product_id) else task.status
        task.save(update_fields=['scanned_counts', 'status'])
        log_audit_event('cycle_count_scan', serializer.validated_data['product_id'], request.user.id, order_id=None, details={'task_id': task.id, 'counted_quantity': scanned[product_id]})
        return Response(CycleCountTaskSerializer(task).data)

    @action(detail=True, methods=['patch'], url_path='complete')
    def complete(self, request, pk=None):
        task = self.get_object()
        task.status = CycleCountTask.STATUS_COMPLETED if task.scanned_counts == task.expected_counts else CycleCountTask.STATUS_DISCREPANCY
        task.completed_at = timezone.now()
        task.save(update_fields=['status', 'completed_at'])
        return Response(CycleCountTaskSerializer(task).data)


class StockLogViewSet(viewsets.ReadOnlyModelViewSet):
    queryset = StockLog.objects.select_related('product', 'staff').all()
    serializer_class = StockLogSerializer
    permission_classes = [StaffAndAbove]


class SalesHistoryViewSet(viewsets.ModelViewSet):
    queryset = SalesHistory.objects.select_related('product').all()
    serializer_class = SalesHistorySerializer
    permission_classes = [ManagerOrAdmin]


class ScannerSessionViewSet(viewsets.ViewSet):
    permission_classes = [StaffAndAbove]

    def create(self, request):
        ScannerSession.objects.filter(owner=request.user, is_active=True).update(
            is_active=False,
            revoked_at=timezone.now(),
        )
        serializer = ScannerSessionUpdateSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        session = ScannerSession.objects.create(
            owner=request.user,
            session_key=secrets.token_urlsafe(8),
            secret=secrets.token_urlsafe(18),
            mode=serializer.validated_data.get('mode', ScannerSession.MODE_RECEIVE),
            quantity=serializer.validated_data.get('quantity', 1),
            order_id=serializer.validated_data.get('order_id'),
        )
        return Response(ScannerSessionSerializer(session).data, status=status.HTTP_201_CREATED)

    def partial_update(self, request, pk=None):
        session = get_object_or_404(ScannerSession, session_key=pk, owner=request.user, is_active=True)
        serializer = ScannerSessionUpdateSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        for field, value in serializer.validated_data.items():
            setattr(session, field, value)
        session.save(update_fields=[*serializer.validated_data.keys()])
        return Response(ScannerSessionSerializer(session).data)

    @action(detail=True, methods=['post'], url_path='revoke')
    def revoke(self, request, pk=None):
        session = get_object_or_404(ScannerSession, session_key=pk, owner=request.user, is_active=True)
        session.revoke()
        return Response({'revoked': True})

    @action(detail=False, methods=['post'], url_path='revoke-active')
    def revoke_active(self, request):
        count = ScannerSession.objects.filter(owner=request.user, is_active=True).update(
            is_active=False,
            revoked_at=timezone.now(),
        )
        return Response({'revoked': count})

    @action(
        detail=True,
        methods=['post'],
        url_path='mobile-scan',
        authentication_classes=[],
        permission_classes=[AllowAny],
    )
    def mobile_scan(self, request, pk=None):
        serializer = MobileScanSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        session = get_object_or_404(ScannerSession, session_key=pk, secret=serializer.validated_data['secret'], is_active=True)
        product = get_object_or_404(Product, barcode=serializer.validated_data['barcode'])
        staff = session.owner

        if session.mode == ScannerSession.MODE_RECEIVE:
            quantity = max(1, session.quantity)
            log = apply_stock_change(product, quantity, StockLog.ACTION_IN, staff, f'Mobile QR scanner receive {product.barcode}')
            product.refresh_from_db()
            payload = {
                'mode': session.mode,
                'action': 'Stock Received',
                'quantity_change': quantity,
                'stock_log_id': log.id,
                **barcode_product_payload(product),
            }
        else:
            try:
                apply_stock_change(product, -1, StockLog.ACTION_SCAN_PICK, staff, 'Mobile QR scanner pick confirmation')
            except ValueError as exc:
                return Response({'detail': str(exc)}, status=status.HTTP_400_BAD_REQUEST)
            product.refresh_from_db()
            log_audit_event('mobile_barcode_pick_confirmed', product.id, staff.id if staff else None, product.bin_location, session.order_id)
            payload = {
                'mode': session.mode,
                'action': 'Pick Confirmed',
                'quantity_change': -1,
                'order_id': session.order_id,
                'status': 'confirmed',
                **barcode_product_payload(product),
            }

        session.last_used_at = timezone.now()
        session.save(update_fields=['last_used_at'])
        return Response(payload)


@api_view(['POST'])
@permission_classes([StaffAndAbove])
def stock_in(request):
    serializer = StockMovementSerializer(data=request.data)
    serializer.is_valid(raise_exception=True)
    product = get_object_or_404(Product, id=serializer.validated_data['product_id'])
    log = apply_stock_change(
        product,
        serializer.validated_data['quantity'],
        StockLog.ACTION_IN,
        request.user,
        serializer.validated_data.get('note', ''),
    )
    return Response(StockLogSerializer(log).data, status=status.HTTP_201_CREATED)


@api_view(['POST'])
@permission_classes([StaffAndAbove])
def stock_out(request):
    serializer = StockMovementSerializer(data=request.data)
    serializer.is_valid(raise_exception=True)
    product = get_object_or_404(Product, id=serializer.validated_data['product_id'])
    try:
        log = apply_stock_change(
            product,
            -serializer.validated_data['quantity'],
            StockLog.ACTION_OUT,
            request.user,
            serializer.validated_data.get('note', ''),
        )
    except ValueError as exc:
        return Response({'detail': str(exc)}, status=status.HTTP_400_BAD_REQUEST)
    return Response(StockLogSerializer(log).data, status=status.HTTP_201_CREATED)


def barcode_product_payload(product):
    payload = ProductSerializer(product).data
    payload.update({
        'product_id': product.id,
        'productId': product.id,
        'expected_quantity': product.quantity,
        'binLocation': product.bin_location,
        'supplierName': payload.get('supplier_name'),
        'pick_confirmation_status': 'pending',
        'pickConfirmationStatus': 'pending',
    })
    return payload


@api_view(['GET', 'POST'])
@permission_classes([WarehouseTeam])
def barcode_lookup(request, barcode):
    # 1. SupplierShipment.shipment_code / ASN QR
    shipment = SupplierShipment.objects.filter(shipment_code=barcode).first()
    if shipment:
        return Response({
            'type': 'shipment',
            'shipment': SupplierShipmentSerializer(shipment).data
        })

    product = None
    # 2. Product.barcode
    product = Product.objects.filter(barcode=barcode).first()
    
    # 3. Product.sku
    if not product:
        product = Product.objects.filter(sku=barcode).first()
        
    # 4. SupplierProductCode.supplier_barcode
    if not product:
        spc = SupplierProductCode.objects.filter(supplier_barcode=barcode, is_active=True).first()
        if spc:
            product = spc.product
            
    # 5. SupplierProductCode.supplier_sku
    if not product:
        spc = SupplierProductCode.objects.filter(supplier_sku=barcode, is_active=True).first()
        if spc:
            product = spc.product

    if not product:
        return Response({'detail': f'No product or shipment matches barcode/code: {barcode}'}, status=status.HTTP_404_NOT_FOUND)

    payload = barcode_product_payload(product)

    if request.method == 'POST':
        serializer = BarcodeConfirmSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        if serializer.validated_data['confirm_pick']:
            with transaction.atomic():
                product = Product.objects.select_for_update().get(id=product.id)
                try:
                    apply_stock_change(product, -1, StockLog.ACTION_SCAN_PICK, request.user, 'Barcode pick confirmation')
                except ValueError as exc:
                    return Response({'detail': str(exc)}, status=status.HTTP_400_BAD_REQUEST)
            payload['pick_confirmation_status'] = 'confirmed'
            payload['pickConfirmationStatus'] = 'confirmed'
            payload['expected_quantity'] = product.quantity
            payload['quantity'] = product.quantity
            log_audit_event('barcode_pick_confirmed', product.id, request.user.id, product.bin_location, serializer.validated_data.get('order_id'))

    return Response(payload)


@api_view(['GET'])
@permission_classes([ManagerOrAdmin])
def demand_forecast(request):
    forecasts = [forecast_for_product(product) for product in Product.objects.all().order_by('sku')]
    return Response(ForecastSerializer(forecasts, many=True).data)


@api_view(['GET'])
@permission_classes([ManagerOrAdmin])
def stockout_calendar(request):
    predictions = [
        stockout_prediction_for_product(product)
        for product in Product.objects.all().order_by('sku')
    ]
    predictions.sort(key=lambda item: item['days_until_stockout'] if item['days_until_stockout'] is not None else 999999)
    return Response(StockoutCalendarSerializer(predictions, many=True).data)


@api_view(['POST'])
@permission_classes([ManagerOrAdmin])
def generate_reorder_pos(request):
    purchase_orders = generate_reorder_purchase_orders()
    return Response(PurchaseOrderSerializer(purchase_orders, many=True).data, status=status.HTTP_201_CREATED)


@api_view(['POST'])
@permission_classes([StaffAndAbove])
def confirm_dispatch(request):
    serializer = DispatchConfirmSerializer(data=request.data)
    serializer.is_valid(raise_exception=True)
    order = get_object_or_404(Order, id=serializer.validated_data['order_id'])

    with transaction.atomic():
        subtotal = Decimal('0')
        for item in order.pick_list:
            product = Product.objects.select_for_update().get(id=item['product_id'])
            quantity = int(item.get('quantity', 1))
            apply_stock_change(product, -quantity, StockLog.ACTION_OUT, request.user, f'Dispatch order {order.id}')
            subtotal += product.unit_price * quantity

        tax_amount = (subtotal * serializer.validated_data['tax_rate']) / Decimal('100')
        invoice = Invoice.objects.create(
            order=order,
            invoice_number=f'INV-{order.id}-{int(timezone.now().timestamp())}',
            subtotal=subtotal,
            tax_amount=tax_amount,
            total_amount=subtotal + tax_amount,
            status=Invoice.STATUS_ISSUED,
            issued_at=timezone.now(),
        )
        dispatch = DispatchRecord.objects.create(
            order=order,
            invoice=invoice,
            packed_by=request.user,
            carrier=serializer.validated_data.get('carrier', ''),
            tracking_number=serializer.validated_data.get('tracking_number', ''),
            destination=serializer.validated_data.get('destination', ''),
            status=DispatchRecord.STATUS_SHIPPED,
            dispatched_at=timezone.now(),
        )
        order.status = Order.STATUS_DISPATCHED
        order.save(update_fields=['status', 'updated_at'])
        generate_order_documents(order, dispatch, invoice)

    log_audit_event('dispatch_confirmed', staff_id=request.user.id, order_id=order.id, details={'dispatch_id': dispatch.id, 'invoice_id': invoice.id})
    return Response({
        'dispatch': DispatchRecordSerializer(dispatch).data,
        'invoice': InvoiceSerializer(invoice).data,
    }, status=status.HTTP_201_CREATED)


@api_view(['GET'])
@permission_classes([ManagerOrAdmin])
def export_invoices(request):
    response = _csv_response('wareiq_invoices.csv')
    writer = csv.writer(response)
    writer.writerow(['invoice_number', 'order_id', 'subtotal', 'tax_amount', 'total_amount', 'status', 'issued_at'])
    for invoice in Invoice.objects.select_related('order').all():
        writer.writerow([invoice.invoice_number, invoice.order_id, invoice.subtotal, invoice.tax_amount, invoice.total_amount, invoice.status, invoice.issued_at])
    return response


@api_view(['GET'])
@permission_classes([ManagerOrAdmin])
def export_purchase_orders(request):
    response = _csv_response('wareiq_purchase_orders.csv')
    writer = csv.writer(response)
    writer.writerow(['id', 'product_id', 'supplier_id', 'quantity', 'actual_quantity_received', 'status', 'expected_delivery_date', 'received_at'])
    for po in PurchaseOrder.objects.all():
        writer.writerow([po.id, po.product_id, po.supplier_id, po.quantity, po.actual_quantity_received, po.status, po.expected_delivery_date, po.received_at])
    return response


@api_view(['GET'])
@permission_classes([ManagerOrAdmin])
def export_stock_valuation(request):
    response = _csv_response('wareiq_stock_valuation.csv')
    writer = csv.writer(response)
    writer.writerow(['sku', 'name', 'quantity', 'unit_price', 'stock_value'])
    for product in Product.objects.all():
        writer.writerow([product.sku, product.name, product.quantity, product.unit_price, product.quantity * product.unit_price])
    return response


def _csv_response(filename):
    response = HttpResponse(content_type='text/csv')
    response['Content-Disposition'] = f'attachment; filename="{filename}"'
    return response


@api_view(['GET'])
@permission_classes([ManagerOrAdmin])
def dead_stock(request):
    """Return all products with zero outbound movement for 30, 60, or 90 days.

    Query params:
      threshold=30|60|90  — filter to only products dead for at least N days
                            (default: return all that breach any threshold)
    """
    threshold = request.query_params.get('threshold')
    report = dead_stock_report()
    if threshold:
        try:
            threshold = int(threshold)
            if threshold not in [30, 60, 90]:
                raise ValueError
            report = [item for item in report if item[f'dead_{threshold}d']]
        except ValueError:
            return Response(
                {'detail': 'threshold must be 30, 60, or 90.'},
                status=status.HTTP_400_BAD_REQUEST,
            )
    return Response(DeadStockSerializer(report, many=True).data)


@api_view(['GET'])
@permission_classes([StaffAndAbove])
def order_batches(request):
    """Group all PENDING orders into optimised combined pick-run batches.

    Query params:
      max_per_batch=N  — maximum orders per batch (default 5)
    """
    try:
        max_per_batch = int(request.query_params.get('max_per_batch', 5))
        if max_per_batch < 1:
            raise ValueError
    except ValueError:
        return Response(
            {'detail': 'max_per_batch must be a positive integer.'},
            status=status.HTTP_400_BAD_REQUEST,
        )
    batches = batch_orders_by_proximity(max_orders_per_batch=max_per_batch)
    return Response(OrderBatchSerializer(batches, many=True).data)


@api_view(['GET'])
@permission_classes([StaffAndAbove])
def bin_suggestion(request, product_id):
    """Suggest the optimal bin location for placing incoming stock for a product.

    Query params:
      quantity=N  — number of units to place (default 1)
    """
    try:
        qty = int(request.query_params.get('quantity', 1))
        if qty < 1:
            raise ValueError
    except ValueError:
        return Response(
            {'detail': 'quantity must be a positive integer.'},
            status=status.HTTP_400_BAD_REQUEST,
        )
    suggestion = suggest_bin_for_product(product_id, incoming_quantity=qty)
    if 'error' in suggestion:
        return Response({'detail': suggestion['error']}, status=status.HTTP_404_NOT_FOUND)
    return Response(BinSuggestionSerializer(suggestion).data)


def _common_sku_affixes(skus):
    if not skus:
        return '', ''
    prefix = skus[0]
    suffix = skus[0]
    for sku in skus[1:]:
        while prefix and not sku.startswith(prefix):
            prefix = prefix[:-1]
        while suffix and not sku.endswith(suffix):
            suffix = suffix[1:]
    return prefix, suffix


@api_view(['GET'])
@permission_classes([WarehouseTeam])
def settings_snapshot(request):
    products = Product.objects.all()
    product_count = products.count()
    aggregates = products.aggregate(
        zone_count=Count('zone', distinct=True),
        bin_count=Count('bin_location', distinct=True),
        max_aisle=Max('aisle'),
        max_row=Max('row'),
        total_quantity=Sum('quantity'),
        total_reorder_level=Sum('reorder_level'),
    )

    zones = list(
        products.values('zone')
        .annotate(product_count=Count('id'), total_quantity=Sum('quantity'))
        .order_by('zone')
    )
    skus = list(products.exclude(sku='').values_list('sku', flat=True)[:100])
    sku_prefix, sku_suffix = _common_sku_affixes(skus)
    total_quantity = aggregates['total_quantity'] or 0
    total_reorder_level = aggregates['total_reorder_level'] or 0
    capacity_base = max(total_quantity, total_reorder_level, 1)

    forecasts = [forecast_for_product(product) for product in products.order_by('sku')]
    average_confidence = (
        round(sum(item['confidence'] for item in forecasts) / len(forecasts), 1)
        if forecasts else 0
    )
    active_scanner_sessions = ScannerSession.objects.filter(is_active=True).count()
    pending_purchase_orders = PurchaseOrder.objects.filter(status=PurchaseOrder.STATUS_DRAFT).count()
    pending_orders = Order.objects.filter(status__in=[Order.STATUS_PENDING, Order.STATUS_PICKING]).count()
    last_training_source = SalesHistory.objects.aggregate(last_sale=Max('sold_on'))['last_sale']
    last_scanner_sync = ScannerSession.objects.aggregate(last_used=Max('last_used_at'))['last_used']

    payload = {
        'profile': {
            'id': request.user.id,
            'name': request.user.name,
            'email': request.user.email,
            'role': request.user.role,
            'customer_id': request.user.customer_id,
            'created_at': request.user.created_at,
            'avatar_name': request.user.name or request.user.email,
        },
        'warehouse': {
            'name': f"{aggregates['zone_count'] or 0} zones / {aggregates['bin_count'] or 0} bins",
            'zones': aggregates['zone_count'] or 0,
            'bins': aggregates['bin_count'] or 0,
            'products': product_count,
            'max_capacity': round((total_quantity / capacity_base) * 100),
            'active_scanner_sessions': active_scanner_sessions,
            'has_bin_locations': (aggregates['bin_count'] or 0) > 0,
            'has_forecast_data': bool(forecasts),
            'zone_map': zones,
            'racks_per_zone': aggregates['max_aisle'] or 0,
            'shelves_per_rack': aggregates['max_row'] or 0,
            'barcode_format': 'Stored SKU / barcode values',
            'sku_prefix': sku_prefix,
            'sku_suffix': sku_suffix,
        },
        'ai': {
            'demand_forecasting': bool(forecasts),
            'smart_reorder': pending_purchase_orders > 0,
            'pick_routing': pending_orders > 0,
            'learning_mode': SalesHistory.objects.exists(),
            'confidence_threshold': average_confidence,
            'forecast_range': 14,
            'average_confidence': average_confidence,
            'forecast_count': len(forecasts),
            'pending_purchase_orders': pending_purchase_orders,
            'pending_orders': pending_orders,
            'active_scanner_sessions': active_scanner_sessions,
            'last_training_source': last_training_source,
            'last_scanner_sync': last_scanner_sync,
        },
    }
    serializer = SettingsSnapshotSerializer(payload)
    return Response(serializer.data)


@api_view(['GET'])
@permission_classes([AllowAny])
def health_check(request):
    return Response({'status': 'ok', 'service': 'wareiq-django'})


class SupplierShipmentViewSet(viewsets.ModelViewSet):
    queryset = SupplierShipment.objects.select_related('purchase_order', 'supplier').all().order_by('-created_at')
    serializer_class = SupplierShipmentSerializer
    permission_classes = [StaffAndAbove]
    lookup_field = 'shipment_code'

    @action(detail=True, methods=['post'], url_path='receive')
    def receive(self, request, shipment_code=None):
        shipment = self.get_object()
        serializer = ReceiveShipmentSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        
        with transaction.atomic():
            shipment = SupplierShipment.objects.select_for_update().get(id=shipment.id)
            po = shipment.purchase_order
            
            received_items = serializer.validated_data['items']
            shipment_items = {item.product_id: item for item in shipment.items.all()}
            po_items = {item.product_id: item for item in po.items.all()}
            
            for item_data in received_items:
                prod_id = item_data['product_id']
                qty = item_data['quantity']
                
                product = Product.objects.select_for_update().filter(id=prod_id).first()
                if not product:
                    continue
                
                ship_item = shipment_items.get(product.id)
                if ship_item:
                    ship_item.received_quantity += qty
                    ship_item.save(update_fields=['received_quantity'])
                
                po_item = po_items.get(product.id)
                if po_item:
                    po_item.received_quantity += qty
                    po_item.save(update_fields=['received_quantity'])
                
                product.quantity += qty
                product.save(update_fields=['quantity', 'updated_at'])
                
                StockLog.objects.create(
                    product=product,
                    action=StockLog.ACTION_IN,
                    quantity_change=qty,
                    staff=request.user,
                    note=f'Received via {shipment.shipment_code}',
                )

            all_shipment_received = True
            any_shipment_received = False
            for item in shipment.items.all():
                if item.received_quantity < item.expected_quantity:
                    all_shipment_received = False
                if item.received_quantity > 0:
                    any_shipment_received = True
                    
            if all_shipment_received:
                shipment.status = 'Received'
            elif any_shipment_received:
                shipment.status = 'Partially Received'
            else:
                shipment.status = 'Delivered'
            shipment.save(update_fields=['status', 'updated_at'])

            all_po_received = True
            any_po_received = False
            po_items_list = list(po.items.all())
            for item in po_items_list:
                if item.received_quantity < item.quantity:
                    all_po_received = False
                if item.received_quantity > 0:
                    any_po_received = True
                    
            if all_po_received:
                po.status = 'Received'
                po.received_at = timezone.now()
            elif any_po_received:
                po.status = 'Partially Received'
                po.received_at = timezone.now()
            
            po.actual_quantity_received = sum(item.received_quantity for item in po_items_list)
            po.save(update_fields=['status', 'received_at', 'actual_quantity_received'])
            
        return Response(SupplierShipmentSerializer(shipment).data)


class SupplierPortalProfileView(APIView):
    authentication_classes = [WareIQTokenAuthentication]
    permission_classes = [SupplierOnly]

    def get(self, request):
        user = request.user
        supplier = user.supplier
        return Response({
            'user_id': user.id,
            'name': user.name,
            'email': user.email,
            'role': user.role,
            'supplier': {
                'id': supplier.id,
                'name': supplier.name,
                'email': supplier.email,
                'phone': supplier.phone,
                'on_time_delivery_rate': float(supplier.on_time_delivery_rate),
                'fill_rate': float(supplier.fill_rate),
                'average_lead_time_days': supplier.average_lead_time_days,
            }
        })


class SupplierPortalPurchaseOrderViewSet(viewsets.ReadOnlyModelViewSet):
    authentication_classes = [WareIQTokenAuthentication]
    permission_classes = [SupplierOnly]
    serializer_class = SupplierPurchaseOrderSerializer

    def get_queryset(self):
        return PurchaseOrder.objects.filter(supplier=self.request.user.supplier).order_by('-created_at')

    @action(detail=True, methods=['post'])
    def accept(self, request, pk=None):
        po = self.get_object()
        if po.status not in ['Sent', 'Approved', 'Draft']:
            return Response({'detail': 'Purchase order cannot be accepted in its current status.'}, status=status.HTTP_400_BAD_REQUEST)
        po.status = 'Accepted'
        po.save(update_fields=['status'])
        return Response(SupplierPurchaseOrderSerializer(po).data)

    @action(detail=True, methods=['post'])
    def reject(self, request, pk=None):
        po = self.get_object()
        if po.status not in ['Sent', 'Approved', 'Draft']:
            return Response({'detail': 'Purchase order cannot be rejected in its current status.'}, status=status.HTTP_400_BAD_REQUEST)
        po.status = 'Rejected'
        po.save(update_fields=['status'])
        return Response(SupplierPurchaseOrderSerializer(po).data)

    @action(detail=True, methods=['post'], url_path='shipments')
    def create_shipment(self, request, pk=None):
        po = self.get_object()
        if po.status not in ['Accepted', 'Approved', 'Sent']:
            return Response({'detail': 'Shipments can only be created for accepted/approved purchase orders.'}, status=status.HTTP_400_BAD_REQUEST)
            
        serializer = SupplierShipmentCreateSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        
        with transaction.atomic():
            shipment = SupplierShipment.objects.create(
                purchase_order=po,
                supplier=request.user.supplier,
                status='Packed',
                tracking_number=serializer.validated_data.get('tracking_number', ''),
                carrier=serializer.validated_data.get('carrier', ''),
                expected_delivery_date=serializer.validated_data.get('expected_delivery_date'),
            )
            
            po.status = 'Packed'
            po.save(update_fields=['status'])
            
            for item_data in serializer.validated_data['items']:
                product = get_object_or_404(Product, id=item_data['product_id'])
                SupplierShipmentItem.objects.create(
                    shipment=shipment,
                    product=product,
                    expected_quantity=item_data['expected_quantity'],
                    received_quantity=0,
                )
                
        return Response(SupplierShipmentSerializer(shipment).data, status=status.HTTP_201_CREATED)


class SupplierPortalShipmentViewSet(viewsets.ModelViewSet):
    authentication_classes = [WareIQTokenAuthentication]
    permission_classes = [SupplierOnly]
    serializer_class = SupplierShipmentSerializer
    lookup_field = 'shipment_code'

    def get_queryset(self):
        return SupplierShipment.objects.filter(supplier=self.request.user.supplier).order_by('-created_at')

    @action(detail=True, methods=['patch'], url_path='dispatch')
    def dispatch_shipment(self, request, shipment_code=None):
        shipment = self.get_object()
        if shipment.status not in ['Draft', 'Packed']:
            return Response({'detail': 'Shipment cannot be dispatched in its current status.'}, status=status.HTTP_400_BAD_REQUEST)
            
        tracking_number = request.data.get('tracking_number')
        carrier = request.data.get('carrier')
        
        if tracking_number:
            shipment.tracking_number = tracking_number
        if carrier:
            shipment.carrier = carrier
            
        shipment.status = 'Dispatched'
        shipment.dispatched_at = timezone.now()
        shipment.save(update_fields=['status', 'dispatched_at', 'tracking_number', 'carrier', 'updated_at'])
        
        po = shipment.purchase_order
        po.status = 'Shipped'
        po.save(update_fields=['status'])
        
        return Response(SupplierShipmentSerializer(shipment).data)


class SupplierPortalPerformanceView(APIView):
    authentication_classes = [WareIQTokenAuthentication]
    permission_classes = [SupplierOnly]

    def get(self, request):
        metrics = calculate_supplier_performance()
        supplier_metrics = next(
            (m for m in metrics if m['supplier_id'] == request.user.supplier.id),
            None
        )
        if not supplier_metrics:
            supplier = request.user.supplier
            supplier_metrics = {
                'supplier_id': supplier.id,
                'supplier_name': supplier.name,
                'on_time_delivery_rate': float(supplier.on_time_delivery_rate),
                'fill_rate': float(supplier.fill_rate),
                'average_lead_time_days': float(supplier.average_lead_time_days),
                'lead_time_consistency': 80.0,
                'performance_score': 0.0,
                'purchase_order_count': 0,
            }
        return Response(supplier_metrics)
