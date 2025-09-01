import React, { useState, useEffect } from 'react';
import { Container, Row, Col, Card, Table, Button, Badge, Form, Alert, Spinner, Modal } from 'react-bootstrap';
import { 
  FaUsers, 
  FaEdit, 
  FaTrash, 
  FaEye, 
  FaUserShield, 
  FaUserCheck,
  FaSearch,
  FaFilter,
  FaPlus,
  FaDownload
} from 'react-icons/fa';
import Sidebar from '../components/Sidebar';

const AdminCustomers = () => {
  const [user, setUser] = useState(null);
  const [token, setToken] = useState('');
  const [customers, setCustomers] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [filterRole, setFilterRole] = useState('all');
  const [showModal, setShowModal] = useState(false);
  const [modalType, setModalType] = useState('view');
  const [selectedCustomer, setSelectedCustomer] = useState(null);
  const [customerStats, setCustomerStats] = useState({
    total: 0,
    active: 0,
    admins: 0,
    newThisMonth: 0
  });

  useEffect(() => {
    const savedToken = localStorage.getItem('adminToken');
    const savedUser = localStorage.getItem('user');
    if (savedToken && savedUser) {
      setToken(savedToken);
      setUser(JSON.parse(savedUser));
      fetchCustomers(savedToken);
    } else {
      window.location.href = '/admin';
    }
  }, []);

  const fetchCustomers = async (authToken) => {
    setLoading(true);
    setError('');
    
    try {
      const response = await fetch('http://localhost:3001/api/auth/users', {
        headers: { 'Authorization': `Bearer ${authToken}` }
      });
      
      if (response.ok) {
        const data = await response.json();
        setCustomers(data);
        
        // Calculate stats
        const total = data.length;
        const active = data.filter(customer => customer.isActive !== false).length;
        const admins = data.filter(customer => customer.role === 'admin').length;
        const newThisMonth = data.filter(customer => {
          const created = new Date(customer.createdAt);
          const now = new Date();
          return created.getMonth() === now.getMonth() && created.getFullYear() === now.getFullYear();
        }).length;
        
        setCustomerStats({ total, active, admins, newThisMonth });
      } else {
        setError('Failed to fetch customers');
      }
    } catch (err) {
      setError('Network error: ' + err.message);
      console.error('Customers fetch error:', err);
    } finally {
      setLoading(false);
    }
  };

  const toggleSidebar = () => {
    setSidebarOpen(!sidebarOpen);
  };

  const handleLogout = () => {
    localStorage.removeItem('adminToken');
    localStorage.removeItem('user');
    window.location.href = '/admin';
  };

  const handleView = (customer) => {
    setSelectedCustomer(customer);
    setModalType('view');
    setShowModal(true);
  };

  const handleEdit = (customer) => {
    setSelectedCustomer(customer);
    setModalType('edit');
    setShowModal(true);
  };

  const handleDelete = async (customerId) => {
    if (!window.confirm('Are you sure you want to delete this customer?')) {
      return;
    }

    try {
      const response = await fetch(`http://localhost:3001/api/auth/users/${customerId}`, {
        method: 'DELETE',
        headers: { 'Authorization': `Bearer ${token}` }
      });
      
      if (response.ok) {
        fetchCustomers(token);
        alert('Customer deleted successfully');
      } else {
        alert('Failed to delete customer');
      }
    } catch (err) {
      alert('Network error: ' + err.message);
    }
  };

  const toggleUserRole = async (customerId, currentRole) => {
    const newRole = currentRole === 'admin' ? 'user' : 'admin';
    
    try {
      const response = await fetch(`http://localhost:3001/api/auth/users/${customerId}/role`, {
        method: 'PATCH',
        headers: { 
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({ role: newRole })
      });
      
      if (response.ok) {
        fetchCustomers(token);
        alert(`User role updated to ${newRole}`);
      } else {
        alert('Failed to update user role');
      }
    } catch (err) {
      alert('Network error: ' + err.message);
    }
  };

  const exportCustomers = () => {
    const csvContent = "data:text/csv;charset=utf-8," 
      + "Name,Email,Role,Created Date,Status\n"
      + customers.map(customer => 
          `${customer.name},${customer.email},${customer.role},${new Date(customer.createdAt).toLocaleDateString()},${customer.isActive !== false ? 'Active' : 'Inactive'}`
        ).join("\n");
    
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement("a");
    link.setAttribute("href", encodedUri);
    link.setAttribute("download", "customers.csv");
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const filteredCustomers = customers.filter(customer => {
    const matchesSearch = customer.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         customer.email.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesRole = filterRole === 'all' || customer.role === filterRole;
    return matchesSearch && matchesRole;
  });

  const getRoleBadge = (role) => {
    return role === 'admin' ? 
      <Badge bg="danger"><FaUserShield className="me-1" />Admin</Badge> :
      <Badge bg="primary"><FaUserCheck className="me-1" />User</Badge>;
  };

  const getStatusBadge = (isActive) => {
    return isActive !== false ? 
      <Badge bg="success">Active</Badge> : 
      <Badge bg="secondary">Inactive</Badge>;
  };

  if (!token) {
    return (
      <div className="d-flex justify-content-center align-items-center" style={{ minHeight: '100vh' }}>
        <Alert variant="warning">Please login as admin to view customers.</Alert>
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
              <FaUsers />
            </Button>
            <h2>Customer Management</h2>
          </div>
          <div className="header-right">
            <Button variant="success" onClick={exportCustomers} className="me-2">
              <FaDownload className="me-1" />Export
            </Button>
          </div>
        </div>

        <Container fluid className="dashboard-content">
          {error && <Alert variant="danger">{error}</Alert>}
          
          {/* Stats Cards */}
          <Row className="mb-4">
            <Col md={3} className="mb-3">
              <Card className="stat-card">
                <Card.Body>
                  <div className="stat-content">
                    <div className="stat-icon customers">
                      <FaUsers />
                    </div>
                    <div className="stat-details">
                      <h3>{customerStats.total}</h3>
                      <p>Total Customers</p>
                    </div>
                  </div>
                </Card.Body>
              </Card>
            </Col>
            <Col md={3} className="mb-3">
              <Card className="stat-card">
                <Card.Body>
                  <div className="stat-content">
                    <div className="stat-icon active">
                      <FaUserCheck />
                    </div>
                    <div className="stat-details">
                      <h3>{customerStats.active}</h3>
                      <p>Active Users</p>
                    </div>
                  </div>
                </Card.Body>
              </Card>
            </Col>
            <Col md={3} className="mb-3">
              <Card className="stat-card">
                <Card.Body>
                  <div className="stat-content">
                    <div className="stat-icon admins">
                      <FaUserShield />
                    </div>
                    <div className="stat-details">
                      <h3>{customerStats.admins}</h3>
                      <p>Admin Users</p>
                    </div>
                  </div>
                </Card.Body>
              </Card>
            </Col>
            <Col md={3} className="mb-3">
              <Card className="stat-card">
                <Card.Body>
                  <div className="stat-content">
                    <div className="stat-icon new">
                      <FaPlus />
                    </div>
                    <div className="stat-details">
                      <h3>{customerStats.newThisMonth}</h3>
                      <p>New This Month</p>
                    </div>
                  </div>
                </Card.Body>
              </Card>
            </Col>
          </Row>

          {/* Filters */}
          <Card className="mb-4">
            <Card.Body>
              <Row>
                <Col md={6}>
                  <Form.Group>
                    <Form.Label>Search Customers</Form.Label>
                    <div className="position-relative">
                      <FaSearch className="position-absolute" style={{ left: '10px', top: '50%', transform: 'translateY(-50%)', color: '#6c757d' }} />
                      <Form.Control
                        type="text"
                        placeholder="Search by name or email..."
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                        style={{ paddingLeft: '35px' }}
                      />
                    </div>
                  </Form.Group>
                </Col>
                <Col md={6}>
                  <Form.Group>
                    <Form.Label>Filter by Role</Form.Label>
                    <Form.Select value={filterRole} onChange={(e) => setFilterRole(e.target.value)}>
                      <option value="all">All Roles</option>
                      <option value="user">Users</option>
                      <option value="admin">Admins</option>
                    </Form.Select>
                  </Form.Group>
                </Col>
              </Row>
            </Card.Body>
          </Card>

          {/* Customers Table */}
          <Card>
            <Card.Header>
              <h5>Customers ({filteredCustomers.length})</h5>
            </Card.Header>
            <Card.Body>
              {loading ? (
                <div className="text-center py-4">
                  <Spinner animation="border" variant="primary" />
                  <p className="mt-2">Loading customers...</p>
                </div>
              ) : (
                <Table responsive striped hover>
                  <thead>
                    <tr>
                      <th>Name</th>
                      <th>Email</th>
                      <th>Role</th>
                      <th>Status</th>
                      <th>Created Date</th>
                      <th>Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filteredCustomers.map(customer => (
                      <tr key={customer._id}>
                        <td>{customer.name}</td>
                        <td>{customer.email}</td>
                        <td>{getRoleBadge(customer.role)}</td>
                        <td>{getStatusBadge(customer.isActive)}</td>
                        <td>{new Date(customer.createdAt).toLocaleDateString()}</td>
                        <td>
                          <Button 
                            variant="outline-primary" 
                            size="sm" 
                            className="me-2"
                            onClick={() => handleView(customer)}
                          >
                            <FaEye />
                          </Button>
                          <Button 
                            variant={customer.role === 'admin' ? 'outline-warning' : 'outline-success'}
                            size="sm" 
                            className="me-2"
                            onClick={() => toggleUserRole(customer._id, customer.role)}
                            title={customer.role === 'admin' ? 'Demote to User' : 'Promote to Admin'}
                          >
                            <FaUserShield />
                          </Button>
                          <Button 
                            variant="outline-danger" 
                            size="sm"
                            onClick={() => handleDelete(customer._id)}
                          >
                            <FaTrash />
                          </Button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </Table>
              )}
              
              {!loading && filteredCustomers.length === 0 && (
                <div className="text-center py-4">
                  <p className="text-muted">No customers found matching your criteria.</p>
                </div>
              )}
            </Card.Body>
          </Card>
        </Container>
      </div>

      {/* Customer Details Modal */}
      <Modal show={showModal} onHide={() => setShowModal(false)} size="lg">
        <Modal.Header closeButton>
          <Modal.Title>Customer Details</Modal.Title>
        </Modal.Header>
        <Modal.Body>
          {selectedCustomer && (
            <Row>
              <Col md={6}>
                <Card>
                  <Card.Header>Basic Information</Card.Header>
                  <Card.Body>
                    <p><strong>Name:</strong> {selectedCustomer.name}</p>
                    <p><strong>Email:</strong> {selectedCustomer.email}</p>
                    <p><strong>Role:</strong> {getRoleBadge(selectedCustomer.role)}</p>
                    <p><strong>Status:</strong> {getStatusBadge(selectedCustomer.isActive)}</p>
                    <p><strong>Member Since:</strong> {new Date(selectedCustomer.createdAt).toLocaleDateString()}</p>
                  </Card.Body>
                </Card>
              </Col>
              <Col md={6}>
                <Card>
                  <Card.Header>Profile Information</Card.Header>
                  <Card.Body>
                    <p><strong>Phone:</strong> {selectedCustomer.phone || 'Not provided'}</p>
                    <p><strong>Address:</strong> {selectedCustomer.address || 'Not provided'}</p>
                    <p><strong>Preferences:</strong> {selectedCustomer.preferences?.join(', ') || 'None set'}</p>
                    <p><strong>Last Login:</strong> {selectedCustomer.lastLogin ? new Date(selectedCustomer.lastLogin).toLocaleDateString() : 'Never'}</p>
                  </Card.Body>
                </Card>
              </Col>
            </Row>
          )}
        </Modal.Body>
        <Modal.Footer>
          <Button variant="secondary" onClick={() => setShowModal(false)}>
            Close
          </Button>
        </Modal.Footer>
      </Modal>
    </div>
  );
};

export default AdminCustomers;
