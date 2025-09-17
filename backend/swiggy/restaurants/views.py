from rest_framework import viewsets, filters, status
from rest_framework.decorators import action
from rest_framework.response import Response
from rest_framework.pagination import PageNumberPagination
from django.db.models import Q

from .models import Restaurant
from .serializers import (
    RestaurantSerializer, 
    RestaurantCreateSerializer, 
    RestaurantUpdateSerializer,
    RestaurantListSerializer
)
from .permissions import IsAdminOrReadOnly


class RestaurantPagination(PageNumberPagination):
    """
    Custom pagination class for restaurants.
    """
    page_size = 12
    page_size_query_param = 'page_size'
    max_page_size = 50


class RestaurantViewSet(viewsets.ModelViewSet):
    """
    ViewSet for Restaurant model with full CRUD operations.
    
    Provides the following endpoints:
    - GET /restaurants/ - List all restaurants (with filtering and pagination)
    - POST /restaurants/ - Create new restaurant (Admin only)
    - GET /restaurants/{id}/ - Retrieve specific restaurant
    - PUT /restaurants/{id}/ - Update restaurant (Admin only)
    - PATCH /restaurants/{id}/ - Partial update restaurant (Admin only)
    - DELETE /restaurants/{id}/ - Delete restaurant (Admin only)
    - GET /restaurants/active/ - List only active restaurants
    - GET /restaurants/search/?q=query - Search restaurants
    """
    
    queryset = Restaurant.objects.all()
    permission_classes = [IsAdminOrReadOnly]
    pagination_class = RestaurantPagination
    filter_backends = [filters.SearchFilter, filters.OrderingFilter]
    search_fields = ['name', 'description', 'address']
    ordering_fields = ['name', 'avg_rating', 'delivery_estimate', 'created_at']
    ordering = ['-created_at']
    
    def get_serializer_class(self):
        """
        Return the appropriate serializer class based on the action.
        """
        if self.action == 'create':
            return RestaurantCreateSerializer
        elif self.action in ['update', 'partial_update']:
            return RestaurantUpdateSerializer
        elif self.action == 'list':
            return RestaurantListSerializer
        return RestaurantSerializer
    
    def get_queryset(self):
        """
        Optionally restricts the returned restaurants with basic filtering.
        """
        queryset = Restaurant.objects.all()
        
        # Basic filtering without django-filter
        is_active = self.request.query_params.get('is_active', None)
        if is_active is not None:
            is_active_bool = is_active.lower() in ['true', '1', 'yes']
            queryset = queryset.filter(is_active=is_active_bool)
        
        delivery_estimate_max = self.request.query_params.get('delivery_estimate_max', None)
        if delivery_estimate_max is not None:
            try:
                delivery_estimate_max = int(delivery_estimate_max)
                queryset = queryset.filter(delivery_estimate__lte=delivery_estimate_max)
            except ValueError:
                pass
        
        avg_rating_min = self.request.query_params.get('avg_rating_min', None)
        if avg_rating_min is not None:
            try:
                avg_rating_min = float(avg_rating_min)
                queryset = queryset.filter(avg_rating__gte=avg_rating_min)
            except ValueError:
                pass
        
        tags = self.request.query_params.get('tags', None)
        if tags:
            # Simple tag filtering
            for tag in tags.split(','):
                tag = tag.strip()
                if tag:
                    queryset = queryset.filter(tags__icontains=tag)
        
        return queryset
    
    def create(self, request, *args, **kwargs):
        """
        Create a new restaurant.
        """
        serializer = self.get_serializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        self.perform_create(serializer)
        
        # Return the full serializer data
        restaurant = serializer.instance
        response_serializer = RestaurantSerializer(restaurant)
        
        headers = self.get_success_headers(serializer.data)
        return Response(
            response_serializer.data, 
            status=status.HTTP_201_CREATED, 
            headers=headers
        )
    
    def update(self, request, *args, **kwargs):
        """
        Update a restaurant.
        """
        partial = kwargs.pop('partial', False)
        instance = self.get_object()
        serializer = self.get_serializer(instance, data=request.data, partial=partial)
        serializer.is_valid(raise_exception=True)
        self.perform_update(serializer)
        
        # Return the full serializer data
        response_serializer = RestaurantSerializer(serializer.instance)
        return Response(response_serializer.data)
    
    @action(detail=False, methods=['get'], permission_classes=[])
    def active(self, request):
        """
        List only active restaurants.
        """
        queryset = self.filter_queryset(self.get_queryset().filter(is_active=True))
        
        page = self.paginate_queryset(queryset)
        if page is not None:
            serializer = RestaurantListSerializer(page, many=True)
            return self.get_paginated_response(serializer.data)
        
        serializer = RestaurantListSerializer(queryset, many=True)
        return Response(serializer.data)
    
    @action(detail=False, methods=['get'], permission_classes=[])
    def search(self, request):
        """
        Search restaurants by query parameter.
        """
        query = request.query_params.get('q', '')
        if not query:
            return Response({'error': 'Query parameter "q" is required'}, 
                          status=status.HTTP_400_BAD_REQUEST)
        
        queryset = self.get_queryset().filter(
            Q(name__icontains=query) |
            Q(description__icontains=query) |
            Q(address__icontains=query)
        )
        
        # Apply additional filters
        queryset = self.filter_queryset(queryset)
        
        page = self.paginate_queryset(queryset)
        if page is not None:
            serializer = RestaurantListSerializer(page, many=True)
            return self.get_paginated_response(serializer.data)
        
        serializer = RestaurantListSerializer(queryset, many=True)
        return Response(serializer.data)
    
    @action(detail=True, methods=['post'], permission_classes=[IsAdminOrReadOnly])
    def toggle_active(self, request, pk=None):
        """
        Toggle the active status of a restaurant.
        """
        restaurant = self.get_object()
        restaurant.is_active = not restaurant.is_active
        restaurant.save()
        
        serializer = RestaurantSerializer(restaurant)
        return Response(serializer.data)