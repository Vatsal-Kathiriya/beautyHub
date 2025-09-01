const Appointment = require('../models/Appointment');
const Service = require('../models/Service');

// @desc    Create new appointment
// @route   POST /api/appointments
// @access  Public
exports.create = async (req, res) => {
  try {
    const { name, email, phone, message, service, datetime } = req.body;
    
    // Validation
    if (!name || !email || !service || !datetime) {
      return res.status(400).json({ 
        error: 'Validation Error',
        message: 'Name, email, service, and datetime are required' 
      });
    }

    // Email validation
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
      return res.status(400).json({ 
        error: 'Validation Error',
        message: 'Please provide a valid email address' 
      });
    }

    // Date validation
    const appointmentDate = new Date(datetime);
    if (isNaN(appointmentDate.getTime())) {
      return res.status(400).json({ 
        error: 'Validation Error',
        message: 'Please provide a valid date and time' 
      });
    }

    // Check if date is in the future
    if (appointmentDate <= new Date()) {
      return res.status(400).json({ 
        error: 'Validation Error',
        message: 'Appointment date must be in the future' 
      });
    }

    // Verify service exists
    const serviceExists = await Service.findById(service);
    if (!serviceExists) {
      return res.status(400).json({ 
        error: 'Validation Error',
        message: 'Selected service does not exist' 
      });
    }

    // Check for conflicting appointments (optional - basic time slot checking)
    const existingAppointment = await Appointment.findOne({
      datetime: appointmentDate,
      status: { $in: ['pending', 'confirmed'] }
    });

    if (existingAppointment) {
      return res.status(409).json({
        error: 'Time Slot Unavailable',
        message: 'This time slot is already booked. Please choose a different time.'
      });
    }

    const appointmentData = {
      name: name.trim(),
      email: email.toLowerCase().trim(),
      phone: phone ? phone.trim() : undefined,
      message: message ? message.trim() : '',
      service,
      datetime: appointmentDate,
      metadata: {
        source: 'website',
        ipAddress: req.ip,
        userAgent: req.get('User-Agent')
      }
    };

    const appointment = await Appointment.create(appointmentData);
    
    // Populate service details in response
    await appointment.populate('service', 'name price duration');
    
    // Increment service booking count
    await serviceExists.incrementBooking();

    res.status(201).json({
      message: 'Appointment booked successfully',
      appointment,
      _id: appointment._id
    });
  } catch (error) {
    console.error('Appointment creation error:', error);
    res.status(500).json({ 
      error: 'Internal Server Error',
      message: 'Error creating appointment. Please try again.' 
    });
  }
};

// @desc    Get all appointments
// @route   GET /api/appointments
// @access  Private (Admin only)
exports.getAll = async (req, res) => {
  try {
    const { status, date, service, limit = 50, page = 1 } = req.query;
    
    let query = {};
    
    // Log the incoming query from the frontend
    console.log('Received query for appointments:', req.query);

    // Filter by status
    if (status && status !== 'all') {
      query.status = status;
    }
    
    // Filter by date range
    if (date) {
      const filterDate = new Date(date);
      const startOfDay = new Date(filterDate.setHours(0, 0, 0, 0));
      const endOfDay = new Date(filterDate.setHours(23, 59, 59, 999));
      query.datetime = { $gte: startOfDay, $lte: endOfDay };
    }
    
    // Filter by service
    if (service) {
      query.service = service;
    }
    
    const skip = (parseInt(page) - 1) * parseInt(limit);
    
    console.log('Executing database query with filters:', query); // Log the final query

    const appointments = await Appointment.find(query)
      .populate('service', 'name price duration category')
      .populate('user', 'name email')
      .sort({ datetime: -1 })
      .limit(parseInt(limit))
      .skip(skip);
    
    console.log(`Found ${appointments.length} appointments.`); // Log the number of results

    const total = await Appointment.countDocuments(query);
    
    res.json({
      appointments,
      pagination: {
        page: parseInt(page),
        limit: parseInt(limit),
        total,
        pages: Math.ceil(total / parseInt(limit))
      }
    });
  } catch (error) {
    console.error('Get appointments error:', error);
    res.status(500).json({ 
      error: 'Internal Server Error',
      message: 'Error fetching appointments' 
    });
  }
};

// @desc    Get single appointment
// @route   GET /api/appointments/:id
// @access  Private (Admin only)
exports.getById = async (req, res) => {
  try {
    const appointment = await Appointment.findById(req.params.id)
      .populate('service', 'name price duration category')
      .populate('user', 'name email phone')
      .populate('assignedStaff', 'name email');
    
    if (!appointment) {
      return res.status(404).json({ 
        error: 'Appointment not found',
        message: 'No appointment found with the given ID' 
      });
    }
    
    res.json(appointment);
  } catch (error) {
    console.error('Get appointment error:', error);
    res.status(500).json({ 
      error: 'Internal Server Error',
      message: 'Error fetching appointment' 
    });
  }
};

// @desc    Update appointment
// @route   PUT /api/appointments/:id
// @access  Private (Admin only)
exports.update = async (req, res) => {
  try {
    const { id } = req.params;
    const updateData = { ...req.body };
    
    // Remove fields that shouldn't be updated directly
    delete updateData._id;
    delete updateData.createdAt;
    delete updateData.updatedAt;
    
    const appointment = await Appointment.findByIdAndUpdate(
      id, 
      updateData, 
      { 
        new: true, 
        runValidators: true 
      }
    ).populate('service', 'name price duration');
    
    if (!appointment) {
      return res.status(404).json({ 
        error: 'Appointment not found',
        message: 'No appointment found with the given ID' 
      });
    }
    
    res.json({
      message: 'Appointment updated successfully',
      appointment
    });
  } catch (error) {
    console.error('Update appointment error:', error);
    res.status(500).json({ 
      error: 'Internal Server Error',
      message: 'Error updating appointment' 
    });
  }
};

// @desc    Delete appointment
// @route   DELETE /api/appointments/:id
// @access  Private (Admin only)
exports.remove = async (req, res) => {
  try {
    const appointment = await Appointment.findByIdAndDelete(req.params.id);
    
    if (!appointment) {
      return res.status(404).json({ 
        error: 'Appointment not found',
        message: 'No appointment found with the given ID' 
      });
    }
    
    res.json({ 
      message: 'Appointment deleted successfully',
      deletedAppointment: {
        id: appointment._id,
        name: appointment.name,
        datetime: appointment.datetime
      }
    });
  } catch (error) {
    console.error('Delete appointment error:', error);
    res.status(500).json({ 
      error: 'Internal Server Error',
      message: 'Error deleting appointment' 
    });
  }
};

// @desc    Update appointment status
// @route   PATCH /api/appointments/:id/status
// @access  Private (Admin only)
exports.updateStatus = async (req, res) => {
  try {
    const { id } = req.params;
    const { status, note } = req.body;
    
    if (!status) {
      return res.status(400).json({
        error: 'Validation Error',
        message: 'Status is required'
      });
    }
    
    const appointment = await Appointment.findById(id);
    
    if (!appointment) {
      return res.status(404).json({ 
        error: 'Appointment not found',
        message: 'No appointment found with the given ID' 
      });
    }
    
    // Update status using appropriate method
    switch (status) {
      case 'confirmed':
        await appointment.confirm();
        break;
      case 'cancelled':
        await appointment.cancel(note || 'Cancelled by admin');
        break;
      case 'completed':
        await appointment.complete();
        break;
      case 'no-show':
        await appointment.markNoShow();
        break;
      default:
        appointment.status = status;
        await appointment.save();
    }
    
    await appointment.populate('service', 'name price duration');
    
    res.json({
      message: `Appointment ${status} successfully`,
      appointment
    });
  } catch (error) {
    console.error('Update appointment status error:', error);
    res.status(500).json({ 
      error: 'Internal Server Error',
      message: 'Error updating appointment status' 
    });
  }
};

// @desc    Get upcoming appointments
// @route   GET /api/appointments/upcoming
// @access  Private (Admin only)
exports.getUpcoming = async (req, res) => {
  try {
    const { limit = 10 } = req.query;
    const appointments = await Appointment.getUpcoming(parseInt(limit));
    
    res.json(appointments);
  } catch (error) {
    console.error('Get upcoming appointments error:', error);
    res.status(500).json({ 
      error: 'Internal Server Error',
      message: 'Error fetching upcoming appointments' 
    });
  }
};

// @desc    Get appointments by date range
// @route   GET /api/appointments/date-range
// @access  Private (Admin only)
exports.getByDateRange = async (req, res) => {
  try {
    const { startDate, endDate } = req.query;
    
    if (!startDate || !endDate) {
      return res.status(400).json({
        error: 'Validation Error',
        message: 'Start date and end date are required'
      });
    }
    
    const appointments = await Appointment.getByDateRange(startDate, endDate);
    
    res.json(appointments);
  } catch (error) {
    console.error('Get appointments by date range error:', error);
    res.status(500).json({ 
      error: 'Internal Server Error',
      message: 'Error fetching appointments by date range' 
    });
  }
};
