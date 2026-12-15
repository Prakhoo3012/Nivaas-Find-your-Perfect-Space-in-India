// Turns the flat listing form into the shape the API expects
export const toListingPayload = (form) => ({
  title: form.title,
  description: form.description,
  propertyType: form.propertyType,
  furnishingStatus: form.furnishingStatus,
  gender: form.gender,
  pricing: {
    basePrice: Number(form.basePrice),
    priceType: form.priceType,
    securityDeposit: Number(form.securityDeposit) || 0,
    maintenanceCharges: Number(form.maintenanceCharges) || 0,
  },
  roomInfo: {
    totalRooms: Number(form.totalRooms) || 1,
    availableRooms: Number(form.totalRooms) || 1,
    bathrooms: Number(form.bathrooms) || 1,
    balcony: form.balcony,
    floorNumber: Number(form.floorNumber) || 0,
    totalFloors: Number(form.totalFloors) || 1,
    areaSqFt: Number(form.areaSqFt) || undefined,
  },
  location: {
    address: form.address,
    city: form.city,
    state: form.state,
    country: "India",
    pincode: form.pincode,
    landmark: form.landmark,
  },
  amenities: form.amenities,
  rules: form.rules,
  availability: {
    isAvailable: form.status === "active",
    availableFrom: form.availableFrom
      ? new Date(form.availableFrom)
      : new Date(),
    minimumStay: Number(form.minimumStay) || 1,
    maximumStay: form.maximumStay ? Number(form.maximumStay) : undefined,
  },
  status: form.status,
  nearbyPlaces: form.nearbyPlaces
    .filter((p) => p.name.trim()) // skip rows left empty
    .map((p) => ({
      name: p.name.trim(),
      type: p.type,
      distanceInKm: Number(p.distanceInKm) || 0,
    })),
});
