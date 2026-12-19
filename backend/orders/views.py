from django.db import transaction
from rest_framework import permissions, status, viewsets
from rest_framework.response import Response
from rest_framework.views import APIView

from .models import Cart, CartItem, Order, OrderItem
from .serializers import (MAX_QTY, AddToCartSerializer, CartSerializer, CheckoutSerializer,
                          OrderSerializer, UpdateQuantitySerializer)


def cart_response(request, http_status=status.HTTP_200_OK):
    cart, _ = Cart.objects.get_or_create(user=request.user)
    return Response(CartSerializer(cart, context={'request': request}).data, status=http_status)


class CartView(APIView):
    permission_classes = [permissions.IsAuthenticated]

    def get(self, request):
        return cart_response(request)


class CartItemListView(APIView):
    permission_classes = [permissions.IsAuthenticated]

    def post(self, request):
        serializer = AddToCartSerializer(data=request.data, context={'request': request})
        serializer.is_valid(raise_exception=True)
        data = serializer.validated_data
        cart, _ = Cart.objects.get_or_create(user=request.user)
        lookup = {'product': data['product']} if 'product' in data else {'design': data['design']}
        item, created = CartItem.objects.get_or_create(cart=cart, defaults={'quantity': 0}, **lookup)
        item.quantity = min(item.quantity + data['quantity'], MAX_QTY)
        item.save()
        return cart_response(request, status.HTTP_201_CREATED)


class CartItemDetailView(APIView):
    permission_classes = [permissions.IsAuthenticated]

    def _item(self, request, pk):
        return CartItem.objects.filter(cart__user=request.user, pk=pk).first()

    def patch(self, request, pk):
        item = self._item(request, pk)
        if not item:
            return Response({'detail': 'Item not found.'}, status=status.HTTP_404_NOT_FOUND)
        serializer = UpdateQuantitySerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        item.quantity = serializer.validated_data['quantity']
        item.save()
        return cart_response(request)

    def delete(self, request, pk):
        item = self._item(request, pk)
        if not item:
            return Response({'detail': 'Item not found.'}, status=status.HTTP_404_NOT_FOUND)
        item.delete()
        return cart_response(request)


class CheckoutView(APIView):
    """Demo checkout: turns the cart into an order. No payment is taken."""
    permission_classes = [permissions.IsAuthenticated]

    @transaction.atomic
    def post(self, request):
        serializer = CheckoutSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        cart, _ = Cart.objects.get_or_create(user=request.user)
        items = list(cart.items.select_related('product', 'design'))
        if not items:
            return Response({'detail': 'Your cart is empty.'}, status=status.HTTP_400_BAD_REQUEST)
        unavailable = [i.name for i in items if i.product and not i.product.is_available]
        if unavailable:
            return Response({'detail': f'No longer available: {", ".join(unavailable)}. Remove it from your cart.'},
                            status=status.HTTP_400_BAD_REQUEST)

        order = Order.objects.create(user=request.user, **serializer.validated_data)
        total = 0
        for i in items:
            OrderItem.objects.create(
                order=order, product=i.product, design=i.design, name=i.name,
                unit_price=i.unit_price, quantity=i.quantity,
                preview_image=i.design.preview_image if i.design else '',
                special_instructions=i.design.special_instructions if i.design else '')
            total += i.line_total
        order.total = total
        order.save(update_fields=['total'])
        cart.items.all().delete()
        return Response(OrderSerializer(order).data, status=status.HTTP_201_CREATED)


class OrderViewSet(viewsets.ReadOnlyModelViewSet):
    permission_classes = [permissions.IsAuthenticated]
    serializer_class = OrderSerializer

    def get_queryset(self):
        return Order.objects.filter(user=self.request.user).prefetch_related('items')
