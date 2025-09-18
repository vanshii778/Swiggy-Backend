import apiService from './apiService';

/**
 * Restaurant Service - Handles all restaurant-related API operations
 * This service provides a clean interface for restaurant CRUD operations
 * and handles data transformation between frontend and backend formats
 */

class RestaurantService {
  
  /**
   * Transform backend restaurant data to frontend format
   * @param {Object} restaurant - Restaurant data from backend
   * @returns {Object} - Transformed restaurant data for frontend components
   */
  static transformRestaurantData(restaurant) {
    return {
      info: {
        id: restaurant.id,
        name: restaurant.name,
        cloudinaryImageId: restaurant.image?.split('/').pop() || 'default',
        cuisines: restaurant.tags_list || restaurant.tags || [],
        avgRating: restaurant.avg_rating || 0,
        costForTwo: restaurant.cost_for_two || 'N/A',
        deliveryTime: restaurant.delivery_estimate || 30,
        locality: restaurant.address || '',
        areaName: restaurant.address || '',
        city: restaurant.city || '',
        description: restaurant.description || '',
        isActive: restaurant.is_active !== undefined ? restaurant.is_active : true,
        offers: restaurant.offers || null,
        phone: restaurant.phone || '',
        email: restaurant.email || '',
        // Add any other fields your frontend components expect
      }
    };
  }

  /**
   * Transform frontend restaurant data to backend format
   * @param {Object} restaurantData - Restaurant data from frontend forms
   * @returns {Object} - Transformed restaurant data for backend API
   */
  static transformToBackendFormat(restaurantData) {
    return {
      name: restaurantData.name,
      description: restaurantData.description || '',
      address: restaurantData.address || restaurantData.locality || '',
      city: restaurantData.city || '',
      phone: restaurantData.phone || '',
      email: restaurantData.email || '',
      image: restaurantData.image || '',
      tags: restaurantData.cuisines || restaurantData.tags || [],
      avg_rating: restaurantData.avgRating || restaurantData.avg_rating || 0,
      cost_for_two: restaurantData.costForTwo || restaurantData.cost_for_two || '',
      delivery_estimate: restaurantData.deliveryTime || restaurantData.delivery_estimate || 30,
      is_active: restaurantData.isActive !== undefined ? restaurantData.isActive : true,
    };
  }

  /**
   * Get all restaurants with optional filters
   * @param {Object} params - Query parameters for filtering
   * @returns {Promise<Array>} - Array of transformed restaurant objects
   */
  static async getAllRestaurants(params = {}) {
    try {
      const response = await apiService.getRestaurants(params);
      const restaurants = response.results || response;
      
      if (!Array.isArray(restaurants)) {
        throw new Error('Invalid restaurant data format received');
      }

      return restaurants.map(this.transformRestaurantData);
    } catch (error) {
      console.error('Error fetching restaurants:', error);
      throw new Error(`Failed to fetch restaurants: ${error.message}`);
    }
  }

  /**
   * Get only active restaurants
   * @param {Object} params - Query parameters for filtering
   * @returns {Promise<Array>} - Array of active restaurant objects
   */
  static async getActiveRestaurants(params = {}) {
    try {
      const response = await apiService.getActiveRestaurants(params);
      const restaurants = response.results || response;
      
      if (!Array.isArray(restaurants)) {
        throw new Error('Invalid restaurant data format received');
      }

      return restaurants.map(this.transformRestaurantData);
    } catch (error) {
      console.error('Error fetching active restaurants:', error);
      throw new Error(`Failed to fetch active restaurants: ${error.message}`);
    }
  }

  /**
   * Get single restaurant by ID
   * @param {string|number} id - Restaurant ID
   * @returns {Promise<Object>} - Single restaurant object
   */
  static async getRestaurantById(id) {
    if (!id) {
      throw new Error('Restaurant ID is required');
    }

    try {
      const restaurant = await apiService.getRestaurant(id);
      return this.transformRestaurantData(restaurant);
    } catch (error) {
      console.error(`Error fetching restaurant ${id}:`, error);
      throw new Error(`Failed to fetch restaurant: ${error.message}`);
    }
  }

  /**
   * Search restaurants by query
   * @param {string} query - Search query
   * @param {Object} params - Additional search parameters
   * @returns {Promise<Array>} - Array of matching restaurant objects
   */
  static async searchRestaurants(query, params = {}) {
    if (!query || query.trim() === '') {
      throw new Error('Search query is required');
    }

    try {
      const response = await apiService.searchRestaurants(query.trim(), params);
      const restaurants = response.results || response;
      
      if (!Array.isArray(restaurants)) {
        throw new Error('Invalid search results format received');
      }

      return restaurants.map(this.transformRestaurantData);
    } catch (error) {
      console.error('Error searching restaurants:', error);
      throw new Error(`Failed to search restaurants: ${error.message}`);
    }
  }

  /**
   * Create a new restaurant (Admin only)
   * @param {Object} restaurantData - Restaurant data to create
   * @returns {Promise<Object>} - Created restaurant object
   */
  static async createRestaurant(restaurantData) {
    if (!restaurantData || typeof restaurantData !== 'object') {
      throw new Error('Valid restaurant data is required');
    }

    if (!restaurantData.name || restaurantData.name.trim() === '') {
      throw new Error('Restaurant name is required');
    }

    try {
      const backendData = this.transformToBackendFormat(restaurantData);
      const createdRestaurant = await apiService.createRestaurant(backendData);
      return this.transformRestaurantData(createdRestaurant);
    } catch (error) {
      console.error('Error creating restaurant:', error);
      throw new Error(`Failed to create restaurant: ${error.message}`);
    }
  }

  /**
   * Update existing restaurant (Admin only)
   * @param {string|number} id - Restaurant ID
   * @param {Object} restaurantData - Updated restaurant data
   * @returns {Promise<Object>} - Updated restaurant object
   */
  static async updateRestaurant(id, restaurantData) {
    if (!id) {
      throw new Error('Restaurant ID is required');
    }

    if (!restaurantData || typeof restaurantData !== 'object') {
      throw new Error('Valid restaurant data is required');
    }

    try {
      const backendData = this.transformToBackendFormat(restaurantData);
      const updatedRestaurant = await apiService.updateRestaurant(id, backendData);
      return this.transformRestaurantData(updatedRestaurant);
    } catch (error) {
      console.error(`Error updating restaurant ${id}:`, error);
      throw new Error(`Failed to update restaurant: ${error.message}`);
    }
  }

  /**
   * Partially update restaurant (Admin only)
   * @param {string|number} id - Restaurant ID
   * @param {Object} restaurantData - Partial restaurant data to update
   * @returns {Promise<Object>} - Updated restaurant object
   */
  static async patchRestaurant(id, restaurantData) {
    if (!id) {
      throw new Error('Restaurant ID is required');
    }

    if (!restaurantData || typeof restaurantData !== 'object') {
      throw new Error('Valid restaurant data is required');
    }

    try {
      const backendData = this.transformToBackendFormat(restaurantData);
      const updatedRestaurant = await apiService.patchRestaurant(id, backendData);
      return this.transformRestaurantData(updatedRestaurant);
    } catch (error) {
      console.error(`Error patching restaurant ${id}:`, error);
      throw new Error(`Failed to update restaurant: ${error.message}`);
    }
  }

  /**
   * Delete restaurant (Admin only)
   * @param {string|number} id - Restaurant ID
   * @returns {Promise<boolean>} - Success status
   */
  static async deleteRestaurant(id) {
    if (!id) {
      throw new Error('Restaurant ID is required');
    }

    try {
      await apiService.deleteRestaurant(id);
      return true;
    } catch (error) {
      console.error(`Error deleting restaurant ${id}:`, error);
      throw new Error(`Failed to delete restaurant: ${error.message}`);
    }
  }

  /**
   * Toggle restaurant active status (Admin only)
   * @param {string|number} id - Restaurant ID
   * @returns {Promise<Object>} - Updated restaurant object
   */
  static async toggleRestaurantStatus(id) {
    if (!id) {
      throw new Error('Restaurant ID is required');
    }

    try {
      const updatedRestaurant = await apiService.toggleRestaurantStatus(id);
      return this.transformRestaurantData(updatedRestaurant);
    } catch (error) {
      console.error(`Error toggling restaurant status ${id}:`, error);
      throw new Error(`Failed to toggle restaurant status: ${error.message}`);
    }
  }

  /**
   * Get restaurants with pagination support
   * @param {number} page - Page number (1-based)
   * @param {number} pageSize - Number of items per page
   * @param {Object} filters - Additional filters
   * @returns {Promise<Object>} - Paginated restaurant data
   */
  static async getRestaurantsPaginated(page = 1, pageSize = 10, filters = {}) {
    try {
      const params = {
        page,
        page_size: pageSize,
        ...filters
      };

      const response = await apiService.getRestaurants(params);
      
      return {
        results: (response.results || []).map(this.transformRestaurantData),
        count: response.count || 0,
        next: response.next || null,
        previous: response.previous || null,
        totalPages: Math.ceil((response.count || 0) / pageSize),
        currentPage: page,
        pageSize: pageSize
      };
    } catch (error) {
      console.error('Error fetching paginated restaurants:', error);
      throw new Error(`Failed to fetch restaurants: ${error.message}`);
    }
  }
}

export default RestaurantService;