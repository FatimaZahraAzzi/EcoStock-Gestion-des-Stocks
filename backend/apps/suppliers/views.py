from django.core.exceptions import ValidationError as DjangoValidationError
from django_filters.rest_framework import DjangoFilterBackend
from rest_framework import filters, status, viewsets
from rest_framework.decorators import action
from rest_framework.permissions import IsAuthenticated
from rest_framework.response import Response

from config.pagination import StandardResultsSetPagination
from .models import PurchaseOrder, Supplier
from .serializers import PurchaseOrderSerializer, SupplierSerializer


class SupplierViewSet(viewsets.ModelViewSet):
    permission_classes = [IsAuthenticated]
    queryset = Supplier.objects.filter(is_active=True)
    serializer_class = SupplierSerializer
    filter_backends = [DjangoFilterBackend, filters.SearchFilter, filters.OrderingFilter]
    search_fields = ['name', 'code', 'contact_person', 'email', 'phone', 'city']
    ordering_fields = ['name', 'lead_time_days', 'rating', 'created_at']
    ordering = ['name']
    pagination_class = StandardResultsSetPagination

    def perform_destroy(self, instance):
        instance.is_active = False
        instance.save(update_fields=['is_active', 'updated_at'])


class PurchaseOrderViewSet(viewsets.ModelViewSet):
    permission_classes = [IsAuthenticated]
    queryset = (
        PurchaseOrder.objects.select_related('supplier', 'warehouse', 'created_by')
        .prefetch_related('items__product')
        .filter(is_active=True)
    )
    serializer_class = PurchaseOrderSerializer
    filter_backends = [DjangoFilterBackend, filters.SearchFilter, filters.OrderingFilter]
    filterset_fields = ['status', 'supplier', 'warehouse']
    search_fields = ['order_number', 'supplier__name', 'notes']
    ordering_fields = ['order_date', 'expected_delivery_date', 'total_amount', 'created_at']
    ordering = ['-created_at']
    pagination_class = StandardResultsSetPagination

    @action(detail=True, methods=['post'])
    def mark_ordered(self, request, pk=None):
        po = self.get_object()
        if po.status != 'draft':
            return Response(
                {'error': f"Only draft orders can be marked ordered (current: {po.status})."},
                status=status.HTTP_400_BAD_REQUEST,
            )
        po.status = 'ordered'
        po.save(update_fields=['status', 'updated_at'])
        return Response(self.get_serializer(po).data)

    @action(detail=True, methods=['post'])
    def receive(self, request, pk=None):
        po = self.get_object()
        item_quantities = request.data.get('items')
        try:
            po.receive_items(user=request.user, item_quantities=item_quantities)
        except (DjangoValidationError, ValueError) as exc:
            message = getattr(exc, 'message', None) or str(exc)
            return Response({'error': message}, status=status.HTTP_400_BAD_REQUEST)
        po = self.get_queryset().get(pk=po.pk)
        return Response(self.get_serializer(po).data)

    @action(detail=True, methods=['post'])
    def cancel(self, request, pk=None):
        po = self.get_object()
        if po.status in ('received', 'partially_received', 'cancelled'):
            return Response(
                {'error': f"Cannot cancel order in status '{po.status}'."},
                status=status.HTTP_400_BAD_REQUEST,
            )
        po.status = 'cancelled'
        po.save(update_fields=['status', 'updated_at'])
        return Response(self.get_serializer(po).data)

    def perform_destroy(self, instance):
        instance.is_active = False
        instance.save(update_fields=['is_active', 'updated_at'])
