const mongoose = require('mongoose');
const validator = require('validator');

const contactSchema = new mongoose.Schema({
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
    validate: [validator.isEmail, 'Please provide a valid email']
  },
  phone: {
    type: String,
    trim: true,
    validate: {
      validator: function(v) {
        return !v || validator.isMobilePhone(v);
      },
      message: 'Please provide a valid phone number'
    }
  },
  subject: {
    type: String,
    required: [true, 'Subject is required'],
    trim: true,
    maxlength: [100, 'Subject must be less than 100 characters'],
    default: 'General Inquiry'
  },
  message: {
    type: String,
    required: [true, 'Message is required'],
    trim: true,
    minlength: [10, 'Message must be at least 10 characters long'],
    maxlength: [1000, 'Message must be less than 1000 characters']
  },
  category: {
    type: String,
    enum: ['general', 'booking', 'complaint', 'suggestion', 'partnership', 'other'],
    default: 'general'
  },
  priority: {
    type: String,
    enum: ['low', 'medium', 'high', 'urgent'],
    default: 'medium'
  },
  status: {
    type: String,
    enum: ['new', 'in-progress', 'resolved', 'closed'],
    default: 'new'
  },
  assignedTo: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User'
  },
  response: {
    message: String,
    respondedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User'
    },
    respondedAt: Date
  },
  followUp: {
    required: {
      type: Boolean,
      default: false
    },
    date: Date,
    note: String
  },
  tags: [{
    type: String,
    trim: true,
    lowercase: true
  }],
  source: {
    type: String,
    enum: ['website', 'email', 'phone', 'social-media', 'other'],
    default: 'website'
  },
  metadata: {
    ipAddress: String,
    userAgent: String,
    referrer: String,
    sessionId: String
  },
  isSpam: {
    type: Boolean,
    default: false
  },
  spamScore: {
    type: Number,
    default: 0,
    min: 0,
    max: 100
  },
  readAt: Date,
  resolvedAt: Date,
  internalNotes: [{
    note: String,
    addedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User'
    },
    addedAt: {
      type: Date,
      default: Date.now
    }
  }]
}, { 
  timestamps: true,
  toJSON: { virtuals: true },
  toObject: { virtuals: true }
});

// Indexes for better performance
contactSchema.index({ email: 1 });
contactSchema.index({ status: 1 });
contactSchema.index({ category: 1 });
contactSchema.index({ priority: 1 });
contactSchema.index({ assignedTo: 1 });
contactSchema.index({ createdAt: -1 });
contactSchema.index({ isSpam: 1 });

// Virtual for display name
contactSchema.virtual('displayName').get(function() {
  return this.name || 'Anonymous';
});

// Virtual for status display
contactSchema.virtual('statusDisplay').get(function() {
  const statusMap = {
    'new': 'New Message',
    'in-progress': 'In Progress',
    'resolved': 'Resolved',
    'closed': 'Closed'
  };
  return statusMap[this.status] || this.status;
});

// Method to mark as read
contactSchema.methods.markAsRead = function() {
  this.readAt = new Date();
  return this.save();
};

// Method to assign to user
contactSchema.methods.assignTo = function(userId) {
  this.assignedTo = userId;
  this.status = 'in-progress';
  return this.save();
};

// Method to add response
contactSchema.methods.addResponse = function(message, respondedBy) {
  this.response = {
    message,
    respondedBy,
    respondedAt: new Date()
  };
  this.status = 'resolved';
  this.resolvedAt = new Date();
  return this.save();
};

// Static method to get unread messages
contactSchema.statics.getUnread = function() {
  return this.find({ readAt: { $exists: false }, isSpam: false })
    .sort({ createdAt: -1 });
};

// Static method to get by status
contactSchema.statics.getByStatus = function(status) {
  return this.find({ status, isSpam: false })
    .populate('assignedTo', 'name email')
    .sort({ createdAt: -1 });
};

// Static method to get dashboard stats
contactSchema.statics.getDashboardStats = function() {
  const today = new Date();
  const startOfToday = new Date(today.setHours(0, 0, 0, 0));
  const endOfToday = new Date(today.setHours(23, 59, 59, 999));
  
  return Promise.all([
    this.countDocuments({ createdAt: { $gte: startOfToday, $lte: endOfToday }, isSpam: false }),
    this.countDocuments({ status: 'new', isSpam: false }),
    this.countDocuments({ status: 'in-progress', isSpam: false }),
    this.countDocuments({ readAt: { $exists: false }, isSpam: false })
  ]).then(([todayCount, newCount, inProgressCount, unreadCount]) => ({
    today: todayCount,
    new: newCount,
    inProgress: inProgressCount,
    unread: unreadCount
  }));
};

module.exports = mongoose.model('Contact', contactSchema);
