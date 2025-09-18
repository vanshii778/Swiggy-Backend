"""
Common utility functions for the Swiggy backend application.
"""

import re
from typing import Optional, Dict, Any
from django.core.exceptions import ValidationError
from django.core.validators import validate_email


def validate_phone_number(phone: str) -> bool:
    """
    Validate phone number format.
    Accepts formats: +91XXXXXXXXXX, 91XXXXXXXXXX, XXXXXXXXXX
    """
    phone_pattern = r'^(\+91|91)?[6-9]\d{9}$'
    return bool(re.match(phone_pattern, phone))


def format_phone_number(phone: str) -> str:
    """
    Format phone number to standard +91XXXXXXXXXX format.
    """
    # Remove any spaces, hyphens, or other characters
    cleaned_phone = re.sub(r'[^\d+]', '', phone)
    
    if cleaned_phone.startswith('+91'):
        return cleaned_phone
    elif cleaned_phone.startswith('91') and len(cleaned_phone) == 12:
        return '+' + cleaned_phone
    elif len(cleaned_phone) == 10:
        return '+91' + cleaned_phone
    else:
        raise ValidationError("Invalid phone number format")


def validate_email_format(email: str) -> bool:
    """
    Validate email format using Django's built-in validator.
    """
    try:
        validate_email(email)
        return True
    except ValidationError:
        return False


def generate_otp() -> str:
    """
    Generate a 6-digit OTP.
    """
    import random
    return str(random.randint(100000, 999999))


def sanitize_string(text: str, max_length: int = 255) -> str:
    """
    Sanitize string input by removing potentially harmful characters.
    """
    if not text:
        return ""
    
    # Remove HTML tags and script content
    text = re.sub(r'<[^>]*>', '', text)
    text = re.sub(r'javascript:', '', text, flags=re.IGNORECASE)
    
    # Trim and limit length
    text = text.strip()[:max_length]
    
    return text


def format_price(price: float) -> str:
    """
    Format price to Indian currency format.
    """
    return f"₹{price:.2f}"


def calculate_distance(lat1: float, lon1: float, lat2: float, lon2: float) -> float:
    """
    Calculate distance between two coordinates using Haversine formula.
    Returns distance in kilometers.
    """
    import math
    
    # Convert latitude and longitude from degrees to radians
    lat1, lon1, lat2, lon2 = map(math.radians, [lat1, lon1, lat2, lon2])
    
    # Haversine formula
    dlat = lat2 - lat1
    dlon = lon2 - lon1
    a = math.sin(dlat/2)**2 + math.cos(lat1) * math.cos(lat2) * math.sin(dlon/2)**2
    c = 2 * math.asin(math.sqrt(a))
    
    # Radius of earth in kilometers
    r = 6371
    
    return c * r


def paginate_data(queryset, page: int = 1, per_page: int = 20) -> Dict[str, Any]:
    """
    Helper function for pagination.
    """
    from django.core.paginator import Paginator, EmptyPage, PageNotAnInteger
    
    paginator = Paginator(queryset, per_page)
    
    try:
        page_obj = paginator.page(page)
    except PageNotAnInteger:
        page_obj = paginator.page(1)
    except EmptyPage:
        page_obj = paginator.page(paginator.num_pages)
    
    return {
        'data': list(page_obj),
        'pagination': {
            'current_page': page_obj.number,
            'total_pages': paginator.num_pages,
            'total_items': paginator.count,
            'per_page': per_page,
            'has_next': page_obj.has_next(),
            'has_previous': page_obj.has_previous(),
        }
    }


def normalize_search_query(query: str) -> str:
    """
    Normalize search query for better matching.
    """
    if not query:
        return ""
    
    # Convert to lowercase and remove extra spaces
    query = query.lower().strip()
    query = re.sub(r'\s+', ' ', query)
    
    return query