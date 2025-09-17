from rest_framework import serializers
from .models import Restaurant
import json


class RestaurantSerializer(serializers.ModelSerializer):
    """
    Serializer for Restaurant model with comprehensive validation and formatting.
    """
    tags_list = serializers.SerializerMethodField(read_only=True)
    is_open = serializers.SerializerMethodField(read_only=True)
    
    class Meta:
        model = Restaurant
        fields = [
            'id', 'name', 'address', 'contact_info', 'description', 
            'tags', 'tags_list', 'timings', 'delivery_estimate', 
            'image', 'is_active', 'is_open', 'cost_for_two', 
            'avg_rating', 'total_ratings', 'created_at', 'updated_at'
        ]
        read_only_fields = ['id', 'created_at', 'updated_at', 'tags_list', 'is_open']
    
    def get_tags_list(self, obj):
        """Return tags as a list for frontend compatibility"""
        return obj.tags_list
    
    def get_is_open(self, obj):
        """Return is_open as alias for is_active"""
        return obj.is_active
    
    def validate_tags(self, value):
        """Validate and format tags field"""
        if isinstance(value, str):
            # Handle comma-separated string
            try:
                # Try to parse as JSON first
                parsed = json.loads(value)
                if isinstance(parsed, list):
                    return parsed
            except json.JSONDecodeError:
                # If not JSON, treat as comma-separated string
                return [tag.strip() for tag in value.split(',') if tag.strip()]
        elif isinstance(value, list):
            # Ensure all items are strings
            return [str(tag).strip() for tag in value if str(tag).strip()]
        return value
    
    def validate_delivery_estimate(self, value):
        """Validate delivery estimate is within reasonable range"""
        if value < 1 or value > 120:
            raise serializers.ValidationError("Delivery estimate must be between 1 and 120 minutes.")
        return value
    
    def validate_avg_rating(self, value):
        """Validate rating is within 0-5 range"""
        if value < 0 or value > 5:
            raise serializers.ValidationError("Rating must be between 0 and 5.")
        return value
    
    def validate_name(self, value):
        """Validate restaurant name is not empty"""
        if not value or not value.strip():
            raise serializers.ValidationError("Restaurant name cannot be empty.")
        return value.strip()


class RestaurantCreateSerializer(RestaurantSerializer):
    """
    Serializer for creating restaurants with required fields validation.
    """
    class Meta(RestaurantSerializer.Meta):
        extra_kwargs = {
            'name': {'required': True},
            'tags': {'required': False},
            'description': {'required': False},
        }


class RestaurantUpdateSerializer(RestaurantSerializer):
    """
    Serializer for updating restaurants with partial update support.
    """
    class Meta(RestaurantSerializer.Meta):
        extra_kwargs = {
            'name': {'required': False},
        }


class RestaurantListSerializer(serializers.ModelSerializer):
    """
    Lightweight serializer for listing restaurants.
    """
    tags_list = serializers.SerializerMethodField()
    is_open = serializers.SerializerMethodField()
    
    class Meta:
        model = Restaurant
        fields = [
            'id', 'name', 'address', 'tags_list', 'delivery_estimate', 
            'image', 'is_active', 'is_open', 'cost_for_two', 
            'avg_rating', 'total_ratings'
        ]
    
    def get_tags_list(self, obj):
        """Return tags as a list"""
        return obj.tags_list
    
    def get_is_open(self, obj):
        """Return is_open as alias for is_active"""
        return obj.is_active