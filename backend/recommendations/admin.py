from django.contrib import admin

from .models import ProductInteraction, ProductRating


@admin.register(ProductRating)
class ProductRatingAdmin(admin.ModelAdmin):
    list_display = ('user', 'product', 'score', 'updated_at')
    list_filter = ('score', 'updated_at')
    search_fields = ('user__username', 'product__name')


@admin.register(ProductInteraction)
class ProductInteractionAdmin(admin.ModelAdmin):
    list_display = ('user', 'product', 'event_type', 'created_at')
    list_filter = ('event_type', 'created_at')
    search_fields = ('user__username', 'product__name')
