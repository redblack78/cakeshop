from django.urls import path
from rest_framework.routers import SimpleRouter

from . import views

router = SimpleRouter()
router.register('orders', views.OrderViewSet, basename='order')

urlpatterns = [
    path('cart/', views.CartView.as_view()),
    path('cart/items/', views.CartItemListView.as_view()),
    path('cart/items/<int:pk>/', views.CartItemDetailView.as_view()),
    path('orders/checkout/', views.CheckoutView.as_view()),
] + router.urls
