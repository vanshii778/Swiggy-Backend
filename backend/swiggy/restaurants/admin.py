from django.contrib import admin
from .models import Restaurant


@admin.register(Restaurant)
class RestaurantAdmin(admin.ModelAdmin):
    list_display = ('name', 'is_active', 'avg_rating', 'delivery_estimate', 'cost_for_two', 'created_at')
    list_filter = ('is_active', 'delivery_estimate', 'avg_rating', 'created_at')
    search_fields = ('name', 'address', 'tags', 'description')
    readonly_fields = ('created_at', 'updated_at')
    list_editable = ('is_active',)
    ordering = ('-created_at',)
    
    fieldsets = (
        ('Basic Information', {
            'fields': ('name', 'description', 'address', 'contact_info')
        }),
        ('Menu & Pricing', {
            'fields': ('tags', 'cost_for_two')
        }),
        ('Operations', {
            'fields': ('timings', 'delivery_estimate', 'is_active')
        }),
        ('Media', {
            'fields': ('image',)
        }),
        ('Ratings', {
            'fields': ('avg_rating', 'total_ratings')
        }),
        ('Timestamps', {
            'fields': ('created_at', 'updated_at'),
            'classes': ('collapse',)
        }),
    )