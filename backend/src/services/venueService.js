import Venue from '../models/Venue.js';

const createError = (message, statusCode) => {
  const err = new Error(message);
  err.statusCode = statusCode;
  return err;
};

export const createVenueRecord = async (userId, payload) => {
  const existing = await Venue.findOne({
    name: { $regex: `^${payload.name.trim()}$`, $options: 'i' },
    city: { $regex: `^${payload.city.trim()}$`, $options: 'i' },
  });
  if (existing) {
    throw createError('A venue with this name already exists in that city.', 409);
  }

  return Venue.create({
    name: payload.name.trim(),
    address: payload.address || '',
    city: payload.city.trim(),
    surface: payload.surface || 'turf',
    capacity: payload.capacity ?? 200,
    createdBy: userId,
  });
};

export const listVenues = async ({ activeOnly = false, city = '' }) => {
  const filter = {};
  if (activeOnly === 'true' || activeOnly === true) filter.isActive = true;
  if (city) filter.city = { $regex: city, $options: 'i' };

  return Venue.find(filter).sort({ city: 1, name: 1 });
};

export const updateVenueRecord = async (venueId, payload) => {
  const venue = await Venue.findById(venueId);
  if (!venue) throw createError('Venue not found.', 404);

  const fields = ['name', 'address', 'city', 'surface', 'capacity', 'isActive'];
  for (const field of fields) {
    if (payload[field] !== undefined) venue[field] = payload[field];
  }
  await venue.save();
  return venue;
};
