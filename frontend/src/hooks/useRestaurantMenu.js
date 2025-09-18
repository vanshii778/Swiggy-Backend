import { useEffect, useState } from "react";
import RestaurantService from "../services/restaurantService";

const useRestaurantMenu = (resId) => {
    const [resInfo, setResInfo] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);

    useEffect(() => {
        if (resId) {
            fetchData();
        }
    }, [resId]);

    const fetchData = async () => {
        try {
            setLoading(true);
            setError(null);
            
            // Fetch restaurant details from backend
            const restaurant = await RestaurantService.getRestaurantById(resId);
            
            // Create simplified structure for the restaurant menu component
            const restaurantData = {
                cards: [
                    {}, {}, {}, {}, // Placeholder cards for compatibility
                    {
                        card: {
                            card: {
                                info: {
                                    id: restaurant.info.id,
                                    name: restaurant.info.name,
                                    cuisines: restaurant.info.cuisines,
                                    costForTwoMessage: restaurant.info.costForTwo ? 
                                        `₹${restaurant.info.costForTwo} for two` : 'N/A',
                                    avgRating: restaurant.info.avgRating,
                                    locality: restaurant.info.locality,
                                    areaName: restaurant.info.areaName,
                                    city: restaurant.info.city,
                                    description: restaurant.info.description,
                                    phone: restaurant.info.phone,
                                    email: restaurant.info.email,
                                }
                            }
                        },
                        groupedCard: {
                            cardGroupMap: {
                                REGULAR: {
                                    cards: [
                                        {}, {},
                                        {
                                            card: {
                                                card: {
                                                    itemCards: [] // Menu items placeholder
                                                }
                                            }
                                        }
                                    ]
                                }
                            }
                        }
                    }
                ]
            };
            
            setResInfo(restaurantData);
        } catch (error) {
            console.error(`Error fetching restaurant ${resId}:`, error);
            setError(error.message);
            setResInfo(null);
        } finally {
            setLoading(false);
        }
    };

    return { resInfo, loading, error };
};

export default useRestaurantMenu;