const Service = require('../models/Service');

// @desc    Get all services
// @route   GET /api/services
// @access  Public
exports.getAll = async (req, res) => {
  try {
    const { category, active = 'true', popular, limit } = req.query;
    
    let query = {};
    
    // Filter by category if provided
    if (category && category !== 'all') {
      query.category = category;
    }
    
    // Filter by active status
    if (active === 'true') {
      query.isActive = true;
    }
    
    let servicesQuery = Service.find(query);
    
    // Sort by popularity if requested
    if (popular === 'true') {
      servicesQuery = servicesQuery.sort({ popularityScore: -1 });
    } else {
      servicesQuery = servicesQuery.sort({ createdAt: -1 });
    }
    
    // Limit results if specified
    if (limit) {
      servicesQuery = servicesQuery.limit(parseInt(limit));
    }
    
    const services = await servicesQuery;
    
    res.json(services);
  } catch (error) {
    console.error('Get services error:', error);
    res.status(500).json({ 
      error: 'Failed to fetch services',
      message: error.message 
    });
  }
};

// @desc    Get single service
// @route   GET /api/services/:id
// @access  Public
exports.getById = async (req, res) => {
  try {
    const service = await Service.findById(req.params.id);
    
    if (!service) {
      return res.status(404).json({ 
        error: 'Service not found',
        message: 'No service found with the given ID' 
      });
    }
    
    res.json(service);
  } catch (error) {
    console.error('Get service error:', error);
    res.status(500).json({ 
      error: 'Failed to fetch service',
      message: error.message 
    });
  }
};

// @desc    Create new service
// @route   POST /api/services
// @access  Private (Admin only)
exports.create = async (req, res) => {
  try {
    const {
      name,
      description,
      price,
      duration,
      category,
      features,
      requirements,
      image
    } = req.body;
    
    // Validate required fields
    if (!name || !description || !price || !duration) {
      return res.status(400).json({
        error: 'Validation Error',
        message: 'Name, description, price, and duration are required'
      });
    }
    
    const serviceData = {
      name: name.trim(),
      description: description.trim(),
      price: parseFloat(price),
      duration: duration.trim(),
      category: category || 'other',
      features: features || [],
      requirements: requirements || [],
      image: image || ''
    };
    
    const service = await Service.create(serviceData);
    
    res.status(201).json({
      message: 'Service created successfully',
      service
    });
  } catch (error) {
    console.error('Create service error:', error);
    res.status(500).json({ 
      error: 'Failed to create service',
      message: error.message 
    });
  }
};

// @desc    Update service
// @route   PUT /api/services/:id
// @access  Private (Admin only)
exports.update = async (req, res) => {
  try {
    const { id } = req.params;
    const updateData = { ...req.body };
    
    // Clean up the data
    if (updateData.name) updateData.name = updateData.name.trim();
    if (updateData.description) updateData.description = updateData.description.trim();
    if (updateData.price) updateData.price = parseFloat(updateData.price);
    if (updateData.duration) updateData.duration = updateData.duration.trim();
    
    const service = await Service.findByIdAndUpdate(
      id, 
      updateData, 
      { 
        new: true, 
        runValidators: true 
      }
    );
    
    if (!service) {
      return res.status(404).json({ 
        error: 'Service not found',
        message: 'No service found with the given ID' 
      });
    }
    
    res.json({
      message: 'Service updated successfully',
      service
    });
  } catch (error) {
    console.error('Update service error:', error);
    res.status(500).json({ 
      error: 'Failed to update service',
      message: error.message 
    });
  }
};

// @desc    Delete service
// @route   DELETE /api/services/:id
// @access  Private (Admin only)
exports.remove = async (req, res) => {
  try {
    const service = await Service.findByIdAndDelete(req.params.id);
    
    if (!service) {
      return res.status(404).json({ 
        error: 'Service not found',
        message: 'No service found with the given ID' 
      });
    }
    
    res.json({ 
      message: 'Service deleted successfully',
      deletedService: service.name 
    });
  } catch (error) {
    console.error('Delete service error:', error);
    res.status(500).json({ 
      error: 'Failed to delete service',
      message: error.message 
    });
  }
};

// @desc    Get popular services
// @route   GET /api/services/popular
// @access  Public
exports.getPopular = async (req, res) => {
  try {
    const { limit = 5 } = req.query;
    const services = await Service.getPopularServices(parseInt(limit));
    
    res.json(services);
  } catch (error) {
    console.error('Get popular services error:', error);
    res.status(500).json({ 
      error: 'Failed to fetch popular services',
      message: error.message 
    });
  }
};

// @desc    Get services by category
// @route   GET /api/services/category/:category
// @access  Public
exports.getByCategory = async (req, res) => {
  try {
    const { category } = req.params;
    const services = await Service.getByCategory(category);
    
    res.json(services);
  } catch (error) {
    console.error('Get services by category error:', error);
    res.status(500).json({ 
      error: 'Failed to fetch services by category',
      message: error.message 
    });
  }
};
