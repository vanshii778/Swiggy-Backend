import React, { useState, useEffect } from 'react';
import RestaurantService from '../utils/restaurantService';
import apiService from '../utils/apiService';

const RestaurantManager = () => {
  const [restaurants, setRestaurants] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [isAdmin, setIsAdmin] = useState(false);
  const [showForm, setShowForm] = useState(false);
  const [editingRestaurant, setEditingRestaurant] = useState(null);
  const [formData, setFormData] = useState({
    name: '',
    description: '',
    address: '',
    city: '',
    phone: '',
    email: '',
    image: '',
    cuisines: '',
    avgRating: 0,
    costForTwo: '',
    deliveryTime: 30,
    isActive: true
  });

  useEffect(() => {
    checkAdminStatus();
    fetchRestaurants();
  }, []);

  const checkAdminStatus = async () => {
    try {
      const adminStatus = await apiService.isAdmin();
      setIsAdmin(adminStatus);
    } catch (error) {
      console.error('Error checking admin status:', error);
      setIsAdmin(false);
    }
  };

  const fetchRestaurants = async () => {
    try {
      setLoading(true);
      setError(null);
      const restaurantData = await RestaurantService.getAllRestaurants();
      setRestaurants(restaurantData);
    } catch (error) {
      setError(error.message);
    } finally {
      setLoading(false);
    }
  };

  const handleInputChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      setLoading(true);
      setError(null);

      // Process cuisines string to array
      const processedData = {
        ...formData,
        cuisines: formData.cuisines.split(',').map(c => c.trim()).filter(c => c),
        avgRating: parseFloat(formData.avgRating) || 0,
        deliveryTime: parseInt(formData.deliveryTime) || 30
      };

      if (editingRestaurant) {
        // Update existing restaurant
        await RestaurantService.updateRestaurant(editingRestaurant.info.id, processedData);
      } else {
        // Create new restaurant
        await RestaurantService.createRestaurant(processedData);
      }

      // Reset form and refresh list
      resetForm();
      await fetchRestaurants();
    } catch (error) {
      setError(error.message);
    } finally {
      setLoading(false);
    }
  };

  const handleEdit = (restaurant) => {
    setEditingRestaurant(restaurant);
    setFormData({
      name: restaurant.info.name || '',
      description: restaurant.info.description || '',
      address: restaurant.info.locality || restaurant.info.areaName || '',
      city: restaurant.info.city || '',
      phone: restaurant.info.phone || '',
      email: restaurant.info.email || '',
      image: restaurant.info.cloudinaryImageId || '',
      cuisines: restaurant.info.cuisines ? restaurant.info.cuisines.join(', ') : '',
      avgRating: restaurant.info.avgRating || 0,
      costForTwo: restaurant.info.costForTwo || '',
      deliveryTime: restaurant.info.deliveryTime || 30,
      isActive: restaurant.info.isActive !== undefined ? restaurant.info.isActive : true
    });
    setShowForm(true);
  };

  const handleDelete = async (restaurantId) => {
    if (!window.confirm('Are you sure you want to delete this restaurant?')) {
      return;
    }

    try {
      setLoading(true);
      setError(null);
      await RestaurantService.deleteRestaurant(restaurantId);
      await fetchRestaurants();
    } catch (error) {
      setError(error.message);
    } finally {
      setLoading(false);
    }
  };

  const handleToggleStatus = async (restaurantId) => {
    try {
      setLoading(true);
      setError(null);
      await RestaurantService.toggleRestaurantStatus(restaurantId);
      await fetchRestaurants();
    } catch (error) {
      setError(error.message);
    } finally {
      setLoading(false);
    }
  };

  const resetForm = () => {
    setFormData({
      name: '',
      description: '',
      address: '',
      city: '',
      phone: '',
      email: '',
      image: '',
      cuisines: '',
      avgRating: 0,
      costForTwo: '',
      deliveryTime: 30,
      isActive: true
    });
    setEditingRestaurant(null);
    setShowForm(false);
  };

  if (!isAdmin) {
    return (
      <div className="text-center py-8">
        <h2 className="text-xl text-red-600">Access Denied</h2>
        <p className="text-gray-600 mt-2">You need admin privileges to access this page.</p>
      </div>
    );
  }

  return (
    <div className="max-w-6xl mx-auto p-6">
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-3xl font-bold">Restaurant Management</h1>
        <button
          onClick={() => setShowForm(true)}
          className="bg-blue-500 text-white px-4 py-2 rounded hover:bg-blue-600"
        >
          Add New Restaurant
        </button>
      </div>

      {error && (
        <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded mb-4">
          {error}
        </div>
      )}

      {/* Restaurant Form Modal */}
      {showForm && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg p-6 w-full max-w-2xl max-h-[90vh] overflow-y-auto">
            <h2 className="text-xl font-bold mb-4">
              {editingRestaurant ? 'Edit Restaurant' : 'Add New Restaurant'}
            </h2>
            
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium mb-1">Name *</label>
                  <input
                    type="text"
                    name="name"
                    value={formData.name}
                    onChange={handleInputChange}
                    required
                    className="w-full border rounded px-3 py-2"
                  />
                </div>
                
                <div>
                  <label className="block text-sm font-medium mb-1">City</label>
                  <input
                    type="text"
                    name="city"
                    value={formData.city}
                    onChange={handleInputChange}
                    className="w-full border rounded px-3 py-2"
                  />
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium mb-1">Description</label>
                <textarea
                  name="description"
                  value={formData.description}
                  onChange={handleInputChange}
                  rows="3"
                  className="w-full border rounded px-3 py-2"
                />
              </div>

              <div>
                <label className="block text-sm font-medium mb-1">Address</label>
                <input
                  type="text"
                  name="address"
                  value={formData.address}
                  onChange={handleInputChange}
                  className="w-full border rounded px-3 py-2"
                />
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium mb-1">Phone</label>
                  <input
                    type="tel"
                    name="phone"
                    value={formData.phone}
                    onChange={handleInputChange}
                    className="w-full border rounded px-3 py-2"
                  />
                </div>
                
                <div>
                  <label className="block text-sm font-medium mb-1">Email</label>
                  <input
                    type="email"
                    name="email"
                    value={formData.email}
                    onChange={handleInputChange}
                    className="w-full border rounded px-3 py-2"
                  />
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium mb-1">Cuisines (comma-separated)</label>
                <input
                  type="text"
                  name="cuisines"
                  value={formData.cuisines}
                  onChange={handleInputChange}
                  placeholder="Italian, Pizza, Fast Food"
                  className="w-full border rounded px-3 py-2"
                />
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div>
                  <label className="block text-sm font-medium mb-1">Average Rating</label>
                  <input
                    type="number"
                    name="avgRating"
                    value={formData.avgRating}
                    onChange={handleInputChange}
                    min="0"
                    max="5"
                    step="0.1"
                    className="w-full border rounded px-3 py-2"
                  />
                </div>
                
                <div>
                  <label className="block text-sm font-medium mb-1">Cost for Two</label>
                  <input
                    type="text"
                    name="costForTwo"
                    value={formData.costForTwo}
                    onChange={handleInputChange}
                    placeholder="₹500"
                    className="w-full border rounded px-3 py-2"
                  />
                </div>
                
                <div>
                  <label className="block text-sm font-medium mb-1">Delivery Time (mins)</label>
                  <input
                    type="number"
                    name="deliveryTime"
                    value={formData.deliveryTime}
                    onChange={handleInputChange}
                    min="10"
                    max="120"
                    className="w-full border rounded px-3 py-2"
                  />
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium mb-1">Image URL</label>
                <input
                  type="url"
                  name="image"
                  value={formData.image}
                  onChange={handleInputChange}
                  className="w-full border rounded px-3 py-2"
                />
              </div>

              <div className="flex items-center">
                <input
                  type="checkbox"
                  name="isActive"
                  checked={formData.isActive}
                  onChange={handleInputChange}
                  className="mr-2"
                />
                <label className="text-sm font-medium">Active</label>
              </div>

              <div className="flex justify-end space-x-4">
                <button
                  type="button"
                  onClick={resetForm}
                  className="px-4 py-2 text-gray-600 border rounded hover:bg-gray-50"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={loading}
                  className="px-4 py-2 bg-blue-500 text-white rounded hover:bg-blue-600 disabled:opacity-50"
                >
                  {loading ? 'Saving...' : 'Save'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Restaurant List */}
      {loading && restaurants.length === 0 ? (
        <div className="text-center py-8">Loading restaurants...</div>
      ) : (
        <div className="grid gap-4">
          {restaurants.map((restaurant) => (
            <div key={restaurant.info.id} className="border rounded-lg p-4 bg-white shadow">
              <div className="flex justify-between items-start">
                <div className="flex-1">
                  <h3 className="text-xl font-semibold">{restaurant.info.name}</h3>
                  <p className="text-gray-600 mt-1">{restaurant.info.description}</p>
                  <div className="flex flex-wrap gap-4 mt-2 text-sm text-gray-500">
                    <span>📍 {restaurant.info.locality || restaurant.info.areaName}</span>
                    {restaurant.info.avgRating && <span>⭐ {restaurant.info.avgRating}</span>}
                    {restaurant.info.costForTwo && <span>💰 {restaurant.info.costForTwo}</span>}
                    <span className={`px-2 py-1 rounded text-xs ${restaurant.info.isActive ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'}`}>
                      {restaurant.info.isActive ? 'Active' : 'Inactive'}
                    </span>
                  </div>
                  {restaurant.info.cuisines && (
                    <div className="mt-2">
                      <span className="text-sm text-gray-600">Cuisines: {restaurant.info.cuisines.join(', ')}</span>
                    </div>
                  )}
                </div>
                
                <div className="flex space-x-2 ml-4">
                  <button
                    onClick={() => handleEdit(restaurant)}
                    className="px-3 py-1 bg-yellow-500 text-white rounded text-sm hover:bg-yellow-600"
                  >
                    Edit
                  </button>
                  <button
                    onClick={() => handleToggleStatus(restaurant.info.id)}
                    className={`px-3 py-1 rounded text-sm ${restaurant.info.isActive ? 'bg-orange-500 hover:bg-orange-600' : 'bg-green-500 hover:bg-green-600'} text-white`}
                  >
                    {restaurant.info.isActive ? 'Deactivate' : 'Activate'}
                  </button>
                  <button
                    onClick={() => handleDelete(restaurant.info.id)}
                    className="px-3 py-1 bg-red-500 text-white rounded text-sm hover:bg-red-600"
                  >
                    Delete
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {restaurants.length === 0 && !loading && (
        <div className="text-center py-8">
          <p className="text-gray-600">No restaurants found.</p>
        </div>
      )}
    </div>
  );
};

export default RestaurantManager;