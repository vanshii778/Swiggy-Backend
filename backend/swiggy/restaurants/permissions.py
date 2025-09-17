from rest_framework.permissions import BasePermission, SAFE_METHODS


class IsAdminOrReadOnly(BasePermission):
    """
    Custom permission to only allow admin users to edit restaurants.
    Regular authenticated users can view restaurants.
    Anonymous users can only view restaurants.
    """
    
    def has_permission(self, request, view):
        """
        Check if the user has permission to access the view.
        """
        # Read permissions for any request (GET, HEAD, OPTIONS)
        if request.method in SAFE_METHODS:
            return True
        
        # Write permissions only for authenticated admin users
        return request.user and request.user.is_authenticated and request.user.is_staff


class IsOwnerOrAdminOrReadOnly(BasePermission):
    """
    Custom permission to allow:
    - Admin users: full access
    - Owner users: full access to their own restaurants
    - Authenticated users: read-only access
    - Anonymous users: read-only access
    """
    
    def has_permission(self, request, view):
        """
        Check if the user has permission to access the view.
        """
        # Read permissions for any request
        if request.method in SAFE_METHODS:
            return True
        
        # Write permissions only for authenticated users
        return request.user and request.user.is_authenticated
    
    def has_object_permission(self, request, view, obj):
        """
        Check if the user has permission to access the specific object.
        """
        # Read permissions for any request
        if request.method in SAFE_METHODS:
            return True
        
        # Write permissions for admin users or if the user is the owner
        if request.user and request.user.is_authenticated:
            if request.user.is_staff:
                return True
            # If the restaurant model has an owner field, check ownership
            # For now, we'll only allow admin users to modify
            return False
        
        return False


class IsAuthenticatedOrReadOnlyForList(BasePermission):
    """
    Custom permission for restaurant listing:
    - Anyone can view the list of restaurants
    - Only authenticated users can create restaurants
    """
    
    def has_permission(self, request, view):
        """
        Check if the user has permission to access the view.
        """
        # Read permissions for list and retrieve actions
        if request.method in SAFE_METHODS:
            return True
        
        # Create permissions only for authenticated admin users
        if view.action == 'create':
            return request.user and request.user.is_authenticated and request.user.is_staff
        
        # Other write operations require authentication
        return request.user and request.user.is_authenticated