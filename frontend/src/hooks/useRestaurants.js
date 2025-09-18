import { useState, useEffect } from 'react';
import apiService from '../services/apiService';

const useRestaurants = (filters = {}) => {
    const [restaurants, setRestaurants] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const [pagination, setPagination] = useState({});

    useEffect(() => {
        fetchRestaurants();
    }, [JSON.stringify(filters)]);

    const fetchRestaurants = async () => {
        try {
            setLoading(true);
            setError(null);
            const response = await apiService.getActiveRestaurants(filters);
            setRestaurants(response.results || response);
            setPagination({
                count: response.count,
                next: response.next,
                previous: response.previous,
                currentPage: filters.page || 1,
            });
        } catch (err) {
            setError(err.message);
            console.error('Error fetching restaurants:', err);
        } finally {
            setLoading(false);
        }
    };

    const searchRestaurants = async (query, searchFilters = {}) => {
        try {
            setLoading(true);
            setError(null);
            const response = await apiService.searchRestaurants(query, searchFilters);
            setRestaurants(response.results || response);
            setPagination({
                count: response.count,
                next: response.next,
                previous: response.previous,
                currentPage: searchFilters.page || 1,
            });
        } catch (err) {
            setError(err.message);
            console.error('Error searching restaurants:', err);
        } finally {
            setLoading(false);
        }
    };

    const refreshRestaurants = () => {
        fetchRestaurants();
    };

    return {
        restaurants,
        loading,
        error,
        pagination,
        searchRestaurants,
        refreshRestaurants,
    };
};

export default useRestaurants;