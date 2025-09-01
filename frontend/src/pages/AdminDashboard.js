import React, { useState, useEffect } from 'react';
import { Container, Row, Col, Card, Table, Button, Form, Alert, Badge, Spinner, Modal } from 'react-bootstrap';
import { FaEye, FaEdit, FaTrash, FaPlus, FaSearch, FaFilter, FaExclamationTriangle } from 'react-icons/fa';
import Sidebar from '../components/Sidebar';
import './AdminDashboard.css';

const AdminDashboard = () => {
  const [token, setToken] = useState('');
  const [user, setUser] = useState(null);
  const [services, setServices] = useState([]);
  const [products, setProducts] = useState([]);
  const [appointments, setAppointments] = useState([]);
  const [orders, setOrders] = useState([]);
  const [contacts, setContacts] = useState([]);
  const [loginForm, setLoginForm] = useState({ email: '', password: '' });
  const [error, setError] = useState('');
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [activeTab, setActiveTab] = useState('overview');
  const [loading, setLoading] = useState(false);
  const [dataErrors, setDataErrors] = useState({});
  const [showModal, setShowModal] = useState(false);
  const [modalType, setModalType] = useState('view');
  const [modalData, setModalData] = useState({});
  const [modalLoading, setModalLoading] = useState(false);

  useEffect(() => {
    const savedToken = localStorage.getItem('adminToken');
    if (savedToken) {
      setToken(savedToken);
      fetchData(savedToken);
    }
  }, []);

  const handleLogin = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    
    try {
      const response = await fetch('http://localhost:3001/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(loginForm),
      });
      const data = await response.json();
      if (response.ok) {
        setToken(data.token);
        setUser(data.user);
        localStorage.setItem('adminToken', data.token);
        fetchData(data.token);
        setError('');
      } else {
        setError(data.message || 'Login failed. Please check your credentials.');
      }
    } catch (err) {
      setError('Network error. Please check if the backend server is running.');
      console.error('Login error:', err);
    } finally {
      setLoading(false);
    }
  };

  const fetchData = async (authToken) => {
    setLoading(true);
    setDataErrors({});
    
    try {
      const [servicesRes, productsRes, appointmentsRes, ordersRes, contactsRes] = await Promise.all([
        fetch('http://localhost:3001/api/services'),
        fetch('http://localhost:3001/api/products'),
        fetch('http://localhost:3001/api/appointments', { headers: { 'Authorization': `Bearer ${authToken}` } }),
        fetch('http://localhost:3001/api/orders', { headers: { 'Authorization': `Bearer ${authToken}` } }),
        fetch('http://localhost:3001/api/contacts', { headers: { 'Authorization': `Bearer ${authToken}` } })
      ]);

      // Handle services
      if (servicesRes.ok) {
        const servicesData = await servicesRes.json();
        setServices(Array.isArray(servicesData) ? servicesData : []);
      } else {
        setDataErrors(prev => ({ ...prev, services: 'Failed to load services' }));
        setServices([]);
      }

      // Handle products
      if (productsRes.ok) {
        const productsData = await productsRes.json();
        setProducts(Array.isArray(productsData) ? productsData : []);
      } else {
        setDataErrors(prev => ({ ...prev, products: 'Failed to load products' }));
        setProducts([]);
      }

      // Handle appointments
      if (appointmentsRes.ok) {
        const appointmentsData = await appointmentsRes.json();
        // The actual array is in the 'appointments' property of the response object
        setAppointments(Array.isArray(appointmentsData.appointments) ? appointmentsData.appointments : []);
      } else {
        setDataErrors(prev => ({ ...prev, appointments: 'Failed to load appointments' }));
        setAppointments([]);
      }

      // Handle orders
      if (ordersRes.ok) {
        const ordersData = await ordersRes.json();
        // Assuming orders also come in a similar object structure
        setOrders(Array.isArray(ordersData.orders) ? ordersData.orders : (Array.isArray(ordersData) ? ordersData : []));
      } else {
        setDataErrors(prev => ({ ...prev, orders: 'Failed to load orders' }));
        setOrders([]);
      }

      // Handle contacts
      if (contactsRes.ok) {
        const contactsData = await contactsRes.json();
        // Assuming contacts also come in a similar object structure
        setContacts(Array.isArray(contactsData.contacts) ? contactsData.contacts : (Array.isArray(contactsData) ? contactsData : []));
      } else {
        setDataErrors(prev => ({ ...prev, contacts: 'Failed to load contacts' }));
        setContacts([]);
      }

    } catch (err) {
      setError(`Failed to fetch data: ${err.message}`);
      console.error('Fetch data error:', err);
      // Reset all arrays to empty if there's a network error
      setServices([]);
      setProducts([]);
      setAppointments([]);
      setOrders([]);
      setContacts([]);
    } finally {
      setLoading(false);
    }
  };

  const handleLogout = () => {
    setToken('');
    setUser(null);
    setServices([]);
    setProducts([]);
    setAppointments([]);
    setOrders([]);
    setContacts([]);
    setDataErrors({});
    localStorage.removeItem('adminToken');
  };

  const toggleSidebar = () => {
    setSidebarOpen(!sidebarOpen);
  };

  const getStatusBadge = (status) => {
    const statusColors = {
      'pending': 'warning',
      'confirmed': 'success',
      'cancelled': 'danger',
      'completed': 'info',
      'processing': 'primary',
      'shipped': 'success',
      'delivered': 'success'
    };
    return <Badge bg={statusColors[status] || 'secondary'}>{status}</Badge>;
  };

  const filteredData = (data, term) => {
    if (!Array.isArray(data)) {
      console.warn('filteredData received non-array data:', data);
      return [];
    }
    if (!term) return data;
    return data.filter(item => {
      if (!item || typeof item !== 'object') return false;
      return Object.values(item).some(value => {
        if (value === null || value === undefined) return false;
        return String(value).toLowerCase().includes(term.toLowerCase());
      });
    });
  };

  const renderDataError = (type) => {
    if (dataErrors[type]) {
      return (
        <Alert variant="warning" className="mb-3">
          <FaExclamationTriangle className="me-2" />
          {dataErrors[type]}
        </Alert>
      );
    }
    return null;
  };

  const renderEmptyState = (type, count) => {
    if (count === 0) {
      return (
        <div className="text-center py-4">
          <p className="text-muted">No {type} found.</p>
        </div>
      );
    }
    return null;
  };

  const openAddModal = (type) => {
    setModalType('add');
    setModalData({});
    setActiveTab(type);
    setShowModal(true);
  };

  const openEditModal = (type, item) => {
    setModalType('edit');
    setModalData(item);
    setActiveTab(type);
    setShowModal(true);
  };

  const handleView = (type, item) => {
    setModalType('view');
    setModalData(item);
    setActiveTab(type);
    setShowModal(true);
  };

  const handleDelete = async (type, id) => {
    if (!window.confirm(`Are you sure you want to delete this ${type.slice(0, -1)}?`)) {
      return;
    }
    setModalLoading(true);
    try {
      const response = await fetch(`http://localhost:3001/api/${type}/${id}`, {
        method: 'DELETE',
        headers: { 'Authorization': `Bearer ${token}` }
      });
      if (!response.ok) {
        throw new Error(`Failed to delete ${type.slice(0, -1)}: ${response.status} ${response.statusText}`);
      }
      fetchData(token);
      setError(`${type.slice(0, -1)} deleted successfully.`);
    } catch (err) {
      setError(`Failed to delete ${type.slice(0, -1)}: ${err.message}`);
      console.error('Delete error:', err);
    } finally {
      setModalLoading(false);
    }
  };

  const handleModalSubmit = async (e) => {
    e.preventDefault();
    setModalLoading(true);
    setError('');

    try {
      const url = `http://localhost:3001/api/${activeTab}${modalType === 'edit' ? `/${modalData._id}` : ''}`;
      const method = modalType === 'add' ? 'POST' : 'PUT';
      const formData = new FormData(e.target);
      const body = Object.fromEntries(formData.entries());

      const response = await fetch(url, {
        method,
        headers: { 
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(body),
      });

      if (!response.ok) {
        throw new Error(`Failed to ${modalType} ${activeTab.slice(0, -1)}: ${response.status} ${response.statusText}`);
      }

      fetchData(token);
      setShowModal(false);
      setError(`${activeTab.slice(0, -1)} ${modalType}ed successfully.`);
    } catch (err) {
      setError(`Failed to ${modalType} ${activeTab.slice(0, -1)}: ${err.message}`);
      console.error('Modal submit error:', err);
    } finally {
      setModalLoading(false);
    }
  };

  const updateAppointmentStatus = async (appointmentId, newStatus) => {
    setLoading(true);
    try {
      const response = await fetch(`http://localhost:3001/api/appointments/${appointmentId}/status`, {
        method: 'PATCH',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({ status: newStatus })
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.message || `Failed to update appointment status: ${response.status}`);
      }

      await fetchData(token);
      // Temporarily show success alert, you might want a more robust notification system
      alert(`Appointment status updated to ${newStatus} successfully.`);
    } catch (err) {
      setError(`Failed to update appointment status: ${err.message}`);
      console.error('Status update error:', err);
    } finally {
      setLoading(false);
    }
  };

  const updateOrderStatus = async (orderId, newStatus) => {
    setLoading(true);
    try {
      const response = await fetch(`http://localhost:3001/api/orders/${orderId}`, {
        method: 'PUT',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({ status: newStatus })
      });

      if (!response.ok) {
        throw new Error(`Failed to update order status: ${response.status} ${response.statusText}`);
      }

      await fetchData(token);
      setError(`Order status updated to ${newStatus} successfully.`);
    } catch (err) {
      setError(`Failed to update order status: ${err.message}`);
      console.error('Order status update error:', err);
    } finally {
      setLoading(false);
    }
  };

  if (!token) {
    return (
      <div className="admin-login-container">
        <Container className="py-5">
          <Row className="justify-content-center">
            <Col md={6}>
              <Card className="login-card">
                <Card.Header className="text-center">
                  <h3>BeautyHub Admin</h3>
                  <p className="text-muted">Sign in to your account</p>
                </Card.Header>
                <Card.Body>
                  {error && <Alert variant="danger">{error}</Alert>}
                  <Form onSubmit={handleLogin}>
                    <Form.Group className="mb-3">
                      <Form.Label htmlFor="email">Email</Form.Label>
                      <Form.Control
                        id="email"
                        type="email"
                        value={loginForm.email}
                        onChange={(e) => setLoginForm({...loginForm, email: e.target.value})}
                        required
                        placeholder="Enter your email"
                        disabled={loading}
                      />
                    </Form.Group>
                    <Form.Group className="mb-3">
                      <Form.Label htmlFor="password">Password</Form.Label>
                      <Form.Control
                        id="password"
                        type="password"
                        value={loginForm.password}
                        onChange={(e) => setLoginForm({...loginForm, password: e.target.value})}
                        required
                        placeholder="Enter your password"
                        disabled={loading}
                      />
                    </Form.Group>
                    <Button variant="primary" type="submit" className="w-100" disabled={loading}>
                      {loading ? (
                        <>
                          <Spinner animation="border" size="sm" className="me-2" />
                          Signing In...
                        </>
                      ) : (
                        'Sign In'
                      )}
                    </Button>
                  </Form>
                  
                  <div className="mt-3 text-center">
                    <small className="text-muted">
                      Demo: admin@beautyhub.com / admin123
                    </small>
                  </div>
                </Card.Body>
              </Card>
            </Col>
          </Row>
        </Container>
      </div>
    );
  }

  return (
    <div className="admin-dashboard">
      <Sidebar 
        isOpen={sidebarOpen} 
        onToggle={toggleSidebar} 
        onLogout={handleLogout}
        user={user}
      />
      
      <div className={`main-content ${sidebarOpen ? 'with-sidebar' : ''}`}>
        <div className="dashboard-header">
          <div className="header-left">
            <Button variant="outline-primary" onClick={toggleSidebar} className="sidebar-toggle">
              <FaFilter />
            </Button>
            <h2>Admin Dashboard</h2>
          </div>
          <div className="header-right">
            <div className="search-box">
              <FaSearch className="search-icon" />
              <input
                type="text"
                placeholder="Search..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
              />
            </div>
          </div>
        </div>

        <Container fluid>
          {/* Navigation Tabs */}
          <Row className="mb-4">
            <Col>
              <div className="nav-tabs">
                <button 
                  className={`nav-tab ${activeTab === 'overview' ? 'active' : ''}`}
                  onClick={() => setActiveTab('overview')}
                >
                  Overview
                </button>
                <button 
                  className={`nav-tab ${activeTab === 'services' ? 'active' : ''}`}
                  onClick={() => setActiveTab('services')}
                >
                  Services
                </button>
                <button 
                  className={`nav-tab ${activeTab === 'products' ? 'active' : ''}`}
                  onClick={() => setActiveTab('products')}
                >
                  Products
                </button>
                <button 
                  className={`nav-tab ${activeTab === 'appointments' ? 'active' : ''}`}
                  onClick={() => setActiveTab('appointments')}
                >
                  Appointments
                </button>
                <button 
                  className={`nav-tab ${activeTab === 'orders' ? 'active' : ''}`}
                  onClick={() => setActiveTab('orders')}
                >
                  Orders
                </button>
                <button 
                  className={`nav-tab ${activeTab === 'contacts' ? 'active' : ''}`}
                  onClick={() => setActiveTab('contacts')}
                >
                  Contacts
                </button>
              </div>
            </Col>
          </Row>

          {/* Loading State */}
          {loading && (
            <Row className="mb-4">
              <Col className="text-center">
                <Spinner animation="border" variant="primary" />
                <p className="mt-2">Loading data...</p>
              </Col>
            </Row>
          )}

          {/* Tab Content */}
          {activeTab === 'overview' && (
            <>
              {/* Dashboard Stats Cards */}
              <Row className="mb-4">
                <Col md={3} className="mb-3">
                  <Card className="stat-card">
                    <Card.Body>
                      <div className="stat-content">
                        <div className="stat-icon services">
                          <i className="fas fa-cut"></i>
                        </div>
                        <div className="stat-details">
                          <h3>{services.length}</h3>
                          <p>Total Services</p>
                          <small className="text-muted">Active services</small>
                        </div>
                      </div>
                    </Card.Body>
                  </Card>
                </Col>
                <Col md={3} className="mb-3">
                  <Card className="stat-card">
                    <Card.Body>
                      <div className="stat-content">
                        <div className="stat-icon appointments">
                          <i className="fas fa-calendar-check"></i>
                        </div>
                        <div className="stat-details">
                          <h3>{appointments.length}</h3>
                          <p>Total Appointments</p>
                          <small className="text-muted">All time</small>
                        </div>
                      </div>
                    </Card.Body>
                  </Card>
                </Col>
                <Col md={3} className="mb-3">
                  <Card className="stat-card">
                    <Card.Body>
                      <div className="stat-content">
                        <div className="stat-icon orders">
                          <i className="fas fa-shopping-cart"></i>
                        </div>
                        <div className="stat-details">
                          <h3>{orders.length}</h3>
                          <p>Total Orders</p>
                          <small className="text-muted">All time</small>
                        </div>
                      </div>
                    </Card.Body>
                  </Card>
                </Col>
                <Col md={3} className="mb-3">
                  <Card className="stat-card">
                    <Card.Body>
                      <div className="stat-content">
                        <div className="stat-icon contacts">
                          <i className="fas fa-envelope"></i>
                        </div>
                        <div className="stat-details">
                          <h3>{contacts.length}</h3>
                          <p>Total Messages</p>
                          <small className="text-muted">Contact inquiries</small>
                        </div>
                      </div>
                    </Card.Body>
                  </Card>
                </Col>
              </Row>

              {/* Recent Activity */}
              <Row>
                <Col md={6} className="mb-4">
                  <Card>
                    <Card.Header className="d-flex justify-content-between align-items-center">
                      <h5>Recent Appointments</h5>
                      <Button variant="outline-primary" size="sm" onClick={() => setActiveTab('appointments')}>
                        View All
                      </Button>
                    </Card.Header>
                    <Card.Body>
                      {renderDataError('appointments')}
                      {Array.isArray(appointments) && appointments.length > 0 ? (
                        <Table responsive>
                          <thead>
                            <tr>
                              <th>Name</th>
                              <th>Service</th>
                              <th>Status</th>
                              <th>Date</th>
                            </tr>
                          </thead>
                          <tbody>
                            {filteredData(appointments.slice(0, 5), searchTerm).map(appointment => (
                              <tr key={appointment._id}>
                                <td>{appointment.name}</td>
                                <td>{appointment.service?.name || 'N/A'}</td>
                                <td>{getStatusBadge(appointment.status)}</td>
                                <td>{new Date(appointment.createdAt).toLocaleDateString()}</td>
                              </tr>
                            ))}
                          </tbody>
                        </Table>
                      ) : (
                        renderEmptyState('appointments', Array.isArray(appointments) ? appointments.length : 0)
                      )}
                    </Card.Body>
                  </Card>
                </Col>
                <Col md={6} className="mb-4">
                  <Card>
                    <Card.Header className="d-flex justify-content-between align-items-center">
                      <h5>Recent Orders</h5>
                      <Button variant="outline-primary" size="sm" onClick={() => setActiveTab('orders')}>
                        View All
                      </Button>
                    </Card.Header>
                    <Card.Body>
                      {renderDataError('orders')}
                      {Array.isArray(orders) && orders.length > 0 ? (
                        <Table responsive>
                          <thead>
                            <tr>
                              <th>User</th>
                              <th>Total</th>
                              <th>Status</th>
                              <th>Date</th>
                            </tr>
                          </thead>
                          <tbody>
                            {filteredData(orders.slice(0, 5), searchTerm).map(order => (
                              <tr key={order._id}>
                                <td>{order.user?.name || order.user || 'N/A'}</td>
                                <td>${order.totalAmount}</td>
                                <td>{getStatusBadge(order.status)}</td>
                                <td>{new Date(order.createdAt).toLocaleDateString()}</td>
                              </tr>
                            ))}
                          </tbody>
                        </Table>
                      ) : (
                        renderEmptyState('orders', Array.isArray(orders) ? orders.length : 0)
                      )}
                    </Card.Body>
                  </Card>
                </Col>
              </Row>

              {/* Quick Actions */}
              <Row>
                <Col md={12}>
                  <Card>
                    <Card.Header>
                      <h5>Quick Actions</h5>
                    </Card.Header>
                    <Card.Body>
                      <Row>
                        <Col md={3} className="mb-3">
                          <Button 
                            variant="outline-primary" 
                            className="w-100 p-3"
                            onClick={() => openAddModal('services')}
                          >
                            <FaPlus className="mb-2 d-block" style={{ fontSize: '24px' }} />
                            Add New Service
                          </Button>
                        </Col>
                        <Col md={3} className="mb-3">
                          <Button 
                            variant="outline-success" 
                            className="w-100 p-3"
                            onClick={() => openAddModal('products')}
                          >
                            <FaPlus className="mb-2 d-block" style={{ fontSize: '24px' }} />
                            Add New Product
                          </Button>
                        </Col>
                        <Col md={3} className="mb-3">
                          <Button 
                            variant="outline-info" 
                            className="w-100 p-3"
                            onClick={() => setActiveTab('appointments')}
                          >
                            <FaEye className="mb-2 d-block" style={{ fontSize: '24px' }} />
                            View Appointments
                          </Button>
                        </Col>
                        <Col md={3} className="mb-3">
                          <Button 
                            variant="outline-warning" 
                            className="w-100 p-3"
                            onClick={() => setActiveTab('contacts')}
                          >
                            <FaEye className="mb-2 d-block" style={{ fontSize: '24px' }} />
                            View Messages
                          </Button>
                        </Col>
                      </Row>
                    </Card.Body>
                  </Card>
                </Col>
              </Row>
            </>
          )}

          {activeTab === 'services' && (
            <Card>
              <Card.Header className="d-flex justify-content-between align-items-center">
                <h5>Services Management</h5>
                <Button variant="primary" size="sm" onClick={() => openAddModal('services')}>
                  <FaPlus className="me-2" />
                  Add Service
                </Button>
              </Card.Header>
              <Card.Body>
                {renderDataError('services')}
                {services.length > 0 ? (
                  <Table responsive striped>
                    <thead>
                      <tr>
                        <th>Name</th>
                        <th>Description</th>
                        <th>Price</th>
                        <th>Duration</th>
                        <th>Actions</th>
                      </tr>
                    </thead>
                    <tbody>
                      {filteredData(services, searchTerm).map(service => (
                        <tr key={service._id}>
                          <td>{service.name}</td>
                          <td>{service.description}</td>
                          <td>${service.price}</td>
                          <td>{service.duration} min</td>
                          <td>
                            <Button 
                              variant="outline-primary" 
                              size="sm" 
                              className="me-2"
                              onClick={() => handleView('services', service)}
                            >
                              <FaEye />
                            </Button>
                            <Button 
                              variant="outline-warning" 
                              size="sm" 
                              className="me-2"
                              onClick={() => openEditModal('services', service)}
                            >
                              <FaEdit />
                            </Button>
                            <Button 
                              variant="outline-danger" 
                              size="sm"
                              onClick={() => handleDelete('services', service._id)}
                            >
                              <FaTrash />
                            </Button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </Table>
                ) : (
                  renderEmptyState('services', services.length)
                )}
              </Card.Body>
            </Card>
          )}

          {activeTab === 'products' && (
            <Card>
              <Card.Header className="d-flex justify-content-between align-items-center">
                <h5>Products Management</h5>
                <Button variant="primary" size="sm" onClick={() => openAddModal('products')}>
                  <FaPlus className="me-2" />
                  Add Product
                </Button>
              </Card.Header>
              <Card.Body>
                {renderDataError('products')}
                {products.length > 0 ? (
                  <Table responsive striped>
                    <thead>
                      <tr>
                        <th>Name</th>
                        <th>Description</th>
                        <th>Price</th>
                        <th>Category</th>
                        <th>Actions</th>
                      </tr>
                    </thead>
                    <tbody>
                      {filteredData(products, searchTerm).map(product => (
                        <tr key={product._id}>
                          <td>{product.name}</td>
                          <td>{product.description}</td>
                          <td>${product.price}</td>
                          <td>{product.category}</td>
                          <td>
                            <Button 
                              variant="outline-primary" 
                              size="sm" 
                              className="me-2"
                              onClick={() => handleView('products', product)}
                            >
                              <FaEye />
                            </Button>
                            <Button 
                              variant="outline-warning" 
                              size="sm" 
                              className="me-2"
                              onClick={() => openEditModal('products', product)}
                            >
                              <FaEdit />
                            </Button>
                            <Button 
                              variant="outline-danger" 
                              size="sm"
                              onClick={() => handleDelete('products', product._id)}
                            >
                              <FaTrash />
                            </Button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </Table>
                ) : (
                  renderEmptyState('products', products.length)
                )}
              </Card.Body>
            </Card>
          )}

          {activeTab === 'appointments' && (
            <Card>
              <Card.Header className="d-flex justify-content-between align-items-center">
                <h5>Appointments Management</h5>
                <div className="d-flex gap-2">
                  <Button variant="success" size="sm" onClick={() => fetchData(token)}>
                    <i className="fas fa-sync-alt me-1"></i>
                    Refresh
                  </Button>
                </div>
              </Card.Header>
              <Card.Body>
                {renderDataError('appointments')}
                
                {/* Appointment Stats */}
                <Row className="mb-4">
                  <Col md={3}>
                    <Card className="text-center border-primary">
                      <Card.Body>
                        <h4 className="text-primary">{Array.isArray(appointments) ? appointments.filter(a => a.status === 'pending').length : 0}</h4>
                        <small>Pending</small>
                      </Card.Body>
                    </Card>
                  </Col>
                  <Col md={3}>
                    <Card className="text-center border-success">
                      <Card.Body>
                        <h4 className="text-success">{Array.isArray(appointments) ? appointments.filter(a => a.status === 'confirmed').length : 0}</h4>
                        <small>Confirmed</small>
                      </Card.Body>
                    </Card>
                  </Col>
                  <Col md={3}>
                    <Card className="text-center border-info">
                      <Card.Body>
                        <h4 className="text-info">{Array.isArray(appointments) ? appointments.filter(a => a.status === 'completed').length : 0}</h4>
                        <small>Completed</small>
                      </Card.Body>
                    </Card>
                  </Col>
                  <Col md={3}>
                    <Card className="text-center border-danger">
                      <Card.Body>
                        <h4 className="text-danger">{Array.isArray(appointments) ? appointments.filter(a => a.status === 'cancelled').length : 0}</h4>
                        <small>Cancelled</small>
                      </Card.Body>
                    </Card>
                  </Col>
                </Row>

                {appointments.length > 0 ? (
                  <Table responsive striped>
                    <thead>
                      <tr>
                        <th>ID</th>
                        <th>Name</th>
                        <th>Email</th>
                        <th>Phone</th>
                        <th>Service</th>
                        <th>Date</th>
                        <th>Time</th>
                        <th>Status</th>
                        <th>Actions</th>
                      </tr>
                    </thead>
                    <tbody>
                      {filteredData(appointments, searchTerm).map(appointment => (
                        <tr key={appointment._id}>
                          <td>#{appointment._id.slice(-6)}</td>
                          <td>{appointment.name}</td>
                          <td>{appointment.email}</td>
                          <td>{appointment.phone || 'N/A'}</td>
                          <td>
                            <div>
                              <strong>{appointment.service?.name || appointment.serviceName || 'N/A'}</strong>
                              {appointment.service?.price && (
                                <div><small className="text-muted">${appointment.service.price}</small></div>
                              )}
                            </div>
                          </td>
                          <td>{appointment.date ? new Date(appointment.date).toLocaleDateString() : new Date(appointment.createdAt).toLocaleDateString()}</td>
                          <td>{appointment.time || 'N/A'}</td>
                          <td>
                            <div className="d-flex align-items-center gap-2">
                              {getStatusBadge(appointment.status)}
                              <div className="dropdown">
                                <button
                                  className="btn btn-sm btn-outline-secondary dropdown-toggle"
                                  type="button"
                                  data-bs-toggle="dropdown"
                                  aria-expanded="false"
                                >
                                  Change
                                </button>
                                <ul className="dropdown-menu">
                                  <li><button className="dropdown-item" onClick={() => updateAppointmentStatus(appointment._id, 'pending')}>Pending</button></li>
                                  <li><button className="dropdown-item" onClick={() => updateAppointmentStatus(appointment._id, 'confirmed')}>Confirmed</button></li>
                                  <li><button className="dropdown-item" onClick={() => updateAppointmentStatus(appointment._id, 'completed')}>Completed</button></li>
                                  <li><button className="dropdown-item" onClick={() => updateAppointmentStatus(appointment._id, 'cancelled')}>Cancelled</button></li>
                                </ul>
                              </div>
                            </div>
                          </td>
                          <td>
                            <div className="btn-group" role="group">
                              <Button 
                                variant="outline-primary" 
                                size="sm" 
                                onClick={() => handleView('appointments', appointment)}
                                title="View Details"
                              >
                                <FaEye />
                              </Button>
                              <Button 
                                variant="outline-warning" 
                                size="sm" 
                                onClick={() => openEditModal('appointments', appointment)}
                                title="Edit Appointment"
                              >
                                <FaEdit />
                              </Button>
                              <Button 
                                variant="outline-danger" 
                                size="sm"
                                onClick={() => handleDelete('appointments', appointment._id)}
                                title="Delete Appointment"
                              >
                                <FaTrash />
                              </Button>
                            </div>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </Table>
                ) : (
                  renderEmptyState('appointments', appointments.length)
                )}
              </Card.Body>
            </Card>
          )}

          {activeTab === 'orders' && (
            <Card>
              <Card.Header className="d-flex justify-content-between align-items-center">
                <h5>Orders Management</h5>
                <div className="d-flex gap-2">
                  <Button variant="success" size="sm" onClick={() => fetchData(token)}>
                    <i className="fas fa-sync-alt me-1"></i>
                    Refresh
                  </Button>
                </div>
              </Card.Header>
              <Card.Body>
                {renderDataError('orders')}
                
                {/* Order Stats */}
                <Row className="mb-4">
                  <Col md={3}>
                    <Card className="text-center border-warning">
                      <Card.Body>
                        <h4 className="text-warning">{Array.isArray(orders) ? orders.filter(o => o.status === 'pending').length : 0}</h4>
                        <small>Pending Orders</small>
                      </Card.Body>
                    </Card>
                  </Col>
                  <Col md={3}>
                    <Card className="text-center border-primary">
                      <Card.Body>
                        <h4 className="text-primary">{Array.isArray(orders) ? orders.filter(o => o.status === 'processing').length : 0}</h4>
                        <small>Processing</small>
                      </Card.Body>
                    </Card>
                  </Col>
                  <Col md={3}>
                    <Card className="text-center border-info">
                      <Card.Body>
                        <h4 className="text-info">{Array.isArray(orders) ? orders.filter(o => o.status === 'shipped').length : 0}</h4>
                        <small>Shipped</small>
                      </Card.Body>
                    </Card>
                  </Col>
                  <Col md={3}>
                    <Card className="text-center border-success">
                      <Card.Body>
                        <h4 className="text-success">{Array.isArray(orders) ? orders.filter(o => o.status === 'delivered').length : 0}</h4>
                        <small>Delivered</small>
                      </Card.Body>
                    </Card>
                  </Col>
                </Row>

                {/* Total Revenue */}
                <Row className="mb-4">
                  <Col md={12}>
                    <Card className="text-center bg-light">
                      <Card.Body>
                        <h3 className="text-success">
                          ${Array.isArray(orders) ? orders.reduce((total, order) => total + (order.totalAmount || 0), 0).toFixed(2) : '0.00'}
                        </h3>
                        <small>Total Revenue from {Array.isArray(orders) ? orders.length : 0} Orders</small>
                      </Card.Body>
                    </Card>
                  </Col>
                </Row>

                {orders.length > 0 ? (
                  <Table responsive striped>
                    <thead>
                      <tr>
                        <th>Order ID</th>
                        <th>Customer</th>
                        <th>Items</th>
                        <th>Total</th>
                        <th>Status</th>
                        <th>Payment</th>
                        <th>Date</th>
                        <th>Actions</th>
                      </tr>
                    </thead>
                    <tbody>
                      {filteredData(orders, searchTerm).map(order => (
                        <tr key={order._id}>
                          <td>
                            <strong>#{order._id.slice(-6)}</strong>
                            {order.orderNumber && (
                              <div><small className="text-muted">#{order.orderNumber}</small></div>
                            )}
                          </td>
                          <td>
                            <div>
                              <strong>{order.user?.name || order.user || 'Guest'}</strong>
                              {order.user?.email && (
                                <div><small className="text-muted">{order.user.email}</small></div>
                              )}
                            </div>
                          </td>
                          <td>
                            <div>
                              {order.items && order.items.length > 0 ? (
                                <>
                                  <strong>{order.items.length} item(s)</strong>
                                  <div>
                                    {order.items.slice(0, 2).map((item, index) => (
                                      <small key={index} className="text-muted d-block">
                                        {item.product?.name || item.name} x{item.quantity}
                                      </small>
                                    ))}
                                    {order.items.length > 2 && (
                                      <small className="text-muted">+{order.items.length - 2} more...</small>
                                    )}
                                  </div>
                                </>
                              ) : (
                                <span className="text-muted">No items</span>
                              )}
                            </div>
                          </td>
                          <td>
                            <strong>${order.totalAmount}</strong>
                            {order.shippingCost && (
                              <div><small className="text-muted">+${order.shippingCost} shipping</small></div>
                            )}
                          </td>
                          <td>
                            <div className="d-flex align-items-center gap-2">
                              {getStatusBadge(order.status)}
                              <div className="dropdown">
                                <button
                                  className="btn btn-sm btn-outline-secondary dropdown-toggle"
                                  type="button"
                                  data-bs-toggle="dropdown"
                                  aria-expanded="false"
                                >
                                  Change
                                </button>
                                <ul className="dropdown-menu">
                                  <li><button className="dropdown-item" onClick={() => updateOrderStatus(order._id, 'pending')}>Pending</button></li>
                                  <li><button className="dropdown-item" onClick={() => updateOrderStatus(order._id, 'processing')}>Processing</button></li>
                                  <li><button className="dropdown-item" onClick={() => updateOrderStatus(order._id, 'shipped')}>Shipped</button></li>
                                  <li><button className="dropdown-item" onClick={() => updateOrderStatus(order._id, 'delivered')}>Delivered</button></li>
                                  <li><button className="dropdown-item" onClick={() => updateOrderStatus(order._id, 'cancelled')}>Cancelled</button></li>
                                </ul>
                              </div>
                            </div>
                          </td>
                          <td>{getStatusBadge(order.paymentStatus)}</td>
                          <td>
                            <div>
                              {new Date(order.createdAt).toLocaleDateString()}
                              <div><small className="text-muted">{new Date(order.createdAt).toLocaleTimeString()}</small></div>
                            </div>
                          </td>
                          <td>
                            <div className="btn-group" role="group">
                              <Button 
                                variant="outline-primary" 
                                size="sm" 
                                onClick={() => handleView('orders', order)}
                                title="View Order Details"
                              >
                                <FaEye />
                              </Button>
                              <Button 
                                variant="outline-warning" 
                                size="sm" 
                                onClick={() => openEditModal('orders', order)}
                                title="Edit Order"
                              >
                                <FaEdit />
                              </Button>
                              <Button 
                                variant="outline-danger" 
                                size="sm"
                                onClick={() => handleDelete('orders', order._id)}
                                title="Delete Order"
                              >
                                <FaTrash />
                              </Button>
                            </div>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </Table>
                ) : (
                  renderEmptyState('orders', orders.length)
                )}
              </Card.Body>
            </Card>
          )}

          {activeTab === 'contacts' && (
            <Card>
              <Card.Header>
                <h5>Contact Messages</h5>
              </Card.Header>
              <Card.Body>
                {renderDataError('contacts')}
                {contacts.length > 0 ? (
                  <Table responsive striped>
                    <thead>
                      <tr>
                        <th>Name</th>
                        <th>Email</th>
                        <th>Subject</th>
                        <th>Message</th>
                        <th>Date</th>
                        <th>Actions</th>
                      </tr>
                    </thead>
                    <tbody>
                      {filteredData(contacts, searchTerm).map(contact => (
                        <tr key={contact._id}>
                          <td>{contact.name}</td>
                          <td>{contact.email}</td>
                          <td>{contact.subject}</td>
                          <td>{contact.message?.substring(0, 50)}...</td>
                          <td>{new Date(contact.createdAt).toLocaleDateString()}</td>
                          <td>
                            <Button 
                              variant="outline-primary" 
                              size="sm" 
                              className="me-2"
                              onClick={() => handleView('contacts', contact)}
                            >
                              <FaEye />
                            </Button>
                            <Button 
                              variant="outline-danger" 
                              size="sm"
                              onClick={() => handleDelete('contacts', contact._id)}
                            >
                              <FaTrash />
                            </Button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </Table>
                ) : (
                  renderEmptyState('contacts', contacts.length)
                )}
              </Card.Body>
            </Card>
          )}
        </Container>
      </div>

      {/* Modal for Add/Edit/View */}
      <Modal show={showModal} onHide={() => setShowModal(false)} size="lg">
        <Modal.Header closeButton>
          <Modal.Title>
            {modalType === 'add' ? `Add ${activeTab.slice(0, -1)}` : 
             modalType === 'edit' ? `Edit ${activeTab.slice(0, -1)}` : 
             `View ${activeTab.slice(0, -1)}`}
          </Modal.Title>
        </Modal.Header>
        <Modal.Body>
          {modalType === 'view' ? (
            <div>
              {Object.entries(modalData).map(([key, value]) => (
                <div key={key} className="mb-2">
                  <strong>{key}:</strong> {typeof value === 'object' ? JSON.stringify(value) : String(value)}
                </div>
              ))}
            </div>
          ) : (
            <Form onSubmit={handleModalSubmit}>
              {activeTab === 'services' && (
                <>
                  <Form.Group className="mb-3">
                    <Form.Label>Name</Form.Label>
                    <Form.Control
                      name="name"
                      defaultValue={modalData.name || ''}
                      required
                    />
                  </Form.Group>
                  <Form.Group className="mb-3">
                    <Form.Label>Description</Form.Label>
                    <Form.Control
                      as="textarea"
                      name="description"
                      defaultValue={modalData.description || ''}
                      rows={3}
                      required
                    />
                  </Form.Group>
                  <Form.Group className="mb-3">
                    <Form.Label>Price</Form.Label>
                    <Form.Control
                      type="number"
                      name="price"
                      defaultValue={modalData.price || ''}
                      step="0.01"
                      required
                    />
                  </Form.Group>
                  <Form.Group className="mb-3">
                    <Form.Label>Duration (minutes)</Form.Label>
                    <Form.Control
                      type="number"
                      name="duration"
                      defaultValue={modalData.duration || ''}
                      required
                    />
                  </Form.Group>
                </>
              )}
              
              {activeTab === 'products' && (
                <>
                  <Form.Group className="mb-3">
                    <Form.Label>Name</Form.Label>
                    <Form.Control
                      name="name"
                      defaultValue={modalData.name || ''}
                      required
                    />
                  </Form.Group>
                  <Form.Group className="mb-3">
                    <Form.Label>Description</Form.Label>
                    <Form.Control
                      as="textarea"
                      name="description"
                      defaultValue={modalData.description || ''}
                      rows={3}
                      required
                    />
                  </Form.Group>
                  <Form.Group className="mb-3">
                    <Form.Label>Price</Form.Label>
                    <Form.Control
                      type="number"
                      name="price"
                      defaultValue={modalData.price || ''}
                      step="0.01"
                      required
                    />
                  </Form.Group>
                  <Form.Group className="mb-3">
                    <Form.Label>Category</Form.Label>
                    <Form.Control
                      name="category"
                      defaultValue={modalData.category || ''}
                      required
                    />
                  </Form.Group>
                </>
              )}

              {activeTab === 'appointments' && (
                <>
                  <Form.Group className="mb-3">
                    <Form.Label>Name</Form.Label>
                    <Form.Control
                      name="name"
                      defaultValue={modalData.name || ''}
                      required
                    />
                  </Form.Group>
                  <Form.Group className="mb-3">
                    <Form.Label>Email</Form.Label>
                    <Form.Control
                      type="email"
                      name="email"
                      defaultValue={modalData.email || ''}
                      required
                    />
                  </Form.Group>
                  <Form.Group className="mb-3">
                    <Form.Label>Phone</Form.Label>
                    <Form.Control
                      name="phone"
                      defaultValue={modalData.phone || ''}
                    />
                  </Form.Group>
                  <Form.Group className="mb-3">
                    <Form.Label>Service</Form.Label>
                    <Form.Select
                      name="service"
                      defaultValue={modalData.service?._id || modalData.service || ''}
                      required
                    >
                      <option value="">Select a service</option>
                      {services.map(service => (
                        <option key={service._id} value={service._id}>
                          {service.name} - ${service.price}
                        </option>
                      ))}
                    </Form.Select>
                  </Form.Group>
                  <Form.Group className="mb-3">
                    <Form.Label>Date</Form.Label>
                    <Form.Control
                      type="date"
                      name="date"
                      defaultValue={modalData.date ? new Date(modalData.date).toISOString().split('T')[0] : ''}
                      required
                    />
                  </Form.Group>
                  <Form.Group className="mb-3">
                    <Form.Label>Time</Form.Label>
                    <Form.Control
                      type="time"
                      name="time"
                      defaultValue={modalData.time || ''}
                      required
                    />
                  </Form.Group>
                  <Form.Group className="mb-3">
                    <Form.Label>Status</Form.Label>
                    <Form.Select
                      name="status"
                      defaultValue={modalData.status || 'pending'}
                    >
                      <option value="pending">Pending</option>
                      <option value="confirmed">Confirmed</option>
                      <option value="completed">Completed</option>
                      <option value="cancelled">Cancelled</option>
                    </Form.Select>
                  </Form.Group>
                  <Form.Group className="mb-3">
                    <Form.Label>Notes</Form.Label>
                    <Form.Control
                      as="textarea"
                      name="notes"
                      defaultValue={modalData.notes || ''}
                      rows={3}
                      placeholder="Any special notes or requirements..."
                    />
                  </Form.Group>
                </>
              )}

              {activeTab === 'orders' && (
                <>
                  <Form.Group className="mb-3">
                    <Form.Label>Order Status</Form.Label>
                    <Form.Select
                      name="status"
                      defaultValue={modalData.status || 'pending'}
                    >
                      <option value="pending">Pending</option>
                      <option value="processing">Processing</option>
                      <option value="shipped">Shipped</option>
                      <option value="delivered">Delivered</option>
                      <option value="cancelled">Cancelled</option>
                    </Form.Select>
                  </Form.Group>
                  <Form.Group className="mb-3">
                    <Form.Label>Payment Status</Form.Label>
                    <Form.Select
                      name="paymentStatus"
                      defaultValue={modalData.paymentStatus || 'pending'}
                    >
                      <option value="pending">Pending</option>
                      <option value="completed">Completed</option>
                      <option value="failed">Failed</option>
                      <option value="refunded">Refunded</option>
                    </Form.Select>
                  </Form.Group>
                  <Form.Group className="mb-3">
                    <Form.Label>Tracking Number</Form.Label>
                    <Form.Control
                      name="trackingNumber"
                      defaultValue={modalData.trackingNumber || ''}
                      placeholder="Enter tracking number if shipped"
                    />
                  </Form.Group>
                  <Form.Group className="mb-3">
                    <Form.Label>Notes</Form.Label>
                    <Form.Control
                      as="textarea"
                      name="notes"
                      defaultValue={modalData.notes || ''}
                      rows={3}
                      placeholder="Internal notes about this order..."
                    />
                  </Form.Group>
                </>
              )}

              {modalType !== 'view' && (
                <div className="d-flex justify-content-end gap-2">
                  <Button variant="secondary" onClick={() => setShowModal(false)}>
                    Cancel
                  </Button>
                  <Button variant="primary" type="submit" disabled={modalLoading}>
                    {modalLoading ? (
                      <>
                        <Spinner animation="border" size="sm" className="me-2" />
                        {modalType === 'add' ? 'Adding...' : 'Updating...'}
                      </>
                    ) : (
                      modalType === 'add' ? 'Add' : 'Update'
                    )}
                  </Button>
                </div>
              )}
            </Form>
          )}
        </Modal.Body>
      </Modal>
    </div>
  );
};

export default AdminDashboard;
