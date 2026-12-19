from django.urls import path

from .views import (
    ProductInteractionView,
    ProductRatingView,
    RecommendationListView,
    SimilarProductsView,
)

urlpatterns = [
    path('recommendations/', RecommendationListView.as_view(), name='recommendations'),
    path('recommendations/similar/<int:product_id>/', SimilarProductsView.as_view(), name='similar-products'),
    path('recommendations/ratings/', ProductRatingView.as_view(), name='product-ratings'),
    path('recommendations/events/', ProductInteractionView.as_view(), name='product-interactions'),
]
