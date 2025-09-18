"""
Custom exceptions for the Swiggy backend application.
"""

from rest_framework import status
from rest_framework.response import Response
from rest_framework.views import exception_handler


class SwiggyBaseException(Exception):
    """Base exception class for Swiggy application."""
    default_message = "An error occurred"
    default_code = "SWIGGY_ERROR"
    status_code = status.HTTP_500_INTERNAL_SERVER_ERROR

    def __init__(self, message=None, code=None, status_code=None):
        self.message = message or self.default_message
        self.code = code or self.default_code
        self.status_code = status_code or self.status_code
        super().__init__(self.message)


class ValidationException(SwiggyBaseException):
    """Exception for validation errors."""
    default_message = "Validation failed"
    default_code = "VALIDATION_ERROR"
    status_code = status.HTTP_400_BAD_REQUEST


class AuthenticationException(SwiggyBaseException):
    """Exception for authentication errors."""
    default_message = "Authentication failed"
    default_code = "AUTHENTICATION_ERROR"
    status_code = status.HTTP_401_UNAUTHORIZED


class PermissionException(SwiggyBaseException):
    """Exception for permission errors."""
    default_message = "Permission denied"
    default_code = "PERMISSION_DENIED"
    status_code = status.HTTP_403_FORBIDDEN


class NotFoundException(SwiggyBaseException):
    """Exception for resource not found errors."""
    default_message = "Resource not found"
    default_code = "NOT_FOUND"
    status_code = status.HTTP_404_NOT_FOUND


class DuplicateResourceException(SwiggyBaseException):
    """Exception for duplicate resource errors."""
    default_message = "Resource already exists"
    default_code = "DUPLICATE_RESOURCE"
    status_code = status.HTTP_409_CONFLICT


class BusinessLogicException(SwiggyBaseException):
    """Exception for business logic violations."""
    default_message = "Business logic violation"
    default_code = "BUSINESS_LOGIC_ERROR"
    status_code = status.HTTP_422_UNPROCESSABLE_ENTITY


class ExternalServiceException(SwiggyBaseException):
    """Exception for external service errors."""
    default_message = "External service error"
    default_code = "EXTERNAL_SERVICE_ERROR"
    status_code = status.HTTP_503_SERVICE_UNAVAILABLE


class RateLimitException(SwiggyBaseException):
    """Exception for rate limiting."""
    default_message = "Rate limit exceeded"
    default_code = "RATE_LIMIT_EXCEEDED"
    status_code = status.HTTP_429_TOO_MANY_REQUESTS


def custom_exception_handler(exc, context):
    """
    Custom exception handler for DRF.
    """
    # Call REST framework's default exception handler first
    response = exception_handler(exc, context)

    # Handle our custom exceptions
    if isinstance(exc, SwiggyBaseException):
        custom_response_data = {
            'error': {
                'code': exc.code,
                'message': exc.message,
                'status_code': exc.status_code
            }
        }
        return Response(custom_response_data, status=exc.status_code)

    # If response is not None, we have a standard DRF error
    if response is not None:
        custom_response_data = {
            'error': {
                'code': 'API_ERROR',
                'message': 'An error occurred while processing your request',
                'details': response.data,
                'status_code': response.status_code
            }
        }
        response.data = custom_response_data

    return response


# Specific exception classes for common scenarios
class InvalidOTPException(ValidationException):
    """Exception for invalid OTP."""
    default_message = "Invalid or expired OTP"
    default_code = "INVALID_OTP"


class ExpiredOTPException(ValidationException):
    """Exception for expired OTP."""
    default_message = "OTP has expired"
    default_code = "EXPIRED_OTP"


class InvalidCredentialsException(AuthenticationException):
    """Exception for invalid login credentials."""
    default_message = "Invalid email or password"
    default_code = "INVALID_CREDENTIALS"


class AccountNotActivatedException(AuthenticationException):
    """Exception for inactive account."""
    default_message = "Account is not activated"
    default_code = "ACCOUNT_NOT_ACTIVATED"


class RestaurantNotActiveException(BusinessLogicException):
    """Exception for inactive restaurant."""
    default_message = "Restaurant is not active"
    default_code = "RESTAURANT_NOT_ACTIVE"


class MenuItemNotAvailableException(BusinessLogicException):
    """Exception for unavailable menu item."""
    default_message = "Menu item is not available"
    default_code = "MENU_ITEM_NOT_AVAILABLE"


class InsufficientStockException(BusinessLogicException):
    """Exception for insufficient stock."""
    default_message = "Insufficient stock for this item"
    default_code = "INSUFFICIENT_STOCK"


class OrderNotCancellableException(BusinessLogicException):
    """Exception for non-cancellable order."""
    default_message = "Order cannot be cancelled at this stage"
    default_code = "ORDER_NOT_CANCELLABLE"


class PaymentFailedException(ExternalServiceException):
    """Exception for payment failures."""
    default_message = "Payment processing failed"
    default_code = "PAYMENT_FAILED"


class LocationServiceException(ExternalServiceException):
    """Exception for location service errors."""
    default_message = "Location service unavailable"
    default_code = "LOCATION_SERVICE_ERROR"