from django.core.management.base import BaseCommand
from django.db import connection
from restaurants.models import Restaurant


class Command(BaseCommand):
    help = 'Create sample restaurants for testing'

    def handle(self, *args, **options):
        """Create sample restaurants"""
        
        # Check if the table exists
        try:
            with connection.cursor() as cursor:
                cursor.execute("SELECT 1 FROM restaurants_restaurant LIMIT 1;")
        except Exception as e:
            self.stdout.write(
                self.style.ERROR(
                    f'Error: restaurants_restaurant table does not exist. Please run migrations first:\n'
                    f'python manage.py migrate\n'
                    f'Database error: {e}'
                )
            )
            return
        
        sample_restaurants = [
            {
                'name': 'Chinese Wok',
                'address': 'Ellis Bridge, CG Road, Ahmedabad',
                'contact_info': '+91 79 2657 8901',
                'description': 'Authentic Chinese cuisine with a modern twist. Fresh ingredients and traditional cooking methods.',
                'tags': ['Chinese', 'Asian', 'Tibetan', 'Desserts'],
                'timings': '11:00 AM - 11:00 PM',
                'delivery_estimate': 30,
                'image': 'https://media-assets.swiggy.com/swiggy/image/upload/fl_lossy,f_auto,q_auto,w_660/e0839ff574213e6f35b3899ebf1fc597',
                'cost_for_two': '₹250 for two',
                'avg_rating': 4.3,
                'total_ratings': 3000,
                'is_active': True,
            },
            {
                'name': 'Pizza Hut',
                'address': 'Ashram Road, Navrangpura, Ahmedabad',
                'contact_info': '+91 79 2658 9012',
                'description': 'World famous pizza chain serving delicious pizzas with fresh toppings and crispy crusts.',
                'tags': ['Pizza', 'Italian', 'Fast Food'],
                'timings': '11:00 AM - 12:00 AM',
                'delivery_estimate': 25,
                'image': 'https://media-assets.swiggy.com/swiggy/image/upload/fl_lossy,f_auto,q_auto,w_660/RX_THUMBNAIL/IMAGES/VENDOR/2025/6/9/468d7ec1-400c-45e1-8fe2-67237a3174cf_47589.JPG',
                'cost_for_two': '₹350 for two',
                'avg_rating': 4.2,
                'total_ratings': 7800,
                'is_active': True,
            },
            {
                'name': 'Subway',
                'address': 'CG Road, Navrangpura, Ahmedabad',
                'contact_info': '+91 79 2659 0123',
                'description': 'Fresh and healthy sandwiches made to order with your choice of ingredients.',
                'tags': ['Healthy Food', 'Sandwiches', 'American', 'Fast Food'],
                'timings': '8:00 AM - 11:00 PM',
                'delivery_estimate': 20,
                'image': 'https://media-assets.swiggy.com/swiggy/image/upload/fl_lossy,f_auto,q_auto,w_660/63178e3e64d503a479f2a2048a474552',
                'cost_for_two': '₹300 for two',
                'avg_rating': 4.1,
                'total_ratings': 5200,
                'is_active': True,
            },
            {
                'name': 'Dominos Pizza',
                'address': 'Satellite Road, Ahmedabad',
                'contact_info': '+91 79 2660 1234',
                'description': 'Hot and fresh pizzas delivered in 30 minutes or free! Wide variety of crusts and toppings.',
                'tags': ['Pizza', 'Italian', 'Fast Food'],
                'timings': '11:00 AM - 1:00 AM',
                'delivery_estimate': 30,
                'image': 'https://media-assets.swiggy.com/swiggy/image/upload/fl_lossy,f_auto,q_auto,w_660/d0450ce1a6ba19ea60cd724471ed54a8',
                'cost_for_two': '₹400 for two',
                'avg_rating': 4.0,
                'total_ratings': 9500,
                'is_active': True,
            },
            {
                'name': 'McDonald\'s',
                'address': 'Phoenix Mills, SG Road, Ahmedabad',
                'contact_info': '+91 79 2661 2345',
                'description': 'World\'s favorite fast food chain serving burgers, fries, and shakes.',
                'tags': ['Burgers', 'American', 'Fast Food'],
                'timings': '7:00 AM - 2:00 AM',
                'delivery_estimate': 35,
                'image': 'https://media-assets.swiggy.com/swiggy/image/upload/fl_lossy,f_auto,q_auto,w_660/bb7ae131544c7d37e10fc5faf76f09d6',
                'cost_for_two': '₹400 for two',
                'avg_rating': 4.2,
                'total_ratings': 12000,
                'is_active': True,
            },
            {
                'name': 'KFC',
                'address': 'Vastrapur, Ahmedabad',
                'contact_info': '+91 79 2662 3456',
                'description': 'Finger lickin\' good! Original recipe chicken with 11 herbs and spices.',
                'tags': ['Chicken', 'American', 'Fast Food'],
                'timings': '11:00 AM - 1:00 AM',
                'delivery_estimate': 28,
                'image': 'https://media-assets.swiggy.com/swiggy/image/upload/fl_lossy,f_auto,q_auto,w_660/f01666ac73626461d7455d9c24005cd4',
                'cost_for_two': '₹450 for two',
                'avg_rating': 4.1,
                'total_ratings': 8500,
                'is_active': True,
            },
            {
                'name': 'Taco Bell',
                'address': 'Prahlad Nagar, Ahmedabad',
                'contact_info': '+91 79 2663 4567',
                'description': 'Mexican-inspired fast food with bold flavors and innovative menu items.',
                'tags': ['Mexican', 'Fast Food', 'Spicy'],
                'timings': '11:00 AM - 12:00 AM',
                'delivery_estimate': 32,
                'image': 'https://media-assets.swiggy.com/swiggy/image/upload/fl_lossy,f_auto,q_auto,w_660/d3b3db5b2c42bf6dc90b14f13dbba4fa',
                'cost_for_two': '₹300 for two',
                'avg_rating': 3.9,
                'total_ratings': 2800,
                'is_active': True,
            },
            {
                'name': 'Burger King',
                'address': 'Alpha One Mall, Vastrapur, Ahmedabad',
                'contact_info': '+91 79 2664 5678',
                'description': 'Flame-grilled burgers that taste better. Have it your way!',
                'tags': ['Burgers', 'American', 'Fast Food'],
                'timings': '11:00 AM - 1:00 AM',
                'delivery_estimate': 33,
                'image': 'https://media-assets.swiggy.com/swiggy/image/upload/fl_lossy,f_auto,q_auto,w_660/e33e1d3ba7d6b2bb0d45e1001b731fcf',
                'cost_for_two': '₹350 for two',
                'avg_rating': 4.0,
                'total_ratings': 4200,
                'is_active': True,
            },
            {
                'name': 'Starbucks Coffee',
                'address': 'Ambience Mall, Ahmedabad',
                'contact_info': '+91 79 2665 6789',
                'description': 'Premium coffee experience with handcrafted beverages and light bites.',
                'tags': ['Coffee', 'Beverages', 'Cafe', 'American'],
                'timings': '7:00 AM - 11:00 PM',
                'delivery_estimate': 25,
                'image': 'https://media-assets.swiggy.com/swiggy/image/upload/fl_lossy,f_auto,q_auto,w_660/462f25dc088dd4b64a7a7c14096a9b82',
                'cost_for_two': '₹500 for two',
                'avg_rating': 4.4,
                'total_ratings': 3600,
                'is_active': True,
            },
            {
                'name': 'Haldiram\'s',
                'address': 'CG Road, Ahmedabad',
                'contact_info': '+91 79 2666 7890',
                'description': 'Traditional Indian sweets and snacks with authentic flavors and quality ingredients.',
                'tags': ['Indian', 'Sweets', 'Snacks', 'Vegetarian'],
                'timings': '8:00 AM - 10:00 PM',
                'delivery_estimate': 22,
                'image': 'https://media-assets.swiggy.com/swiggy/image/upload/fl_lossy,f_auto,q_auto,w_660/a4dd31e5db12a3b50b37e3d1be2fe3f2',
                'cost_for_two': '₹200 for two',
                'avg_rating': 4.3,
                'total_ratings': 6700,
                'is_active': True,
            },
        ]

        created_count = 0
        for restaurant_data in sample_restaurants:
            restaurant, created = Restaurant.objects.get_or_create(
                name=restaurant_data['name'],
                defaults=restaurant_data
            )
            if created:
                created_count += 1
                self.stdout.write(
                    self.style.SUCCESS(f'Created restaurant: {restaurant.name}')
                )
            else:
                self.stdout.write(
                    self.style.WARNING(f'Restaurant already exists: {restaurant.name}')
                )

        self.stdout.write(
            self.style.SUCCESS(f'Successfully created {created_count} restaurants')
        )