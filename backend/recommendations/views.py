from datetime import timedelta

from django.db.models import Avg, Count
from django.utils import timezone
from rest_framework import permissions, status
from rest_framework.response import Response
from rest_framework.views import APIView

from products.models import Product
from products.serializers import ProductSerializer

from .engine import get_recommendations, get_similar_products
from .models import ProductInteraction, ProductRating
from .serializers import InteractionInputSerializer, RatingInputSerializer


def _limit(request, default=4, maximum=12):
    try:
        value = int(request.query_params.get('limit', default))
    except (TypeError, ValueError):
        value = default
    return max(1, min(value, maximum))


def _product_payload(product, request):
    return ProductSerializer(product, context={'request': request}).data


class RecommendationListView(APIView):
    """Personalised hybrid recommendations for signed-in users; popular cakes for guests."""
    permission_classes = [permissions.AllowAny]

    def get(self, request):
        results, metadata = get_recommendations(request.user, limit=_limit(request))
        return Response({
            'strategy': metadata['strategy'],
            'cold_start': metadata['cold_start'],
            'results': [
                {
                    'product': _product_payload(product, request),
                    'score': score,
                    'reason': reason,
                }
                for product, score, reason in results
            ],
        })


class SimilarProductsView(APIView):
    permission_classes = [permissions.AllowAny]

    def get(self, request, product_id):
        if not Product.objects.filter(pk=product_id, is_available=True).exists():
            return Response({'detail': 'Product not found.'}, status=status.HTTP_404_NOT_FOUND)
        results = get_similar_products(product_id, limit=_limit(request))
        return Response({
            'results': [
                {'product': _product_payload(product, request), 'score': score, 'reason': reason}
                for product, score, reason in results
            ]
        })


class ProductRatingView(APIView):
    """Public rating summary; authenticated customers can create/update their rating."""
    def get_permissions(self):
        if self.request.method == 'POST':
            return [permissions.IsAuthenticated()]
        return [permissions.AllowAny()]

    def get(self, request):
        product_id = request.query_params.get('product_id')
        if not product_id:
            return Response({'detail': 'product_id is required.'}, status=status.HTTP_400_BAD_REQUEST)
        if not Product.objects.filter(pk=product_id, is_available=True).exists():
            return Response({'detail': 'Product not found.'}, status=status.HTTP_404_NOT_FOUND)
        stats = ProductRating.objects.filter(product_id=product_id).aggregate(
            average=Avg('score'), count=Count('id')
        )
        own_rating = None
        if request.user.is_authenticated:
            own_rating = ProductRating.objects.filter(
                user=request.user, product_id=product_id
            ).values_list('score', flat=True).first()
        return Response({
            'average_rating': round(float(stats['average']), 2) if stats['average'] is not None else None,
            'rating_count': stats['count'],
            'my_rating': own_rating,
        })

    def post(self, request):
        serializer = RatingInputSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        rating, created = ProductRating.objects.update_or_create(
            user=request.user,
            product=serializer.validated_data['product'],
            defaults={'score': serializer.validated_data['score']},
        )
        return Response({
            'score': rating.score,
            'created': created,
            'detail': 'Rating saved successfully.',
        }, status=status.HTTP_201_CREATED if created else status.HTTP_200_OK)


class ProductInteractionView(APIView):
    permission_classes = [permissions.IsAuthenticated]

    def post(self, request):
        serializer = InteractionInputSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        product = serializer.validated_data['product']
        event_type = serializer.validated_data['event_type']
        # React StrictMode can run mount effects twice in development. Collapse
        # repeated views inside a short window, but keep every cart addition.
        if event_type == ProductInteraction.VIEW:
            recent_view = ProductInteraction.objects.filter(
                user=request.user,
                product=product,
                event_type=event_type,
                created_at__gte=timezone.now() - timedelta(minutes=30),
            ).exists()
            if recent_view:
                return Response({'detail': 'Recent view already recorded.'}, status=status.HTTP_200_OK)
        ProductInteraction.objects.create(
            user=request.user,
            product=product,
            event_type=event_type,
        )
        return Response({'detail': 'Interaction recorded.'}, status=status.HTTP_201_CREATED)
