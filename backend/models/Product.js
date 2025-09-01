const mongoose = require('mongoose');

const productSchema = new mongoose.Schema({
  name: {
    type: String,
    required: [true, 'Product name is required'],
    trim: true,
    minlength: [2, 'Product name must be at least 2 characters long'],
    maxlength: [100, 'Product name must be less than 100 characters']
  },
  description: {
    type: String,
    required: [true, 'Product description is required'],
    trim: true,
    maxlength: [2000, 'Description must be less than 2000 characters']
  },
  price: {
    type: Number,
    required: [true, 'Product price is required'],
    min: [0, 'Price must be a positive number']
  },
  originalPrice: {
    type: Number,
    min: [0, 'Original price must be a positive number']
  },
  category: {
    type: String,
    required: [true, 'Product category is required'],
    enum: ['skincare', 'haircare', 'makeup', 'tools', 'accessories', 'gift-sets', 'other'],
    default: 'other'
  },
  brand: {
    type: String,
    trim: true,
    maxlength: [50, 'Brand name must be less than 50 characters']
  },
  images: [{
    url: String,
    alt: String,
    isPrimary: { type: Boolean, default: false }
  }],
  inStock: {
    type: Boolean,
    default: true
  },
  stockQuantity: {
    type: Number,
    default: 0,
    min: [0, 'Stock quantity cannot be negative']
  },
  sku: {
    type: String,
    unique: true,
    sparse: true,
    uppercase: true
  },
  isActive: {
    type: Boolean,
    default: true
  },
  isFeatured: {
    type: Boolean,
    default: false
  },
  tags: [{
    type: String,
    trim: true,
    lowercase: true
  }],
  specifications: {
    weight: String,
    dimensions: String,
    ingredients: [String],
    skinType: [String],
    usage: String,
    warnings: [String]
  },
  reviews: {
    averageRating: {
      type: Number,
      default: 0,
      min: 0,
      max: 5
    },
    totalReviews: {
      type: Number,
      default: 0
    }
  },
  salesCount: {
    type: Number,
    default: 0
  },
  viewCount: {
    type: Number,
    default: 0
  },
  discountPercentage: {
    type: Number,
    default: 0,
    min: 0,
    max: 100
  }
}, { 
  timestamps: true,
  toJSON: { virtuals: true },
  toObject: { virtuals: true }
});

// Indexes for better performance
productSchema.index({ name: 1 });
productSchema.index({ category: 1 });
productSchema.index({ isActive: 1 });
productSchema.index({ isFeatured: 1 });
productSchema.index({ 'reviews.averageRating': -1 });
productSchema.index({ salesCount: -1 });
productSchema.index({ tags: 1 });

// Virtual for formatted price
productSchema.virtual('formattedPrice').get(function() {
  return `$${this.price.toFixed(2)}`;
});

// Virtual for discount amount
productSchema.virtual('discountAmount').get(function() {
  if (this.originalPrice && this.originalPrice > this.price) {
    return this.originalPrice - this.price;
  }
  return 0;
});

// Virtual for calculated discount percentage
productSchema.virtual('calculatedDiscountPercentage').get(function() {
  if (this.originalPrice && this.originalPrice > this.price) {
    return Math.round(((this.originalPrice - this.price) / this.originalPrice) * 100);
  }
  return this.discountPercentage || 0;
});

// Virtual for availability status
productSchema.virtual('availabilityStatus').get(function() {
  if (!this.inStock || this.stockQuantity === 0) return 'Out of Stock';
  if (this.stockQuantity <= 5) return 'Low Stock';
  return 'In Stock';
});

// Virtual for primary image
productSchema.virtual('primaryImage').get(function() {
  const primary = this.images.find(img => img.isPrimary);
  return primary ? primary.url : (this.images.length > 0 ? this.images[0].url : '');
});

// Pre-save middleware to generate SKU if not provided
productSchema.pre('save', function(next) {
  if (!this.sku && this.isNew) {
    const prefix = this.category.substring(0, 3).toUpperCase();
    const timestamp = Date.now().toString().slice(-6);
    this.sku = `${prefix}${timestamp}`;
  }
  next();
});

// Method to increment view count
productSchema.methods.incrementView = function() {
  this.viewCount += 1;
  return this.save();
};

// Method to increment sales count
productSchema.methods.incrementSales = function(quantity = 1) {
  this.salesCount += quantity;
  if (this.stockQuantity > 0) {
    this.stockQuantity -= quantity;
    if (this.stockQuantity <= 0) {
      this.inStock = false;
    }
  }
  return this.save();
};

// Method to update stock
productSchema.methods.updateStock = function(quantity) {
  this.stockQuantity = quantity;
  this.inStock = quantity > 0;
  return this.save();
};

// Method to update rating
productSchema.methods.updateRating = function(newRating, totalReviews) {
  this.reviews.averageRating = newRating;
  this.reviews.totalReviews = totalReviews;
  return this.save();
};

// Static method to get featured products
productSchema.statics.getFeaturedProducts = function(limit = 8) {
  return this.find({ isActive: true, isFeatured: true })
    .sort({ salesCount: -1 })
    .limit(limit);
};

// Static method to get products by category
productSchema.statics.getByCategory = function(category, limit = 20) {
  return this.find({ category, isActive: true })
    .sort({ salesCount: -1 })
    .limit(limit);
};

// Static method to search products
productSchema.statics.searchProducts = function(searchTerm, limit = 20) {
  return this.find({
    isActive: true,
    $or: [
      { name: { $regex: searchTerm, $options: 'i' } },
      { description: { $regex: searchTerm, $options: 'i' } },
      { tags: { $in: [new RegExp(searchTerm, 'i')] } },
      { brand: { $regex: searchTerm, $options: 'i' } }
    ]
  })
  .sort({ salesCount: -1 })
  .limit(limit);
};

module.exports = mongoose.model('Product', productSchema);
