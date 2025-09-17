// ========== BACKEND API CONFIGURATION ==========
// Local Django Backend URLs
export const BASE_API_URL = "http://localhost:8000/api";

// Authentication API Configuration
export const AUTH_API = `${BASE_API_URL}/auth`;
export const TOKEN_KEY = "token";
export const REFRESH_TOKEN_KEY = "refreshToken";

// Restaurant API Configuration
export const RESTAURANT_API = `${BASE_API_URL}/restaurants`;

// ========== UI ASSETS ==========
// Logo for the application
export const LOGO_URL = "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcQ-yPxmHYHF8tgtmWhpC59Jk2PLpzbxaL-9bA&s";

// Default CDN for restaurant images (fallback if backend doesn't provide full URLs)
export const CDN_URL = "https://media-assets.swiggy.com/swiggy/image/upload/fl_lossy,f_auto,q_auto,w_660/";

// ========== NEW BACKEND ENDPOINTS ==========
export const MENU_API = `${RESTAURANT_API}`; // Menu data now comes from restaurant details
export const RESTAURANT_LIST_API = `${RESTAURANT_API}/active/`; // Active restaurants from our backend