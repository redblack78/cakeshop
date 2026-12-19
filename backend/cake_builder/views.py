from rest_framework import permissions, viewsets
from rest_framework.response import Response
from rest_framework.views import APIView

from .models import CakeDesign, DesignElement
from .serializers import CakeDesignListSerializer, CakeDesignSerializer, DesignElementSerializer


class DesignElementViewSet(viewsets.ReadOnlyModelViewSet):
    queryset = DesignElement.objects.filter(is_active=True)
    serializer_class = DesignElementSerializer
    pagination_class = None


class CakeDesignViewSet(viewsets.ModelViewSet):
    """Customers can only see and change their own designs."""
    permission_classes = [permissions.IsAuthenticated]

    def get_queryset(self):
        return CakeDesign.objects.filter(user=self.request.user).prefetch_related('placements__element')

    def get_serializer_class(self):
        return CakeDesignListSerializer if self.action == 'list' else CakeDesignSerializer


class DesignOptionsView(APIView):
    """Cake shapes, sizes and flavours with their prices, so the frontend never hard-codes them."""
    permission_classes = [permissions.AllowAny]

    def get(self, request):
        return Response({
            'shapes': [{'value': v, 'label': l} for v, l in CakeDesign.SHAPES],
            'sizes': [{'value': v, 'label': l, 'price': CakeDesign.SIZE_PRICE[v]} for v, l in CakeDesign.SIZES],
            'flavors': [{'value': v, 'label': l, 'extra': CakeDesign.FLAVOR_EXTRA[v]} for v, l in CakeDesign.FLAVORS],
        })
