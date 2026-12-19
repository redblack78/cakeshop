from django.contrib import admin
from django.utils.html import format_html

from .models import CakeDesign, DesignElement, PlacedElement


@admin.register(DesignElement)
class DesignElementAdmin(admin.ModelAdmin):
    list_display = ['emoji', 'name', 'category', 'price', 'is_active']
    list_display_links = ['emoji', 'name']
    list_editable = ['price', 'is_active']
    list_filter = ['category', 'is_active']


class PlacedElementInline(admin.TabularInline):
    model = PlacedElement
    extra = 0


@admin.register(CakeDesign)
class CakeDesignAdmin(admin.ModelAdmin):
    list_display = ['thumb', 'name', 'user', 'shape', 'size', 'flavor', 'updated_at']
    list_display_links = ['thumb', 'name']
    list_filter = ['shape', 'size', 'flavor']
    readonly_fields = ['big_preview', 'created_at', 'updated_at']
    exclude = ['drawing_data', 'preview_image']
    inlines = [PlacedElementInline]

    @admin.display(description='Preview')
    def thumb(self, obj):
        return format_html('<img src="{}" style="height:44px;border-radius:50%">', obj.preview_image) if obj.preview_image else '-'

    @admin.display(description='Preview')
    def big_preview(self, obj):
        return format_html('<img src="{}" style="height:240px;border-radius:12px">', obj.preview_image) if obj.preview_image else '-'
