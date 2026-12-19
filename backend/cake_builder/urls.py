from django.urls import path
from rest_framework.routers import SimpleRouter

from .views import CakeDesignViewSet, DesignElementViewSet, DesignOptionsView

router = SimpleRouter()
router.register('design-elements', DesignElementViewSet, basename='design-element')
router.register('designs', CakeDesignViewSet, basename='design')
urlpatterns = [path('design-options/', DesignOptionsView.as_view())] + router.urls
