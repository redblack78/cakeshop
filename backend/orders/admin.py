from django.contrib import admin

from .models import Cart, CartItem, Order, OrderItem


class OrderItemInline(admin.TabularInline):
    model = OrderItem
    extra = 0
    readonly_fields = ['product', 'design', 'name', 'unit_price', 'quantity', 'special_instructions']
    exclude = ['preview_image']
    can_delete = False


@admin.register(Order)
class OrderAdmin(admin.ModelAdmin):
    list_display = ['id', 'user', 'full_name', 'total', 'status', 'delivery_date', 'created_at']
    list_editable = ['status']
    list_filter = ['status', 'created_at']
    search_fields = ['full_name', 'email', 'user__username']
    readonly_fields = ['user', 'total', 'created_at']
    inlines = [OrderItemInline]


class CartItemInline(admin.TabularInline):
    model = CartItem
    extra = 0


@admin.register(Cart)
class CartAdmin(admin.ModelAdmin):
    list_display = ['user']
    inlines = [CartItemInline]
