import Shimmer from "../Shimmer";
import { useParams } from "react-router-dom";
import useRestaurantMenu from "../../hooks/useRestaurantMenu";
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
  if (!resInfo) return <Shimmer />;

  const { name, cuisines, costForTwoMessage, avgRating, locality, areaName } =
    resInfo?.cards[5]?.card?.card?.info || {};

  const { itemCards } =
    resInfo?.cards[5]?.groupedCard?.cardGroupMap?.REGULAR?.cards[2]?.card
      ?.card || {};

  console.log("Restaurant Info:", resInfo?.cards[5]?.card?.card?.info);
  console.log("Menu Items:", itemCards);

  const categories =
    resInfo?.cards[5]?.groupedCard?.cardGroupMap?.REGULAR?.cards.filter(
      (c) =>
        c.card?.["card"]?.["@type"] ===
        "type.googleapis.com/swiggy.presentation.food.v2.ItemCategory"
    );

  console.log("Categories:", categories);

  // Filter items based on filterType
  const filteredCategories = categories?.map(category => {
    if (filterType === "all") return category;
    
    const filteredItemCards = category.card.card.itemCards?.filter(item => {
      const itemInfo = item.card.info;
      switch (filterType) {
        case "veg":
          return itemInfo.itemAttribute?.vegClassifier === "VEG";
        case "nonveg":
          return itemInfo.itemAttribute?.vegClassifier === "NONVEG";
        case "bestseller":
          return itemInfo.ribbon?.text === "Bestseller";
        default:
          return true;
      }
    });
    
    return {
      ...category,
      card: {
        ...category.card,
        card: {
          ...category.card.card,
          itemCards: filteredItemCards || []
        }
      }
    };
  }).filter(category => category.card.card.itemCards?.length > 0);

  return (
    <div className="text-center p-4">
      <h1 className="font-bold mb-2 text-2xl">{name}</h1>
      <p className="font-bold text-lg mb-4">
        {cuisines?.join(", ")} - {costForTwoMessage}
      </p>
      <p className="text-sm text-gray-600 mb-2">
        ⭐ {avgRating} • {locality}, {areaName}
      </p>
      
      {/* Cart Summary */}
      {cartItems.length > 0 && (
        <div className="bg-green-100 border border-green-300 rounded-lg p-3 mb-4 max-w-md mx-auto">
          <p className="text-green-800 font-medium">
            🛒 {cartItems.length} items in cart
          </p>
        </div>
      )}

      {/* Filter Options */}
      <div className="flex justify-center mb-6 space-x-2">
        <button
          onClick={() => setFilterType("all")}
          className={`px-4 py-2 rounded-full text-sm font-medium transition-colors ${
            filterType === "all"
              ? "bg-orange-500 text-white"
              : "bg-gray-200 text-gray-700 hover:bg-gray-300"
          }`}
        >
          All
        </button>
        <button
          onClick={() => setFilterType("veg")}
          className={`px-4 py-2 rounded-full text-sm font-medium transition-colors ${
            filterType === "veg"
              ? "bg-green-500 text-white"
              : "bg-gray-200 text-gray-700 hover:bg-gray-300"
          }`}
        >
          🟢 Veg
        </button>
        <button
          onClick={() => setFilterType("nonveg")}
          className={`px-4 py-2 rounded-full text-sm font-medium transition-colors ${
            filterType === "nonveg"
              ? "bg-red-500 text-white"
              : "bg-gray-200 text-gray-700 hover:bg-gray-300"
          }`}
        >
          🔴 Non-Veg
        </button>
        <button
          onClick={() => setFilterType("bestseller")}
          className={`px-4 py-2 rounded-full text-sm font-medium transition-colors ${
            filterType === "bestseller"
              ? "bg-yellow-500 text-white"
              : "bg-gray-200 text-gray-700 hover:bg-gray-300"
          }`}
        >
          ⭐ Bestseller
        </button>
      </div>

      {/* Categories - Accordion */}
      {filteredCategories && filteredCategories.length > 0 ? (
        filteredCategories.map((category, index) => (
          <RestaurantCategory
            key={category?.card?.card.title}
            data={category?.card?.card}
            showItems={index === showIndex}
            setShowIndex={() => setShowIndex(index === showIndex ? null : index)}
            dummy={dummy}
          />
        ))
      ) : (
        <div className="text-center mt-8">
          <p className="text-gray-600 text-lg">No items found for the selected filter.</p>
          <button
            onClick={() => setFilterType("all")}
            className="mt-4 bg-orange-500 text-white px-4 py-2 rounded hover:bg-orange-600"
          >
            Show All Items
          </button>
        </div>
      )}
    </div>
  );
};

export default RestaurantMenu;