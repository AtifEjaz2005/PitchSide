import mongoose from 'mongoose';

const venueSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'Venue name is required'],
      trim: true,
      minlength: [2, 'Venue name must be at least 2 characters'],
      maxlength: [80, 'Venue name cannot exceed 80 characters'],
    },
    address: { type: String, trim: true, maxlength: 160, default: '' },
    city: { type: String, required: [true, 'City is required'], trim: true, maxlength: 60 },
    surface: {
      type: String,
      enum: ['grass', 'turf', 'futsal'],
      default: 'turf',
    },
    capacity: { type: Number, min: 0, default: 200 },
    isActive: { type: Boolean, default: true },
    createdBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  },
  { timestamps: true }
);

venueSchema.index({ name: 1, city: 1 }, { unique: true });
venueSchema.index({ city: 1, isActive: 1 });

const Venue = mongoose.model('Venue', venueSchema);
export default Venue;
