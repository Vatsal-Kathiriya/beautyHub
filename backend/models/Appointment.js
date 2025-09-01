const mongoose = require('mongoose');

const appointmentSchema = new mongoose.Schema({
  user: { 
    type: mongoose.Schema.Types.ObjectId, 
    ref: 'User',
    required: false  // Allow guest bookings
  },
  name: {
    type: String,
    required: [true, 'Name is required'],
    trim: true,
    minlength: [2, 'Name must be at least 2 characters long'],
    maxlength: [50, 'Name must be less than 50 characters']
  },
  email: {
    type: String,
    required: [true, 'Email is required'],
    lowercase: true,
    match: [/^\S+@\S+\.\S+$/, 'Please provide a valid email']
  },
  phone: {
    type: String,
    trim: true
  },
  service: { 
    type: mongoose.Schema.Types.ObjectId, 
    ref: 'Service',
    required: [true, 'Service selection is required']
  },
  datetime: {
    type: Date,
    required: [true, 'Appointment date and time is required'],
    validate: {
      validator: function(date) {
        return date > new Date();
      },
      message: 'Appointment date must be in the future'
    }
  },
  status: { 
    type: String, 
    enum: ['pending', 'confirmed', 'in-progress', 'completed', 'cancelled', 'no-show'],
    default: 'pending'
  },
  message: {
    type: String,
    maxlength: [500, 'Message must be less than 500 characters'],
    trim: true
  },
  duration: {
    type: Number, // in minutes
    default: 60
  },
  totalAmount: {
    type: Number,
    min: [0, 'Total amount must be positive']
  },
  paymentStatus: {
    type: String,
    enum: ['pending', 'paid', 'partially-paid', 'refunded'],
    default: 'pending'
  },
  paymentMethod: {
    type: String,
    enum: ['cash', 'card', 'online', 'wallet'],
    default: 'cash'
  },
  assignedStaff: [{
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User'
  }],
  notes: {
    staff: String,
    customer: String,
    internal: String
  },
  cancellationReason: {
    type: String,
    maxlength: [200, 'Cancellation reason must be less than 200 characters']
  },
  reminderSent: {
    type: Boolean,
    default: false
  },
  followUpRequired: {
    type: Boolean,
    default: false
  },
  rating: {
    score: {
      type: Number,
      min: 1,
      max: 5
    },
    comment: String,
    ratedAt: Date
  },
  metadata: {
    source: {
      type: String,
      enum: ['website', 'phone', 'walk-in', 'admin'],
      default: 'website'
    },
    ipAddress: String,
    userAgent: String
  }
}, { 
  timestamps: true,
  toJSON: { virtuals: true },
  toObject: { virtuals: true }
});

// Indexes for better performance
appointmentSchema.index({ datetime: 1 });
appointmentSchema.index({ status: 1 });
appointmentSchema.index({ email: 1 });
appointmentSchema.index({ service: 1 });
appointmentSchema.index({ user: 1 });
appointmentSchema.index({ assignedStaff: 1 });

// Virtual for formatted datetime
appointmentSchema.virtual('formattedDateTime').get(function() {
  return this.datetime.toLocaleString('en-US', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit'
  });
});

// Virtual for appointment duration in human readable format
appointmentSchema.virtual('formattedDuration').get(function() {
  const hours = Math.floor(this.duration / 60);
  const minutes = this.duration % 60;
  if (hours > 0) {
    return minutes > 0 ? `${hours}h ${minutes}m` : `${hours}h`;
  }
  return `${minutes}m`;
});

// Virtual for status display
appointmentSchema.virtual('statusDisplay').get(function() {
  const statusMap = {
    'pending': 'Pending Confirmation',
    'confirmed': 'Confirmed',
    'in-progress': 'In Progress',
    'completed': 'Completed',
    'cancelled': 'Cancelled',
    'no-show': 'No Show'
  };
  return statusMap[this.status] || this.status;
});

// Virtual for time until appointment
appointmentSchema.virtual('timeUntilAppointment').get(function() {
  const now = new Date();
  const appointmentTime = new Date(this.datetime);
  const diffMs = appointmentTime - now;
  
  if (diffMs < 0) return 'Past';
  
  const diffDays = Math.floor(diffMs / (1000 * 60 * 60 * 24));
  const diffHours = Math.floor((diffMs % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
  
  if (diffDays > 0) return `${diffDays} day(s)`;
  if (diffHours > 0) return `${diffHours} hour(s)`;
  return 'Very soon';
});

// Pre-save middleware to calculate total amount from service
appointmentSchema.pre('save', async function(next) {
  if (this.isNew || this.isModified('service')) {
    try {
      const Service = mongoose.model('Service');
      const service = await Service.findById(this.service);
      if (service) {
        this.totalAmount = service.price;
        this.duration = parseInt(service.duration) || 60;
      }
    } catch (error) {
      console.error('Error calculating appointment total:', error);
    }
  }
  next();
});

// Method to confirm appointment
appointmentSchema.methods.confirm = function() {
  this.status = 'confirmed';
  return this.save();
};

// Method to cancel appointment
appointmentSchema.methods.cancel = function(reason) {
  this.status = 'cancelled';
  this.cancellationReason = reason;
  return this.save();
};

// Method to mark as completed
appointmentSchema.methods.complete = function() {
  this.status = 'completed';
  this.followUpRequired = true;
  return this.save();
};

// Method to mark as no-show
appointmentSchema.methods.markNoShow = function() {
  this.status = 'no-show';
  return this.save();
};

// Method to add rating
appointmentSchema.methods.addRating = function(score, comment) {
  this.rating = {
    score,
    comment,
    ratedAt: new Date()
  };
  return this.save();
};

// Static method to get upcoming appointments
appointmentSchema.statics.getUpcoming = function(limit = 10) {
  return this.find({ 
    datetime: { $gte: new Date() },
    status: { $in: ['pending', 'confirmed'] }
  })
  .populate('service', 'name price duration')
  .populate('user', 'name email')
  .sort({ datetime: 1 })
  .limit(limit);
};

// Static method to get appointments by date range
appointmentSchema.statics.getByDateRange = function(startDate, endDate) {
  return this.find({
    datetime: {
      $gte: new Date(startDate),
      $lte: new Date(endDate)
    }
  })
  .populate('service', 'name price duration')
  .populate('user', 'name email')
  .sort({ datetime: 1 });
};

// Static method to get dashboard stats
appointmentSchema.statics.getDashboardStats = function() {
  const today = new Date();
  const startOfToday = new Date(today.setHours(0, 0, 0, 0));
  const endOfToday = new Date(today.setHours(23, 59, 59, 999));
  
  return Promise.all([
    this.countDocuments({ datetime: { $gte: startOfToday, $lte: endOfToday } }),
    this.countDocuments({ status: 'pending' }),
    this.countDocuments({ status: 'confirmed', datetime: { $gte: new Date() } }),
    this.countDocuments({ status: 'completed' })
  ]).then(([todayCount, pendingCount, upcomingCount, completedCount]) => ({
    today: todayCount,
    pending: pendingCount,
    upcoming: upcomingCount,
    completed: completedCount
  }));
};

module.exports = mongoose.model('Appointment', appointmentSchema);
