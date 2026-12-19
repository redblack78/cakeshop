from rest_framework import serializers

from products.models import Product
from .models import ProductInteraction


class RatingInputSerializer(serializers.Serializer):
    product_id = serializers.PrimaryKeyRelatedField(
        source='product', queryset=Product.objects.filter(is_available=True)
    )
    score = serializers.IntegerField(min_value=1, max_value=5)


class InteractionInputSerializer(serializers.Serializer):
    product_id = serializers.PrimaryKeyRelatedField(
        source='product', queryset=Product.objects.filter(is_available=True)
    )
    event_type = serializers.ChoiceField(choices=[
        ProductInteraction.VIEW,
        ProductInteraction.ADD_TO_CART,
    ])
