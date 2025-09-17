from django.urls import path, include
from rest_framework.routers import DefaultRouter
from .views import RestaurantViewSet

# Create a router and register our viewset with it
router = DefaultRouter()
router.register(r'restaurants', RestaurantViewSet, basename='restaurant')

# The API URLs are now determined automatically by the router
urlpatterns = [
    path('api/', include(router.urls)),
]

# This will create the following URL patterns:
# GET    /api/restaurants/          - List restaurants
# POST   /api/restaurants/          - Create restaurant (Admin only)
# GET    /api/restaurants/{id}/     - Retrieve restaurant
# PUT    /api/restaurants/{id}/     - Update restaurant (Admin only)
# PATCH  /api/restaurants/{id}/     - Partial update restaurant (Admin only)
# DELETE /api/restaurants/{id}/     - Delete restaurant (Admin only)
# GET    /api/restaurants/active/   - List active restaurants
# GET    /api/restaurants/search/   - Search restaurants
# POST   /api/restaurants/{id}/toggle_active/ - Toggle restaurant status (Admin only)