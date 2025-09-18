"""
Logging configuration for the Swiggy backend application.
"""

import os
import logging
from logging.handlers import RotatingFileHandler
from django.conf import settings


def setup_logging():
    """
    Setup logging configuration for the application.
    """
    # Create logs directory if it doesn't exist
    log_dir = os.path.join(settings.BASE_DIR, 'logs')
    os.makedirs(log_dir, exist_ok=True)
    
    # Configure root logger
    logging.basicConfig(
        level=logging.INFO,
        format='%(asctime)s - %(name)s - %(levelname)s - %(message)s',
        handlers=[
            # Console handler
            logging.StreamHandler(),
            # File handler with rotation
            RotatingFileHandler(
                filename=os.path.join(log_dir, 'swiggy.log'),
                maxBytes=10*1024*1024,  # 10MB
                backupCount=5
            )
        ]
    )


def get_logger(name):
    """
    Get a logger with the specified name.
    """
    return logging.getLogger(name)


class RequestLoggingMiddleware:
    """
    Middleware to log incoming requests and responses.
    """
    
    def __init__(self, get_response):
        self.get_response = get_response
        self.logger = get_logger('swiggy.requests')
    
    def __call__(self, request):
        # Log request
        self.logger.info(f"Request: {request.method} {request.path}")
        
        response = self.get_response(request)
        
        # Log response
        self.logger.info(f"Response: {response.status_code} for {request.method} {request.path}")
        
        return response


class DatabaseQueryLoggingMiddleware:
    """
    Middleware to log database queries in debug mode.
    """
    
    def __init__(self, get_response):
        self.get_response = get_response
        self.logger = get_logger('swiggy.database')
    
    def __call__(self, request):
        if settings.DEBUG:
            from django.db import connection
            initial_queries = len(connection.queries)
        
        response = self.get_response(request)
        
        if settings.DEBUG:
            final_queries = len(connection.queries)
            query_count = final_queries - initial_queries
            
            if query_count > 10:  # Log if more than 10 queries
                self.logger.warning(
                    f"High query count: {query_count} queries for {request.method} {request.path}"
                )
        
        return response


class ErrorLoggingMiddleware:
    """
    Middleware to log errors and exceptions.
    """
    
    def __init__(self, get_response):
        self.get_response = get_response
        self.logger = get_logger('swiggy.errors')
    
    def __call__(self, request):
        try:
            response = self.get_response(request)
            return response
        except Exception as e:
            self.logger.error(
                f"Error processing request {request.method} {request.path}: {str(e)}",
                exc_info=True
            )
            raise
    
    def process_exception(self, request, exception):
        """
        Log exceptions that occur during view processing.
        """
        self.logger.error(
            f"Exception in view for {request.method} {request.path}: {str(exception)}",
            exc_info=True
        )
        return None


# Logger instances for different parts of the application
auth_logger = get_logger('swiggy.auth')
restaurant_logger = get_logger('swiggy.restaurants')
order_logger = get_logger('swiggy.orders')
payment_logger = get_logger('swiggy.payments')
notification_logger = get_logger('swiggy.notifications')


def log_user_action(user, action, details=None):
    """
    Log user actions for audit purposes.
    """
    logger = get_logger('swiggy.user_actions')
    message = f"User {user.email} performed action: {action}"
    if details:
        message += f" - Details: {details}"
    logger.info(message)


def log_security_event(event_type, details, user=None):
    """
    Log security-related events.
    """
    logger = get_logger('swiggy.security')
    message = f"Security event: {event_type}"
    if user:
        message += f" - User: {user.email}"
    if details:
        message += f" - Details: {details}"
    logger.warning(message)


def log_performance_metric(metric_name, value, request_path=None):
    """
    Log performance metrics.
    """
    logger = get_logger('swiggy.performance')
    message = f"Performance metric: {metric_name} = {value}"
    if request_path:
        message += f" for {request_path}"
    logger.info(message)


# Custom formatter for structured logging
class StructuredFormatter(logging.Formatter):
    """
    Custom formatter for structured logging.
    """
    
    def format(self, record):
        # Add custom fields to the log record
        if hasattr(record, 'user_id'):
            record.msg = f"[User: {record.user_id}] {record.msg}"
        
        if hasattr(record, 'request_id'):
            record.msg = f"[Request: {record.request_id}] {record.msg}"
        
        return super().format(record)


# Configure different log levels for different environments
def configure_log_levels():
    """
    Configure log levels based on environment.
    """
    if settings.DEBUG:
        # Development environment - more verbose logging
        logging.getLogger('swiggy').setLevel(logging.DEBUG)
        logging.getLogger('django.db.backends').setLevel(logging.DEBUG)
    else:
        # Production environment - less verbose logging
        logging.getLogger('swiggy').setLevel(logging.INFO)
        logging.getLogger('django.db.backends').setLevel(logging.WARNING)
    
    # Always log errors and above
    logging.getLogger('swiggy.errors').setLevel(logging.ERROR)
    logging.getLogger('swiggy.security').setLevel(logging.WARNING)