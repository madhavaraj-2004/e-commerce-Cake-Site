const mongoose = require('mongoose');

const OrderSchema = new mongoose.Schema(
  {
    orderId: {
      type: String,
      required: true,
      unique: true,
      index: true
    },
    userId: {
      type: String,
      default: null,
      index: true
    },
    customer: {
      name: { type: String, required: [true, 'Customer name is required'] },
      phone: { type: String, required: [true, 'Phone number is required'] },
      email: { type: String, required: true },
      address: {
        street: { type: String, required: true },
        area: { type: String, required: true },
        city: { type: String, default: 'Bangalore' },
        pincode: { type: String, required: true }
      }
    },
    baker: {
      id: { type: String, required: false },
      name: { type: String, required: true },
      area: { type: String, required: true },
      phone: { type: String }
    },
    cakeDetails: {
      title: { type: String, default: 'Custom Artisan Cake' },
      category: {
        type: String,
        enum: ['Bento Cakes', 'Theme Cakes', 'Eggless Delights', 'Cupcakes', 'Custom Tiered'],
        default: 'Theme Cakes'
      },
      flavor: { type: String, required: true },
      flavorTier: { type: String, default: 'Classic' },
      weightKg: { type: Number, required: true, min: 0.3 },
      guestCount: { type: Number, default: 10 },
      isEggless: { type: Boolean, default: false },
      isVegan: { type: Boolean, default: false },
      isSugarFree: { type: Boolean, default: false },
      tierCount: { type: Number, default: 1 },
      themeOrDesign: { type: String, default: 'Artisan Buttercream Swirls' },
      boardMessage: { type: String, default: '' },
      referenceImageUrl: { type: String, default: '' }
    },
    pricingBreakdown: {
      basePrice: { type: Number, required: true },
      flavorSurcharge: { type: Number, default: 0 },
      dietarySurcharge: { type: Number, default: 0 },
      customDesignCharge: { type: Number, default: 0 },
      deliveryCharge: { type: Number, default: 0 },
      totalAmount: { type: Number, required: true }
    },
    deliveryDate: {
      type: String,
      required: true,
      index: true
    },
    deliverySlot: {
      type: String,
      enum: ['Morning (9:00 AM - 1:00 PM)', 'Evening (4:00 PM - 8:00 PM)', 'Exact Midnight Delivery'],
      default: 'Evening (4:00 PM - 8:00 PM)'
    },
    payment: {
      method: {
        type: String,
        enum: ['UPI', 'COD'],
        required: true
      },
      status: {
        type: String,
        enum: ['Pending', 'Completed', 'Failed'],
        default: 'Pending'
      },
      transactionId: { type: String, default: '' },
      upiApp: {
        type: String,
        enum: ['GPay', 'PhonePe', 'Paytm', 'BHIM', 'Other', null],
        default: null
      },
      customerUpiId: { type: String, default: '' },
      bakerVpa: { type: String, default: '' },
      upiDeepLink: { type: String, default: '' },
      paidAt: { type: Date }
    },
    status: {
      type: String,
      enum: ['Order Confirmed', 'Baking', 'Decorating', 'Out for Delivery', 'Delivered'],
      default: 'Order Confirmed'
    },
    statusHistory: [
      {
        status: { type: String, required: true },
        timestamp: { type: Date, default: Date.now },
        note: { type: String, default: '' }
      }
    ],
    cancellationAllowed: {
      type: Boolean,
      default: false,
      immutable: true
    },
    cancellationDisclaimer: {
      type: String,
      default: 'Custom home-baked cakes are prepared upon order confirmation and cannot be cancelled or refunded.'
    },
    disclaimerAccepted: {
      type: Boolean,
      required: true,
      default: true
    }
  },
  {
    timestamps: true
  }
);

OrderSchema.pre('save', function (next) {
  if (this.isModified('cancellationAllowed') && this.cancellationAllowed !== false) {
    this.cancellationAllowed = false;
  }
  next();
});

OrderSchema.pre('findOneAndUpdate', function (next) {
  const update = this.getUpdate();
  if (update && update.cancellationAllowed !== undefined) {
    update.cancellationAllowed = false;
  }
  next();
});

module.exports = mongoose.models.Order || mongoose.model('Order', OrderSchema);
