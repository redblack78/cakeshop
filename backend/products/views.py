from rest_framework import viewsets

from .models import Category, Product
from .serializers import CategorySerializer, ProductSerializer


class CategoryViewSet(viewsets.ReadOnlyModelViewSet):
    queryset = Category.objects.all()
    serializer_class = CategorySerializer


class ProductViewSet(viewsets.ReadOnlyModelViewSet):
    """Supports ?category=<slug>, ?featured=1 and ?search=<text>."""
    serializer_class = ProductSerializer

    def get_queryset(self):
        qs = Product.objects.filter(is_available=True).select_related('category')
        params = self.request.query_params
        if params.get('category'):
            qs = qs.filter(category__slug=params['category'])
        if params.get('featured') == '1':
            qs = qs.filter(is_featured=True)
        if params.get('search'):
            qs = qs.filter(name__icontains=params['search'])
        return qs
