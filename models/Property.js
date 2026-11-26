const mongoose = require('mongoose');

const propertySchema = new mongoose.Schema({
  hostId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  title: { type: String, required: true },
  description: { type: String, required: true },
  propertyType: { 
    type: String, 
    enum: ['Hotel', 'Guest House', 'Rent Room', 'Apartment'], 
    required: true 
  },
  city: { type: String, required: true, index: true },
  address: { type: String, required: true },
  location: {
    lat: { type: Number },
    lng: { type: Number }
  },
  pricePerNight: { type: Number, required: true },
  maxGuests: { type: Number, default: 2 },
  amenities: [{ type: String }],
  images: [{ type: String }],
  status: { 
    type: String, 
    enum: ['pending', 'approved', 'rejected'], 
    default: 'pending' 
  },
  rating: { type: Number, default: 0 }
}, { timestamps: true });

module.exports = mongoose.model('Property', propertySchema);