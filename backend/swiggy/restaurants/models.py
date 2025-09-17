from django.db import models
from django.contrib.auth import get_user_model
from django.core.validators import MinValueValidator, MaxValueValidator
import json

User = get_user_model()


class Restaurant(models.Model):
    """
    Restaurant model for managing restaurant information.
    """
    name = models.CharField(max_length=255, help_text="Restaurant name")
    address = models.TextField(blank=True, help_text="Restaurant address")
    contact_info = models.CharField(max_length=255, blank=True, help_text="Contact information (phone, email)")
    description = models.TextField(blank=True, help_text="Restaurant description")
    tags = models.JSONField(default=list, blank=True, help_text="Tags/cuisines as JSON array")
    timings = models.CharField(max_length=255, blank=True, help_text="Operating hours")
    delivery_estimate = models.PositiveIntegerField(
        default=30,
        validators=[MinValueValidator(1), MaxValueValidator(120)],
        help_text="Delivery time estimate in minutes"
    )
    image = models.URLField(blank=True, help_text="Restaurant image URL")
    is_active = models.BooleanField(default=True, help_text="Is restaurant open/active")
    
    # Additional fields for better functionality
    cost_for_two = models.CharField(max_length=100, blank=True, help_text="Cost for two people")
    avg_rating = models.DecimalField(
        max_digits=3, 
        decimal_places=1, 
        default=0.0,
        validators=[MinValueValidator(0.0), MaxValueValidator(5.0)],
        help_text="Average rating out of 5"
    )
    total_ratings = models.PositiveIntegerField(default=0, help_text="Total number of ratings")
    
    # Timestamps
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)
    
    class Meta:
        ordering = ['-created_at']
        indexes = [
            models.Index(fields=['is_active']),
            models.Index(fields=['delivery_estimate']),
            models.Index(fields=['avg_rating']),
        ]
    
    def __str__(self):
        return self.name
    
    @property
    def tags_list(self):
        """Return tags as a list if it's stored as JSON string"""
        if isinstance(self.tags, str):
            try:
                return json.loads(self.tags)
            except json.JSONDecodeError:
                return []
        return self.tags if isinstance(self.tags, list) else []
    
    @property
    def is_open(self):
        """Alias for is_active for frontend compatibility"""
        return self.is_active
    
    def save(self, *args, **kwargs):
        """Custom save method to handle tags formatting"""
        if isinstance(self.tags, str):
            # If tags is a comma-separated string, convert to list
            self.tags = [tag.strip() for tag in self.tags.split(',') if tag.strip()]
        super().save(*args, **kwargs)