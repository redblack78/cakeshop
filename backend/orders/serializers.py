import datetime

from rest_framework import serializers

from cake_builder.models import CakeDesign
from products.models import Product

from .models import CartItem, Order, OrderItem

MAX_QTY = 20


class CartItemSerializer(serializers.ModelSerializer):
    name = serializers.CharField(read_only=True)
    unit_price = serializers.DecimalField(max_digits=8, decimal_places=2, read_only=True)
    line_total = serializers.DecimalField(max_digits=9, decimal_places=2, read_only=True)
    kind = serializers.SerializerMethodField()
    image = serializers.SerializerMethodField()

    class Meta:
        model = CartItem
        fields = ['id', 'kind', 'product', 'design', 'name', 'image', 'unit_price', 'quantity', 'line_total']

    def get_kind(self, obj):
        return 'product' if obj.product_id else 'design'

    def get_image(self, obj):
        if obj.product_id:
            request = self.context.get('request')
            return request.build_absolute_uri(obj.product.image.url) if obj.product.image else ''
        return obj.design.preview_image


class CartSerializer(serializers.Serializer):
    items = CartItemSerializer(many=True)
    total = serializers.DecimalField(max_digits=9, decimal_places=2)
    count = serializers.SerializerMethodField()

    def get_count(self, cart):
        return sum(i.quantity for i in cart.items.all())


class AddToCartSerializer(serializers.Serializer):
    product = serializers.PrimaryKeyRelatedField(queryset=Product.objects.filter(is_available=True), required=False)
    design = serializers.PrimaryKeyRelatedField(queryset=CakeDesign.objects.all(), required=False)
    quantity = serializers.IntegerField(min_value=1, max_value=MAX_QTY, default=1)

    def validate(self, attrs):
        if ('product' in attrs) == ('design' in attrs):
            raise serializers.ValidationError('Send either a product or a design.')
        design = attrs.get('design')
        if design and design.user != self.context['request'].user:
            raise serializers.ValidationError({'design': 'This design does not belong to you.'})
        return attrs


class UpdateQuantitySerializer(serializers.Serializer):
    quantity = serializers.IntegerField(min_value=1, max_value=MAX_QTY)


class OrderItemSerializer(serializers.ModelSerializer):
    line_total = serializers.DecimalField(max_digits=9, decimal_places=2, read_only=True)

    class Meta:
        model = OrderItem
        fields = ['id', 'name', 'unit_price', 'quantity', 'line_total', 'preview_image', 'special_instructions']


class OrderSerializer(serializers.ModelSerializer):
    items = OrderItemSerializer(many=True, read_only=True)
    status_label = serializers.CharField(source='get_status_display', read_only=True)

    class Meta:
        model = Order
        fields = ['id', 'status', 'status_label', 'full_name', 'email', 'phone', 'address',
                  'delivery_date', 'notes', 'total', 'created_at', 'items']


class CheckoutSerializer(serializers.Serializer):
    full_name = serializers.CharField(max_length=120)
    email = serializers.EmailField()
    phone = serializers.CharField(max_length=30)
    address = serializers.CharField(max_length=300)
    delivery_date = serializers.DateField(required=False, allow_null=True)
    notes = serializers.CharField(max_length=500, required=False, allow_blank=True)

    def validate_delivery_date(self, value):
        if value and value < datetime.date.today():
            raise serializers.ValidationError('Pick a date from today onwards.')
        return value
