from django.contrib import admin
from django.utils.html import format_html

from .models import Category, Product


@admin.register(Category)
class CategoryAdmin(admin.ModelAdmin):
    list_display = ['name', 'slug']
    prepopulated_fields = {'slug': ('name',)}


@admin.register(Product)
class ProductAdmin(admin.ModelAdmin):
    list_display = ['thumb', 'name', 'category', 'price', 'is_featured', 'is_available']
    list_display_links = ['thumb', 'name']
    list_editable = ['price', 'is_featured', 'is_available']
    list_filter = ['category', 'is_featured', 'is_available']
    search_fields = ['name', 'description']

    @admin.display(description='Image')
    def thumb(self, obj):
        return format_html('<img src="{}" style="height:44px;border-radius:8px">', obj.image.url) if obj.image else '-'
