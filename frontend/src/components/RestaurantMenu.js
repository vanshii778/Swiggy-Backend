import Shimmer from "./Shimmer";
import { useParams } from "react-router-dom";
import useRestaurantMenu from "../utils/useRestaurantMenu";
import RestaurantCategory from "./RestaurantCategory";
import { useState } from "react";
import { useSelector } from "react-redux";

const RestaurantMenu = () => {
  const { resId } = useParams();
  const dummy = "Dummy Data";
  const { resInfo, loading, error } = useRestaurantMenu(resId);
  const [showIndex, setShowIndex] = useState(0);
  const [filterType, setFilterType] = useState("all");
  const cartItems = useSelector((store) => store.cart.items);

  // Show loading state
  if (loading) return <Shimmer />;

  // Show error state
  if (error) {
    return (
      <div className="text-center mt-10">
        <h2 className="text-red-600 text-xl mb-4">Error loading restaurant details</h2>
        <p className="text-gray-600 mb-4">{error}</p>
        <button 
          onClick={() => window.location.reload()}
          className="bg-blue-500 text-white px-4 py-2 rounded hover:bg-blue-600"
        >
          Try Again
        </button>
      </div>
    );
  }

  // Show message if no restaurant data
  if (resInfo === null) {
    return (
      <div className="text-center mt-10">
        <h2 className="text-gray-600 text-xl">Restaurant not found</h2>
        <p className="text-gray-500 mt-2">The restaurant you're looking for doesn't exist.</p>
      </div>
    );
  }

  const restaurantInfo = resInfo?.cards[4]?.card?.card?.info || {};
  const { name, cuisines, costForTwoMessage, avgRating, locality, areaName, city, description, phone, email } = restaurantInfo;

  const { itemCards } =
    resInfo?.cards[4]?.groupedCard?.cardGroupMap?.REGULAR?.cards[2]?.card?.card || {};

  const categories =
    resInfo?.cards[4]?.groupedCard?.cardGroupMap?.REGULAR?.cards.filter(
      (c) =>
        c.card?.["card"]?.["@type"] ===
        "type.googleapis.com/swiggy.presentation.food.v2.ItemCategory"
    ) || [];
    
  const type =
    resInfo?.cards[4]?.groupedCard?.cardGroupMap?.REGULAR?.cards.filter(
      (c) =>
        c.card?.["card"]?.["@type"] ===
        "type.googleapis.com/swiggy.presentation.food.v2.Dish"
    ) || [];

  // Helper to merge cart quantities into menu items
  const mergeQuantities = (menuItems) => {
    if (!menuItems) return [];
    return menuItems.map((item) => {
      const cartItem = cartItems.find((ci) => ci.card.info.id === item.card.info.id);
      return cartItem ? { ...item, quantity: cartItem.quantity } : item;
    });
  };

  return (
    <div className="max-w-4xl mx-auto px-4 py-6">
      {/* Restaurant Header */}
      <div className="text-center mb-8 bg-white rounded-lg shadow-md p-6">
        <h1 className="font-bold text-3xl mb-2 text-gray-800">{name || "Restaurant Name"}</h1>
        
        <div className="flex flex-wrap justify-center gap-4 text-gray-600 mb-4">
          {cuisines && cuisines.length > 0 && (
            <p className="font-medium">
              <span className="text-gray-800">Cuisines:</span> {cuisines.join(", ")}
            </p>
          )}
          {costForTwoMessage && (
            <p className="font-medium">
              <span className="text-gray-800">Cost:</span> {costForTwoMessage}
            </p>
          )}
        </div>

        <div className="flex flex-wrap justify-center gap-4 text-sm text-gray-500">
          {avgRating && (
            <div className="flex items-center gap-1">
              <span className="text-yellow-500">⭐</span>
              <span>{avgRating}</span>
            </div>
          )}
          {(locality || areaName) && (
            <div>📍 {locality || areaName}{city && `, ${city}`}</div>
          )}
          {phone && (
            <div>📞 {phone}</div>
          )}
          {email && (
            <div>📧 {email}</div>
          )}
        </div>

        {description && (
          <div className="mt-4 p-4 bg-gray-50 rounded-lg">
            <p className="text-gray-700 italic">{description}</p>
          </div>
        )}
      </div>

      {/* Toggle button for veg nd non veg */}
      <div className=" flex justify-center mt-4">
        {/* Veg Toggle */}
        <div
          className="relative w-20 h-10 rounded-full border-2 cursor-pointer bg-white border-gray-300 transition-all duration-300"
          onClick={() => setFilterType(filterType === "veg" ? "all" : "veg")}
        >
          {/* Slider */}
          <div
            className={`absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 h-4 w-15 rounded-2xl flex items-center px-1 transition-transform duration-300 ${
              filterType === "veg"
                ? "justify-end bg-green-100 border-green-600"
                : "justify-start"
            }`}
          >
            <div className="w-5 h-5 flex items-center justify-center border-2 border-green-600 rounded transition-all duration-300 bg-white">
              <div className="w-2 h-2 bg-green-600 rounded-full"></div>
            </div>
          </div>
        </div>

        {/* Non-Veg Toggle */}
        <div
          className="relative w-20 h-10 rounded-full border-2 cursor-pointer bg-white border-gray-300 transition-all duration-300"
          onClick={() =>
            setFilterType(filterType === "non-veg" ? "all" : "non-veg")
          }
        >
          {/* Slider */}
          <div
            className={`absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 h-4 w-15 flex items-center rounded-2xl px-1 transition-transform duration-300 ${
              filterType === "non-veg"
                ? "justify-end bg-red-100 border-red-600"
                : "justify-start"
            }`}
          >
            <div className="w-5 h-5 flex items-center justify-center border-2 border-red-500 rounded transition-all duration-300 bg-white">
              {/* Red Triangle */}
              <div className="w-0 h-0 border-l-4 border-r-4 border-b-[6px] border-transparent border-b-red-500" />
            </div>
          </div>
        </div>
      </div>

      {/* categories accordians */}
      {categories.map((category, index) => (
        //controlled component
        <RestaurantCategory
          key={category?.card?.card.title}
          data={{ ...category?.card?.card, itemCards: mergeQuantities(category?.card?.card.itemCards) }}
          showItems={index === showIndex ? true : false}
          setShowIndex={() => setShowIndex(index)}
          dummy={dummy}
          filterType={filterType}
        />
      ))}
    </div>
  );
};

export default RestaurantMenu;
