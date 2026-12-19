from decimal import Decimal

from django.conf import settings
from django.db import models

from cake_builder.models import CakeDesign
from products.models import Product


class Cart(models.Model):
    user = models.OneToOneField(settings.AUTH_USER_MODEL, on_delete=models.CASCADE, related_name='cart')

    def __str__(self):
        return f'Cart of {self.user}'

    @property
    def total(self):
        return sum((i.line_total for i in self.items.all()), Decimal('0'))


class CartItem(models.Model):
    """A cart line is either a shop product or one of the customer's custom designs."""
    cart = models.ForeignKey(Cart, on_delete=models.CASCADE, related_name='items')
    product = models.ForeignKey(Product, null=True, blank=True, on_delete=models.CASCADE)
    design = models.ForeignKey(CakeDesign, null=True, blank=True, on_delete=models.CASCADE)
    quantity = models.PositiveIntegerField(default=1)

    @property
    def name(self):
        return self.product.name if self.product else f'Custom cake: {self.design.name}'

    @property
    def unit_price(self):
        return self.product.price if self.product else self.design.price

    @property
    def line_total(self):
        return self.unit_price * self.quantity


class Order(models.Model):
    STATUSES = [('pending', 'Pending'), ('preparing', 'Preparing'), ('ready', 'Ready for pickup / delivery'),
                ('delivered', 'Delivered'), ('cancelled', 'Cancelled')]
    user = models.ForeignKey(settings.AUTH_USER_MODEL, on_delete=models.CASCADE, related_name='orders')
    status = models.CharField(max_length=12, choices=STATUSES, default='pending')
    full_name = models.CharField(max_length=120)
    email = models.EmailField()
    phone = models.CharField(max_length=30)
    address = models.CharField(max_length=300)
    delivery_date = models.DateField(null=True, blank=True)
    notes = models.CharField(max_length=500, blank=True)
    total = models.DecimalField(max_digits=9, decimal_places=2, default=0)
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ['-created_at']

    def __str__(self):
        return f'Order #{self.pk} by {self.user}'


class OrderItem(models.Model):
    order = models.ForeignKey(Order, on_delete=models.CASCADE, related_name='items')
    product = models.ForeignKey(Product, null=True, blank=True, on_delete=models.SET_NULL)
    design = models.ForeignKey(CakeDesign, null=True, blank=True, on_delete=models.SET_NULL)
    name = models.CharField(max_length=160)           # snapshot, survives later edits/deletes
    unit_price = models.DecimalField(max_digits=8, decimal_places=2)
    quantity = models.PositiveIntegerField()
    preview_image = models.TextField(blank=True)      # snapshot of a custom design's preview
    special_instructions = models.CharField(max_length=500, blank=True, default='')

    @property
    def line_total(self):
        return self.unit_price * self.quantity

    def __str__(self):
        return f'{self.quantity} x {self.name}'
