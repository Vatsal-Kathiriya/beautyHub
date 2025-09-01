import React, { useState, useEffect } from 'react';
import { Container, Row, Col, Card, Form, Button, Alert, Badge } from 'react-bootstrap';
import { 
  FaCog, 
  FaSave, 
  FaBell, 
  FaEnvelope, 
  FaShieldAlt, 
  FaPalette,
  FaDatabase,
  FaUsers,
  FaLock
} from 'react-icons/fa';
import Sidebar from '../components/Sidebar';

const AdminSettings = () => {
  const [user, setUser] = useState(null);
  const [token, setToken] = useState('');
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState('');
  const [messageType, setMessageType] = useState('');
  
  const [settings, setSettings] = useState({
    // General Settings
    siteName: 'BeautyHub',
    siteDescription: 'Premium Beauty & Wellness Services',
    contactEmail: 'admin@beautyhub.com',
    contactPhone: '+1-234-567-8900',
    
    // Business Settings
    businessHours: {
      monday: '9:00 AM - 8:00 PM',
      tuesday: '9:00 AM - 8:00 PM',
      wednesday: '9:00 AM - 8:00 PM',
      thursday: '9:00 AM - 8:00 PM',
      friday: '9:00 AM - 8:00 PM',
      saturday: '10:00 AM - 6:00 PM',
      sunday: 'Closed'
    },
    
    // Notification Settings
    emailNotifications: true,
    smsNotifications: false,
    pushNotifications: true,
    appointmentReminders: true,
    
    // Security Settings
    sessionTimeout: 30,
    passwordMinLength: 6,
    requireTwoFactor: false,
    maxLoginAttempts: 5,
    
    // Appearance Settings
    theme: 'light',
    primaryColor: '#007bff',
    secondaryColor: '#6c757d',
    logoUrl: '',
    
    // Service Settings
    defaultAppointmentDuration: 60,
    advanceBookingDays: 30,
    cancellationPolicy: '24 hours notice required',
    taxRate: 8.5,
    currency: 'USD'
  });

  useEffect(() => {
    const savedToken = localStorage.getItem('adminToken');
    const savedUser = localStorage.getItem('user');
    if (savedToken && savedUser) {
      setToken(savedToken);
      setUser(JSON.parse(savedUser));
      loadSettings();
    } else {
      window.location.href = '/admin';
    }
  }, []);

  const loadSettings = () => {
    // Load settings from localStorage or API
    const savedSettings = localStorage.getItem('adminSettings');
    if (savedSettings) {
      setSettings(JSON.parse(savedSettings));
    }
  };

  const handleInputChange = (section, field, value) => {
    if (section) {
      setSettings(prev => ({
        ...prev,
        [section]: {
          ...prev[section],
          [field]: value
        }
      }));
    } else {
      setSettings(prev => ({
        ...prev,
        [field]: value
      }));
    }
  };

  const handleSave = async () => {
    setLoading(true);
    setMessage('');
    
    try {
      // Save to localStorage (you can replace with API call)
      localStorage.setItem('adminSettings', JSON.stringify(settings));
      
      // Simulate API call
      await new Promise(resolve => setTimeout(resolve, 1000));
      
      setMessage('Settings saved successfully!');
      setMessageType('success');
    } catch (error) {
      setMessage('Failed to save settings: ' + error.message);
      setMessageType('danger');
    } finally {
      setLoading(false);
    }
  };

  const resetToDefaults = () => {
    if (window.confirm('Are you sure you want to reset all settings to defaults?')) {
      localStorage.removeItem('adminSettings');
      loadSettings();
      setMessage('Settings reset to defaults');
      setMessageType('info');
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

  if (!token) {
    return (
      <div className="d-flex justify-content-center align-items-center" style={{ minHeight: '100vh' }}>
        <Alert variant="warning">Please login as admin to access settings.</Alert>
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
              <FaCog />
            </Button>
            <h2>System Settings</h2>
          </div>
          <div className="header-right">
            <Button variant="success" onClick={handleSave} disabled={loading} className="me-2">
              <FaSave className="me-1" />
              {loading ? 'Saving...' : 'Save Settings'}
            </Button>
            <Button variant="outline-secondary" onClick={resetToDefaults}>
              Reset to Defaults
            </Button>
          </div>
        </div>

        <Container fluid className="dashboard-content">
          {message && (
            <Alert variant={messageType} onClose={() => setMessage('')} dismissible>
              {message}
            </Alert>
          )}

          <Row>
            {/* General Settings */}
            <Col md={6} className="mb-4">
              <Card>
                <Card.Header>
                  <h5><FaCog className="me-2" />General Settings</h5>
                </Card.Header>
                <Card.Body>
                  <Form.Group className="mb-3">
                    <Form.Label>Site Name</Form.Label>
                    <Form.Control
                      type="text"
                      value={settings.siteName}
                      onChange={(e) => handleInputChange(null, 'siteName', e.target.value)}
                    />
                  </Form.Group>
                  <Form.Group className="mb-3">
                    <Form.Label>Site Description</Form.Label>
                    <Form.Control
                      as="textarea"
                      rows={3}
                      value={settings.siteDescription}
                      onChange={(e) => handleInputChange(null, 'siteDescription', e.target.value)}
                    />
                  </Form.Group>
                  <Form.Group className="mb-3">
                    <Form.Label>Contact Email</Form.Label>
                    <Form.Control
                      type="email"
                      value={settings.contactEmail}
                      onChange={(e) => handleInputChange(null, 'contactEmail', e.target.value)}
                    />
                  </Form.Group>
                  <Form.Group className="mb-3">
                    <Form.Label>Contact Phone</Form.Label>
                    <Form.Control
                      type="tel"
                      value={settings.contactPhone}
                      onChange={(e) => handleInputChange(null, 'contactPhone', e.target.value)}
                    />
                  </Form.Group>
                </Card.Body>
              </Card>
            </Col>

            {/* Notification Settings */}
            <Col md={6} className="mb-4">
              <Card>
                <Card.Header>
                  <h5><FaBell className="me-2" />Notification Settings</h5>
                </Card.Header>
                <Card.Body>
                  <Form.Group className="mb-3">
                    <Form.Check
                      type="switch"
                      label="Email Notifications"
                      checked={settings.emailNotifications}
                      onChange={(e) => handleInputChange(null, 'emailNotifications', e.target.checked)}
                    />
                  </Form.Group>
                  <Form.Group className="mb-3">
                    <Form.Check
                      type="switch"
                      label="SMS Notifications"
                      checked={settings.smsNotifications}
                      onChange={(e) => handleInputChange(null, 'smsNotifications', e.target.checked)}
                    />
                  </Form.Group>
                  <Form.Group className="mb-3">
                    <Form.Check
                      type="switch"
                      label="Push Notifications"
                      checked={settings.pushNotifications}
                      onChange={(e) => handleInputChange(null, 'pushNotifications', e.target.checked)}
                    />
                  </Form.Group>
                  <Form.Group className="mb-3">
                    <Form.Check
                      type="switch"
                      label="Appointment Reminders"
                      checked={settings.appointmentReminders}
                      onChange={(e) => handleInputChange(null, 'appointmentReminders', e.target.checked)}
                    />
                  </Form.Group>
                </Card.Body>
              </Card>
            </Col>

            {/* Security Settings */}
            <Col md={6} className="mb-4">
              <Card>
                <Card.Header>
                  <h5><FaShieldAlt className="me-2" />Security Settings</h5>
                </Card.Header>
                <Card.Body>
                  <Form.Group className="mb-3">
                    <Form.Label>Session Timeout (minutes)</Form.Label>
                    <Form.Control
                      type="number"
                      value={settings.sessionTimeout}
                      onChange={(e) => handleInputChange(null, 'sessionTimeout', parseInt(e.target.value))}
                    />
                  </Form.Group>
                  <Form.Group className="mb-3">
                    <Form.Label>Minimum Password Length</Form.Label>
                    <Form.Control
                      type="number"
                      value={settings.passwordMinLength}
                      onChange={(e) => handleInputChange(null, 'passwordMinLength', parseInt(e.target.value))}
                    />
                  </Form.Group>
                  <Form.Group className="mb-3">
                    <Form.Check
                      type="switch"
                      label="Require Two-Factor Authentication"
                      checked={settings.requireTwoFactor}
                      onChange={(e) => handleInputChange(null, 'requireTwoFactor', e.target.checked)}
                    />
                  </Form.Group>
                  <Form.Group className="mb-3">
                    <Form.Label>Max Login Attempts</Form.Label>
                    <Form.Control
                      type="number"
                      value={settings.maxLoginAttempts}
                      onChange={(e) => handleInputChange(null, 'maxLoginAttempts', parseInt(e.target.value))}
                    />
                  </Form.Group>
                </Card.Body>
              </Card>
            </Col>

            {/* Appearance Settings */}
            <Col md={6} className="mb-4">
              <Card>
                <Card.Header>
                  <h5><FaPalette className="me-2" />Appearance Settings</h5>
                </Card.Header>
                <Card.Body>
                  <Form.Group className="mb-3">
                    <Form.Label>Theme</Form.Label>
                    <Form.Select
                      value={settings.theme}
                      onChange={(e) => handleInputChange(null, 'theme', e.target.value)}
                    >
                      <option value="light">Light</option>
                      <option value="dark">Dark</option>
                      <option value="auto">Auto</option>
                    </Form.Select>
                  </Form.Group>
                  <Form.Group className="mb-3">
                    <Form.Label>Primary Color</Form.Label>
                    <Form.Control
                      type="color"
                      value={settings.primaryColor}
                      onChange={(e) => handleInputChange(null, 'primaryColor', e.target.value)}
                    />
                  </Form.Group>
                  <Form.Group className="mb-3">
                    <Form.Label>Secondary Color</Form.Label>
                    <Form.Control
                      type="color"
                      value={settings.secondaryColor}
                      onChange={(e) => handleInputChange(null, 'secondaryColor', e.target.value)}
                    />
                  </Form.Group>
                  <Form.Group className="mb-3">
                    <Form.Label>Logo URL</Form.Label>
                    <Form.Control
                      type="url"
                      value={settings.logoUrl}
                      onChange={(e) => handleInputChange(null, 'logoUrl', e.target.value)}
                      placeholder="https://example.com/logo.png"
                    />
                  </Form.Group>
                </Card.Body>
              </Card>
            </Col>

            {/* Business Hours */}
            <Col md={6} className="mb-4">
              <Card>
                <Card.Header>
                  <h5><FaUsers className="me-2" />Business Hours</h5>
                </Card.Header>
                <Card.Body>
                  {Object.entries(settings.businessHours).map(([day, hours]) => (
                    <Form.Group key={day} className="mb-3">
                      <Form.Label>{day.charAt(0).toUpperCase() + day.slice(1)}</Form.Label>
                      <Form.Control
                        type="text"
                        value={hours}
                        onChange={(e) => handleInputChange('businessHours', day, e.target.value)}
                        placeholder="9:00 AM - 5:00 PM or Closed"
                      />
                    </Form.Group>
                  ))}
                </Card.Body>
              </Card>
            </Col>

            {/* Service Settings */}
            <Col md={6} className="mb-4">
              <Card>
                <Card.Header>
                  <h5><FaDatabase className="me-2" />Service Settings</h5>
                </Card.Header>
                <Card.Body>
                  <Form.Group className="mb-3">
                    <Form.Label>Default Appointment Duration (minutes)</Form.Label>
                    <Form.Control
                      type="number"
                      value={settings.defaultAppointmentDuration}
                      onChange={(e) => handleInputChange(null, 'defaultAppointmentDuration', parseInt(e.target.value))}
                    />
                  </Form.Group>
                  <Form.Group className="mb-3">
                    <Form.Label>Advance Booking Days</Form.Label>
                    <Form.Control
                      type="number"
                      value={settings.advanceBookingDays}
                      onChange={(e) => handleInputChange(null, 'advanceBookingDays', parseInt(e.target.value))}
                    />
                  </Form.Group>
                  <Form.Group className="mb-3">
                    <Form.Label>Cancellation Policy</Form.Label>
                    <Form.Control
                      as="textarea"
                      rows={2}
                      value={settings.cancellationPolicy}
                      onChange={(e) => handleInputChange(null, 'cancellationPolicy', e.target.value)}
                    />
                  </Form.Group>
                  <Form.Group className="mb-3">
                    <Form.Label>Tax Rate (%)</Form.Label>
                    <Form.Control
                      type="number"
                      step="0.1"
                      value={settings.taxRate}
                      onChange={(e) => handleInputChange(null, 'taxRate', parseFloat(e.target.value))}
                    />
                  </Form.Group>
                  <Form.Group className="mb-3">
                    <Form.Label>Currency</Form.Label>
                    <Form.Select
                      value={settings.currency}
                      onChange={(e) => handleInputChange(null, 'currency', e.target.value)}
                    >
                      <option value="USD">USD ($)</option>
                      <option value="EUR">EUR (€)</option>
                      <option value="GBP">GBP (£)</option>
                      <option value="CAD">CAD (C$)</option>
                    </Form.Select>
                  </Form.Group>
                </Card.Body>
              </Card>
            </Col>
          </Row>

          {/* System Information */}
          <Row>
            <Col md={12}>
              <Card>
                <Card.Header>
                  <h5><FaDatabase className="me-2" />System Information</h5>
                </Card.Header>
                <Card.Body>
                  <Row>
                    <Col md={3}>
                      <Card className="text-center">
                        <Card.Body>
                          <h6>Application Version</h6>
                          <Badge bg="primary">1.0.0</Badge>
                        </Card.Body>
                      </Card>
                    </Col>
                    <Col md={3}>
                      <Card className="text-center">
                        <Card.Body>
                          <h6>Database Status</h6>
                          <Badge bg="success">Connected</Badge>
                        </Card.Body>
                      </Card>
                    </Col>
                    <Col md={3}>
                      <Card className="text-center">
                        <Card.Body>
                          <h6>Server Status</h6>
                          <Badge bg="success">Online</Badge>
                        </Card.Body>
                      </Card>
                    </Col>
                    <Col md={3}>
                      <Card className="text-center">
                        <Card.Body>
                          <h6>Last Backup</h6>
                          <Badge bg="info">2 hours ago</Badge>
                        </Card.Body>
                      </Card>
                    </Col>
                  </Row>
                </Card.Body>
              </Card>
            </Col>
          </Row>
        </Container>
      </div>
    </div>
  );
};

export default AdminSettings;
