import api from "./axiosInstance";

// GET /listings  — all listings
export const allListings = () => api.get("/properties/all-properties");

// GET /property/:id  — single property detail
export const getListingById = (id) => api.get(`/properties/get-property/${id}`);

// GET /users/dashboard - all user bookings
export const getDashboardData = () => api.get("/users/dashboard");

// POST /users/wishlist/:id - add or remove a property, returns the saved ids
export const toggleWishlist = (id) => api.post(`/users/wishlist/${id}`);

// PATCH - change the photos: ids of the saved ones to keep, in order, plus new files
export const updateListingPhotos = (id, keep, files) => {
  const data = new FormData();
  data.append("keep", JSON.stringify(keep));
  files.forEach((file) => data.append("images", file));
  return api.patch(`/properties/update-property-images/${id}`, data);
};

// DELETE - remove one of your own listings
export const deleteListing = (id) => api.delete(`/properties/delete-property/${id}`);
