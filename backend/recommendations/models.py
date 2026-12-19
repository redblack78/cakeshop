from django.conf import settings
from django.core.validators import MaxValueValidator, MinValueValidator
from django.db import models

from products.models import Product


class ProductRating(models.Model):
    """An explicit 1–5 customer rating for a shop product."""
    user = models.ForeignKey(settings.AUTH_USER_MODEL, on_delete=models.CASCADE,
                             related_name='product_ratings')
    product = models.ForeignKey(Product, on_delete=models.CASCADE, related_name='customer_ratings')
    score = models.PositiveSmallIntegerField(validators=[MinValueValidator(1), MaxValueValidator(5)])
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        ordering = ['-updated_at']
        constraints = [
            models.UniqueConstraint(fields=['user', 'product'], name='unique_user_product_rating')
        ]

    def __str__(self):
        return f'{self.user} rated {self.product}: {self.score}/5'


class ProductInteraction(models.Model):
    """Behavioural signals used by the implicit-feedback recommender."""
    VIEW = 'view'
    ADD_TO_CART = 'add_to_cart'
    EVENT_CHOICES = [
        (VIEW, 'Viewed product'),
        (ADD_TO_CART, 'Added to cart'),
    ]

    user = models.ForeignKey(settings.AUTH_USER_MODEL, on_delete=models.CASCADE,
                             related_name='product_interactions')
    product = models.ForeignKey(Product, on_delete=models.CASCADE, related_name='interactions')
    event_type = models.CharField(max_length=20, choices=EVENT_CHOICES)
    created_at = models.DateTimeField(auto_now_add=True, db_index=True)

    class Meta:
        ordering = ['-created_at']
        indexes = [
            models.Index(fields=['user', 'product'], name='recommend_user_prod_idx'),
        ]

    def __str__(self):
        return f'{self.user}: {self.event_type} {self.product}'
