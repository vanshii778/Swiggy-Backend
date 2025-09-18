import RestaurantCard from "./restaurants/RestaurantCard";
import { useState, useEffect, useContext } from "react";
import Shimmer from "./Shimmer";
import { Link } from "react-router-dom";
import useOnlineStatus from "../hooks/useOnlineStatus";
import UserContext from "../store/UserContext";
import withRestaurantBadges from "./HOC/withRestaurantBadges";
import RestaurantService from "../services/restaurantService";

const Body = () => {
  const [listOfRestaurants, setListOfRestaurants] = useState([]);
  const [filteredRestaurant, setFilteredRestaurant] = useState([]);
  const [searchText, setSearchText] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const onlineStatus = useOnlineStatus();
  // Destructure what you need from the context
  const { loggedInUser, setUserName } = useContext(UserContext);

  const RestaurantCardWithBadges = withRestaurantBadges(RestaurantCard);
  
  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      setLoading(true);
      setError(null);
      
      // Use backend API to get active restaurants
      const restaurants = await RestaurantService.getActiveRestaurants();
      
      setListOfRestaurants(restaurants);
      setFilteredRestaurant(restaurants);
    } catch (error) {
      console.error("Failed to fetch restaurant data:", error);
      setError(error.message);
      // Set to empty arrays to prevent crashes
      setListOfRestaurants([]);
      setFilteredRestaurant([]);
    } finally {
      setLoading(false);
    }
  };

  // Search functionality using backend search
  const handleSearch = async () => {
    if (!searchText.trim()) {
      setFilteredRestaurant(listOfRestaurants);
      return;
    }

    try {
      setLoading(true);
      setError(null);
      
      // Use backend search API
      const searchResults = await RestaurantService.searchRestaurants(searchText);
      setFilteredRestaurant(searchResults);
    } catch (error) {
      console.error("Search failed:", error);
      setError(`Search failed: ${error.message}`);
      // Fallback to local filtering if search API fails
      const filteredData = listOfRestaurants.filter((res) =>
        res.info.name.toLowerCase().includes(searchText.toLowerCase())
      );
      setFilteredRestaurant(filteredData);
    } finally {
      setLoading(false);
    }
  };

  // Local filter for top rated restaurants
  const filterTopRated = () => {
    const filteredData = listOfRestaurants.filter(
      (res) => res.info.avgRating > 4
    );
    setFilteredRestaurant(filteredData);
  };

  // Clear all filters
  const clearFilters = () => {
    setSearchText("");
    setFilteredRestaurant(listOfRestaurants);
  };

  if (onlineStatus === false) {
    return (
      <h1 className="text-center text-red-600 text-xl mt-10">
        Looks like you're offline! Please check your internet connection.
      </h1>
    );
  }

  // Show error message if API call failed
  if (error && !loading) {
    return (
      <div className="text-center mt-10">
        <h2 className="text-red-600 text-xl mb-4">Error loading restaurants</h2>
        <p className="text-gray-600 mb-4">{error}</p>
        <button 
          onClick={fetchData}
          className="bg-blue-500 text-white px-4 py-2 rounded hover:bg-blue-600"
        >
          Try Again
        </button>
      </div>
    );
  }

  // Show shimmer UI while loading
  if (loading && listOfRestaurants.length === 0) {
    return <Shimmer />;
  }

  return (
    <div className="px-6 py-4">
      {/* Filters Section */}
      <div className="filter flex flex-wrap gap-4 justify-between items-center mb-6 bg-gray-50 p-4 rounded-lg shadow-sm">
        {/* Search Box */}
        <div className="flex flex-col sm:flex-row items-start sm:items-center gap-2">
          <input
            type="text"
            data-testid="searchInput"
            className="border border-gray-300 rounded px-3 py-1 outline-none focus:ring-2 focus:ring-blue-300"
            placeholder="Search restaurant..."
            value={searchText}
            onChange={(e) => setSearchText(e.target.value)}
            onKeyPress={(e) => e.key === 'Enter' && handleSearch()}
          />
          <button
            className="bg-blue-500 text-white px-4 py-1 rounded hover:bg-blue-600 transition-colors"
            onClick={handleSearch}
          >
            Search
          </button>
        </div>

        {/* Filter Buttons */}
        <div className="flex gap-2">
          <button
            className="bg-green-500 text-white px-4 py-1 rounded hover:bg-green-600 transition-colors"
            onClick={filterTopRated}
          >
            Top Rated Restaurants
          </button>
          <button
            className="bg-gray-500 text-white px-4 py-1 rounded hover:bg-gray-600 transition-colors"
            onClick={clearFilters}
          >
            Clear Filters
          </button>
        </div>

        {/* Stats */}
        <div className="text-sm text-gray-600">
          Showing {filteredRestaurant.length} of {listOfRestaurants.length} restaurants
        </div>
      </div>

      {/* Loading indicator for search */}
      {loading && listOfRestaurants.length > 0 && (
        <div className="text-center py-4">
          <div className="inline-block animate-spin rounded-full h-8 w-8 border-b-2 border-blue-500"></div>
          <p className="mt-2 text-gray-600">Searching...</p>
        </div>
      )}

      {/* No Results Message */}
      {!loading && filteredRestaurant.length === 0 && listOfRestaurants.length > 0 && (
        <div className="text-center py-8">
          <h3 className="text-lg text-gray-600 mb-2">No restaurants found</h3>
          <p className="text-gray-500">
            {searchText ? `No results for "${searchText}"` : "No restaurants match your filters"}
          </p>
          <button 
            onClick={clearFilters}
            className="mt-4 bg-blue-500 text-white px-4 py-2 rounded hover:bg-blue-600"
          >
            Show All Restaurants
          </button>
        </div>
      )}

      {/* Restaurant Cards */}
      <div className="res-container grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
        {filteredRestaurant.map((restaurant) => (
          <Link key={restaurant.info.id} to={"/restaurants/" + restaurant.info.id}>
            {/* If the restaurant has offers, show RestaurantCardWithBadges, otherwise show RestaurantCard */}
            {restaurant.info.offers ? (
              <RestaurantCardWithBadges resData={restaurant} />
            ) : (
              <RestaurantCard resData={restaurant} />
            )}
          </Link>
        ))}
      </div>
    </div>
  );
};

export default Body;
