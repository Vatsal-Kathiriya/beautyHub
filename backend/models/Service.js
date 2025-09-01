const mongoose = require('mongoose');

const serviceSchema = new mongoose.Schema({
  name: {
    type: String,
    required: [true, 'Service name is required'],
    trim: true,
    minlength: [2, 'Service name must be at least 2 characters long'],
    maxlength: [100, 'Service name must be less than 100 characters']
  },
  description: {
    type: String,
    required: [true, 'Service description is required'],
    trim: true,
    maxlength: [1000, 'Description must be less than 1000 characters']
  },
  price: {
    type: Number,
    required: [true, 'Service price is required'],
    min: [0, 'Price must be a positive number']
  },
  duration: {
    type: String,
    required: [true, 'Service duration is required'],
    trim: true
  },
  category: {
    type: String,
    enum: ['facial', 'body', 'hair', 'nail', 'spa', 'massage', 'therapy', 'other'],
    default: 'other'
  },
  isActive: {
    type: Boolean,
    default: true
  },
  image: {
    type: String,
    default: ''
  },
  features: [{
    type: String,
    trim: true
  }],
  requirements: [{
    type: String,
    trim: true
  }],
  staffRequired: {
    type: Number,
    default: 1,
    min: [1, 'At least one staff member is required']
  },
  popularityScore: {
    type: Number,
    default: 0
  },
  averageRating: {
    type: Number,
    default: 0,
    min: 0,
    max: 5
  },
  totalBookings: {
    type: Number,
    default: 0
  }
}, { 
  timestamps: true,
  toJSON: { virtuals: true },
  toObject: { virtuals: true }
});

// Index for better performance
serviceSchema.index({ name: 1 });
serviceSchema.index({ category: 1 });
serviceSchema.index({ isActive: 1 });
serviceSchema.index({ popularityScore: -1 });

// Virtual for formatted price
serviceSchema.virtual('formattedPrice').get(function() {
  return `$${this.price.toFixed(2)}`;
});

// Virtual for booking count status
serviceSchema.virtual('popularity').get(function() {
  if (this.totalBookings >= 100) return 'Very Popular';
  if (this.totalBookings >= 50) return 'Popular';
  if (this.totalBookings >= 10) return 'Liked';
  return 'New';
});

// Method to increment booking count
serviceSchema.methods.incrementBooking = function() {
  this.totalBookings += 1;
  this.popularityScore = this.totalBookings * 0.7 + this.averageRating * 0.3;
  return this.save();
};

// Method to update rating
serviceSchema.methods.updateRating = function(newRating, totalRatings) {
  this.averageRating = newRating;
  this.popularityScore = this.totalBookings * 0.7 + this.averageRating * 0.3;
  return this.save();
};

// Static method to get popular services
serviceSchema.statics.getPopularServices = function(limit = 5) {
  return this.find({ isActive: true })
    .sort({ popularityScore: -1 })
    .limit(limit);
};

// Static method to get services by category
serviceSchema.statics.getByCategory = function(category) {
  return this.find({ category, isActive: true })
    .sort({ popularityScore: -1 });
};

module.exports = mongoose.model('Service', serviceSchema);
