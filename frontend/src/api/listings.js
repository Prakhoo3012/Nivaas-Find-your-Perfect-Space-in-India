import api from "./axiosInstance";

// GET /listings  — all listings
export const allListings = () => api.get("/properties/all-properties");

// GET /property/:id  — single property detail
export const getListingById = (id) => api.get(`/properties/get-property/${id}`);

// GET /users/dashboard - all user bookings
export const getDashboardData = () => api.get("/users/dashboard");

// POST /users/wishlist/:id - add or remove a property, returns the saved ids
export const toggleWishlist = (id) => api.post(`/users/wishlist/${id}`);
