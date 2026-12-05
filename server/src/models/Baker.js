const mongoose = require('mongoose');

const BakerSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'Baker name is required'],
      trim: true
    },
    brandName: {
      type: String,
      default: 'Artisan Bakery Studio'
    },
    tagline: {
      type: String,
      default: 'Artisanal Home Baker'
    },
    bio: {
      type: String,
      default: 'Handcrafting fresh, bespoke celebration cakes with love.'
    },
    avatar: {
      type: String,
      default: 'https://images.unsplash.com/photo-1577219491135-ce391730fb2c?auto=format&fit=crop&w=400&q=80'
    },
    coverImage: {
      type: String,
      default: 'https://images.unsplash.com/photo-1535141192574-5d4897c13136?auto=format&fit=crop&w=1200&q=80'
    },
    phone: {
      type: String,
      required: true
    },
    email: {
      type: String,
      required: true
    },
    upiVpa: {
      type: String,
      default: 'bakernest@okicici'
    },
    rating: {
      type: Number,
      default: 4.9,
      min: 1,
      max: 5
    },
    reviewCount: {
      type: Number,
      default: 48
    },
    specialties: [{ type: String }],
    isPureEgglessKitchen: {
      type: Boolean,
      default: false
    },
    leadTimeHours: {
      type: Number,
      default: 24
    },
    dailyCapacity: {
      type: Number,
      default: 4
    },
    location: {
      type: {
        type: String,
        enum: ['Point'],
        default: 'Point'
      },
      coordinates: {
        type: [Number],
        required: true,
        index: '2dsphere'
      }
    },
    address: {
      area: { type: String, required: true },
      city: { type: String, default: 'Bangalore' },
      pincode: { type: String, required: true },
      landmark: { type: String, default: '' }
    },
    pricing: {
      basePerKg: { type: Number, default: 850 },
      egglessSurchargePerKg: { type: Number, default: 50 },
      veganSurchargePerKg: { type: Number, default: 80 },
      sugarFreeSurchargePerKg: { type: Number, default: 70 },
      deliveryBaseCharge: { type: Number, default: 50 },
      deliveryPerKm: { type: Number, default: 15 }
    },
    bookedSlots: [
      {
        date: { type: String, required: true },
        bookedCount: { type: Number, default: 0 }
      }
    ],
    isActive: {
      type: Boolean,
      default: true
    }
  },
  {
    timestamps: true
  }
);

BakerSchema.index({ location: '2dsphere' });

module.exports = mongoose.models.Baker || mongoose.model('Baker', BakerSchema);
