# backend/apps/inventory/serializers.py
from decimal import Decimal
from django.db import transaction
from django.db.models import F, Sum
from rest_framework import serializers
from .models import Category, Product, StockMovement, ProductImage, Warehouse, WarehouseStock

class CategorySerializer(serializers.ModelSerializer):
    children = serializers.SerializerMethodField()
    
    class Meta:
        model = Category
        fields = '__all__'
    
    def get_children(self, obj):
        if obj.category_set.exists():
            return CategorySerializer(obj.category_set.all(), many=True).data
        return []
    
class ProductImageSerializer(serializers.ModelSerializer):
    class Meta:
        model = ProductImage
        fields = '__all__'

class ProductSerializer(serializers.ModelSerializer):
    category_name = serializers.CharField(source='category.name', read_only=True)
    is_low_stock = serializers.ReadOnlyField()
    profit_margin = serializers.ReadOnlyField()
    
    # Add support for multiple images
    images = ProductImageSerializer(many=True, read_only=True)
    new_images = serializers.ListField(
        child=serializers.ImageField(),
        write_only=True,
        required=False,
        help_text="List of images to upload for this product"
    )

    def validate(self, data):
        min_level = data.get('min_stock_level', getattr(self.instance, 'min_stock_level', None))
        max_level = data.get('max_stock_level', getattr(self.instance, 'max_stock_level', None))

        if min_level is not None and max_level is not None and min_level >= max_level:
            raise serializers.ValidationError({
                "min_stock_level": "Minimum stock level must be less than maximum stock level."
            })
        return data

    def create(self, validated_data):
        # Extract images separately before creating the product
        new_images = validated_data.pop('new_images', [])
        validated_data['is_active'] = True
        product = super().create(validated_data)

        # Create ProductImage entries
        for image in new_images:
            ProductImage.objects.create(product=product, image=image)

        return product

    def update(self, instance, validated_data):
        # Handle new images upload
        new_images = validated_data.pop('new_images', [])
        instance = super().update(instance, validated_data)

        for image in new_images:
            ProductImage.objects.create(product=instance, image=image)

        return instance

    class Meta:
        model = Product
        fields = '__all__'  # includes images, category_name, etc.
        extra_fields = ['images', 'new_images']  # DRF ignores but helps readability


class ProductListSerializer(serializers.ModelSerializer):
    """Lightweight serializer for product lists."""
    category_name = serializers.CharField(source='category.name', read_only=True)
    is_low_stock = serializers.ReadOnlyField()
    images = ProductImageSerializer(many=True, read_only=True)

    def get_thumbnail(self, obj):
        first_image = obj.images.first()
        return first_image.image.url if first_image and first_image.image else None

    class Meta:
        model = Product
        fields = [
            'id', 'name', 'sku', 'selling_price', 'stock_quantity',
            'category_name', 'is_low_stock', 'images',
            'cost_price', 'min_stock_level', 'max_stock_level'
        ]
        
class WarehouseSerializer(serializers.ModelSerializer):
    manager_name = serializers.SerializerMethodField()
    total_products = serializers.SerializerMethodField()
    total_units = serializers.SerializerMethodField()
    low_stock_count = serializers.SerializerMethodField()
    stock_value = serializers.SerializerMethodField()

    class Meta:
        model = Warehouse
        fields = '__all__'

    def get_manager_name(self, obj):
        if obj.manager:
            return obj.manager.get_full_name() or obj.manager.username
        return None

    def get_total_products(self, obj):
        return obj.stock_items.filter(is_active=True, quantity__gt=0).count()

    def get_total_units(self, obj):
        return obj.stock_items.filter(is_active=True).aggregate(total=Sum('quantity'))['total'] or 0

    def get_low_stock_count(self, obj):
        return obj.stock_items.filter(is_active=True, quantity__lte=F('min_stock_level')).count()

    def get_stock_value(self, obj):
        items = obj.stock_items.filter(is_active=True).select_related('product')
        total = sum(Decimal(item.quantity) * item.product.cost_price for item in items)
        return str(total.quantize(Decimal('0.01')))


class WarehouseStockSerializer(serializers.ModelSerializer):
    warehouse_name = serializers.CharField(source='warehouse.name', read_only=True)
    warehouse_code = serializers.CharField(source='warehouse.code', read_only=True)
    product_name = serializers.CharField(source='product.name', read_only=True)
    product_sku = serializers.CharField(source='product.sku', read_only=True)
    cost_price = serializers.DecimalField(source='product.cost_price', max_digits=12, decimal_places=2, read_only=True)
    selling_price = serializers.DecimalField(source='product.selling_price', max_digits=12, decimal_places=2, read_only=True)
    is_low_stock = serializers.ReadOnlyField()

    class Meta:
        model = WarehouseStock
        fields = '__all__'


class StockMovementSerializer(serializers.ModelSerializer):
    product_name = serializers.CharField(source='product.name', read_only=True)
    product_sku = serializers.CharField(source='product.sku', read_only=True)
    warehouse_name = serializers.CharField(source='warehouse.name', read_only=True)
    destination_warehouse_name = serializers.CharField(source='destination_warehouse.name', read_only=True)
    user_name = serializers.SerializerMethodField()

    class Meta:
        model = StockMovement
        fields = '__all__'
        read_only_fields = ['user']

    def get_user_name(self, obj):
        if obj.user:
            return obj.user.get_full_name() or obj.user.username
        return None

    def validate(self, attrs):
        movement_type = attrs.get('movement_type')
        quantity = attrs.get('quantity')
        warehouse = attrs.get('warehouse')
        destination_warehouse = attrs.get('destination_warehouse')

        if quantity is None or quantity == 0:
            raise serializers.ValidationError({'quantity': 'Quantity must be non-zero.'})

        if movement_type != 'adjustment' and quantity < 0:
            raise serializers.ValidationError({'quantity': 'Quantity must be positive for this movement type.'})

        if movement_type == 'transfer':
            if not warehouse or not destination_warehouse:
                raise serializers.ValidationError(
                    {'destination_warehouse': 'Source and destination warehouses are required for transfers.'}
                )
            if warehouse == destination_warehouse:
                raise serializers.ValidationError(
                    {'destination_warehouse': 'Destination warehouse must differ from source warehouse.'}
                )

        return attrs

    @transaction.atomic
    def create(self, validated_data):
        request = self.context.get('request')
        user = request.user if request and request.user.is_authenticated else None
        validated_data['user'] = user

        product = Product.objects.select_for_update().get(pk=validated_data['product'].pk)
        movement_type = validated_data['movement_type']
        quantity = validated_data['quantity']
        warehouse = validated_data.get('warehouse')
        destination_warehouse = validated_data.get('destination_warehouse')

        if movement_type in ('in', 'purchase', 'return', 'sale_cancellation'):
            product.stock_quantity += quantity
            product.save(update_fields=['stock_quantity', 'updated_at'])
            if warehouse:
                ws, _ = WarehouseStock.objects.select_for_update().get_or_create(
                    warehouse=warehouse,
                    product=product,
                    defaults={'quantity': 0, 'min_stock_level': product.min_stock_level},
                )
                ws.quantity += quantity
                ws.save(update_fields=['quantity', 'updated_at'])

        elif movement_type in ('out', 'sale'):
            if warehouse:
                ws = WarehouseStock.objects.select_for_update().filter(
                    warehouse=warehouse, product=product
                ).first()
                if not ws or ws.quantity < quantity:
                    available = ws.quantity if ws else 0
                    raise serializers.ValidationError(
                        {'quantity': f'Insufficient stock in {warehouse.name} (available: {available}).'}
                    )
                ws.quantity -= quantity
                ws.save(update_fields=['quantity', 'updated_at'])
            if product.stock_quantity < quantity:
                raise serializers.ValidationError(
                    {'quantity': f'Insufficient total stock for {product.name} (available: {product.stock_quantity}).'}
                )
            product.stock_quantity -= quantity
            product.save(update_fields=['stock_quantity', 'updated_at'])

        elif movement_type == 'adjustment':
            new_total = product.stock_quantity + quantity
            if new_total < 0:
                raise serializers.ValidationError(
                    {'quantity': f'Adjustment would result in negative stock ({new_total}).'}
                )
            if warehouse:
                ws, _ = WarehouseStock.objects.select_for_update().get_or_create(
                    warehouse=warehouse,
                    product=product,
                    defaults={'quantity': 0, 'min_stock_level': product.min_stock_level},
                )
                new_ws = ws.quantity + quantity
                if new_ws < 0:
                    raise serializers.ValidationError(
                        {'quantity': f'Adjustment would result in negative warehouse stock ({new_ws}).'}
                    )
                ws.quantity = new_ws
                ws.save(update_fields=['quantity', 'updated_at'])
            product.stock_quantity = new_total
            product.save(update_fields=['stock_quantity', 'updated_at'])

        elif movement_type == 'transfer':
            src_ws = WarehouseStock.objects.select_for_update().filter(
                warehouse=warehouse, product=product
            ).first()
            if not src_ws or src_ws.quantity < quantity:
                available = src_ws.quantity if src_ws else 0
                raise serializers.ValidationError(
                    {'quantity': f'Insufficient stock in source warehouse {warehouse.name} (available: {available}).'}
                )
            dst_ws, _ = WarehouseStock.objects.select_for_update().get_or_create(
                warehouse=destination_warehouse,
                product=product,
                defaults={'quantity': 0, 'min_stock_level': product.min_stock_level},
            )
            src_ws.quantity -= quantity
            src_ws.save(update_fields=['quantity', 'updated_at'])
            dst_ws.quantity += quantity
            dst_ws.save(update_fields=['quantity', 'updated_at'])

        return super().create(validated_data)

