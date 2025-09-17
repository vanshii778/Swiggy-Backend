from django.test import TestCase
from django.contrib.auth import get_user_model
from rest_framework.test import APITestCase
from rest_framework import status
from rest_framework_simplejwt.tokens import RefreshToken
from .models import Restaurant

User = get_user_model()


class RestaurantModelTest(TestCase):
    """
    Test cases for Restaurant model.
    """
    
    def setUp(self):
        self.restaurant_data = {
            'name': 'Test Restaurant',
            'address': '123 Test Street',
            'contact_info': '+1234567890',
            'description': 'A test restaurant',
            'tags': ['Italian', 'Pizza'],
            'timings': '9 AM - 11 PM',
            'delivery_estimate': 30,
            'image': 'https://example.com/image.jpg',
            'cost_for_two': '₹500 for two',
            'avg_rating': 4.5,
        }
    
    def test_restaurant_creation(self):
        """Test restaurant creation with valid data."""
        restaurant = Restaurant.objects.create(**self.restaurant_data)
        self.assertEqual(restaurant.name, 'Test Restaurant')
        self.assertTrue(restaurant.is_active)
        self.assertEqual(restaurant.tags_list, ['Italian', 'Pizza'])
    
    def test_restaurant_str_method(self):
        """Test restaurant string representation."""
        restaurant = Restaurant.objects.create(**self.restaurant_data)
        self.assertEqual(str(restaurant), 'Test Restaurant')


class RestaurantAPITest(APITestCase):
    """
    Test cases for Restaurant API endpoints.
    """
    
    def setUp(self):
        # Create test users
        self.admin_user = User.objects.create_user(
            email='admin@test.com',
            password='testpass123',
            is_staff=True
        )
        self.regular_user = User.objects.create_user(
            email='user@test.com',
            password='testpass123'
        )
        
        # Create test restaurant
        self.restaurant = Restaurant.objects.create(
            name='Test Restaurant',
            address='123 Test Street',
            contact_info='+1234567890',
            description='A test restaurant',
            tags=['Italian', 'Pizza'],
            timings='9 AM - 11 PM',
            delivery_estimate=30,
            image='https://example.com/image.jpg',
            cost_for_two='₹500 for two',
            avg_rating=4.5,
        )
    
    def get_token(self, user):
        """Get JWT token for user."""
        refresh = RefreshToken.for_user(user)
        return str(refresh.access_token)
    
    def test_list_restaurants_unauthenticated(self):
        """Test that unauthenticated users can list restaurants."""
        url = '/api/restaurants/'
        response = self.client.get(url)
        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.assertEqual(len(response.data['results']), 1)
    
    def test_retrieve_restaurant_unauthenticated(self):
        """Test that unauthenticated users can retrieve a restaurant."""
        url = f'/api/restaurants/{self.restaurant.id}/'
        response = self.client.get(url)
        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.assertEqual(response.data['name'], 'Test Restaurant')
    
    def test_create_restaurant_admin(self):
        """Test that admin users can create restaurants."""
        self.client.credentials(HTTP_AUTHORIZATION=f'Bearer {self.get_token(self.admin_user)}')
        url = '/api/restaurants/'
        data = {
            'name': 'New Restaurant',
            'address': '456 New Street',
            'tags': ['Chinese', 'Asian'],
            'delivery_estimate': 25,
        }
        response = self.client.post(url, data, format='json')
        self.assertEqual(response.status_code, status.HTTP_201_CREATED)
        self.assertEqual(Restaurant.objects.count(), 2)
    
    def test_create_restaurant_regular_user(self):
        """Test that regular users cannot create restaurants."""
        self.client.credentials(HTTP_AUTHORIZATION=f'Bearer {self.get_token(self.regular_user)}')
        url = '/api/restaurants/'
        data = {
            'name': 'New Restaurant',
            'address': '456 New Street',
        }
        response = self.client.post(url, data, format='json')
        self.assertEqual(response.status_code, status.HTTP_403_FORBIDDEN)
    
    def test_update_restaurant_admin(self):
        """Test that admin users can update restaurants."""
        self.client.credentials(HTTP_AUTHORIZATION=f'Bearer {self.get_token(self.admin_user)}')
        url = f'/api/restaurants/{self.restaurant.id}/'
        data = {'name': 'Updated Restaurant Name'}
        response = self.client.patch(url, data, format='json')
        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.restaurant.refresh_from_db()
        self.assertEqual(self.restaurant.name, 'Updated Restaurant Name')
    
    def test_delete_restaurant_admin(self):
        """Test that admin users can delete restaurants."""
        self.client.credentials(HTTP_AUTHORIZATION=f'Bearer {self.get_token(self.admin_user)}')
        url = f'/api/restaurants/{self.restaurant.id}/'
        response = self.client.delete(url)
        self.assertEqual(response.status_code, status.HTTP_204_NO_CONTENT)
        self.assertEqual(Restaurant.objects.count(), 0)
    
    def test_filter_restaurants_by_tags(self):
        """Test filtering restaurants by tags."""
        # Create another restaurant
        Restaurant.objects.create(
            name='Chinese Restaurant',
            tags=['Chinese', 'Asian'],
            delivery_estimate=20,
        )
        
        url = '/api/restaurants/?tags=Chinese'
        response = self.client.get(url)
        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.assertEqual(len(response.data['results']), 1)
        self.assertEqual(response.data['results'][0]['name'], 'Chinese Restaurant')
    
    def test_filter_restaurants_by_delivery_estimate(self):
        """Test filtering restaurants by delivery estimate."""
        url = f'/api/restaurants/?delivery_estimate_max=30'
        response = self.client.get(url)
        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.assertEqual(len(response.data['results']), 1)
    
    def test_search_restaurants(self):
        """Test searching restaurants."""
        url = '/api/restaurants/search/?q=Test'
        response = self.client.get(url)
        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.assertEqual(len(response.data['results']), 1)