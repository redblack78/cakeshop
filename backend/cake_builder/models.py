from decimal import Decimal

from django.conf import settings
from django.db import models


class DesignElement(models.Model):
    """A decoration customers can place on a cake (shown in the designer palette)."""
    CATEGORIES = [
        ('fruit', 'Fruit'), ('candle', 'Candles'), ('chocolate', 'Chocolate & sweets'),
        ('flower', 'Flowers'), ('party', 'Birthday & party'), ('other', 'Other'),
    ]
    name = models.CharField(max_length=60)
    category = models.CharField(max_length=20, choices=CATEGORIES, default='other')
    emoji = models.CharField(max_length=8, help_text='The symbol drawn on the cake, e.g. a strawberry emoji')
    price = models.DecimalField(max_digits=5, decimal_places=2, default=Decimal('0.50'))
    is_active = models.BooleanField(default=True)

    class Meta:
        ordering = ['category', 'name']

    def __str__(self):
        return f'{self.emoji} {self.name}'


class CakeDesign(models.Model):
    SHAPES = [('round', 'Round'), ('square', 'Square')]
    SIZES = [('small', 'Small (6")'), ('medium', 'Medium (8")'), ('large', 'Large (10")')]
    FLAVORS = [('vanilla', 'Vanilla'), ('chocolate', 'Chocolate'), ('strawberry', 'Strawberry'), ('red_velvet', 'Red velvet')]
    SIZE_PRICE = {'small': Decimal('18.00'), 'medium': Decimal('28.00'), 'large': Decimal('40.00')}
    FLAVOR_EXTRA = {'vanilla': Decimal('0'), 'chocolate': Decimal('2'), 'strawberry': Decimal('2'), 'red_velvet': Decimal('4')}

    user = models.ForeignKey(settings.AUTH_USER_MODEL, on_delete=models.CASCADE, related_name='designs')
    name = models.CharField(max_length=80, default='My custom cake')
    shape = models.CharField(max_length=10, choices=SHAPES, default='round')
    size = models.CharField(max_length=10, choices=SIZES, default='medium')
    flavor = models.CharField(max_length=20, choices=FLAVORS, default='vanilla')
    frosting_color = models.CharField(max_length=7, default='#FFC8DD')
    special_instructions = models.CharField(
        max_length=500, blank=True, default='',
        help_text='Private instructions for the bakery; never rendered on the cake.',
    )
    drawing_data = models.TextField(blank=True, help_text='Freehand drawing as a PNG data URL')
    preview_image = models.TextField(blank=True, help_text='Rendered cake preview as an image data URL')
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        ordering = ['-updated_at']

    def __str__(self):
        return f'{self.name} ({self.user})'

    @property
    def price(self):
        extras = sum((p.element.price for p in self.placements.select_related('element')), Decimal('0'))
        return self.SIZE_PRICE[self.size] + self.FLAVOR_EXTRA[self.flavor] + extras


class PlacedElement(models.Model):
    """One decoration placed on a design. x/y are fractions (0-1) of the cake preview."""
    design = models.ForeignKey(CakeDesign, on_delete=models.CASCADE, related_name='placements')
    element = models.ForeignKey(DesignElement, on_delete=models.PROTECT)
    x = models.FloatField()
    y = models.FloatField()
    scale = models.FloatField(default=1.0)
    rotation = models.FloatField(default=0.0)
    z_order = models.PositiveIntegerField(default=0)

    class Meta:
        ordering = ['z_order']

    def __str__(self):
        return f'{self.element.name} on {self.design.name}'
