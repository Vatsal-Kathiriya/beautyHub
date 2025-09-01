import React, { useState, useEffect } from 'react';
import { Container, Row, Col, Card, Button, Form, Alert, Spinner, Table } from 'react-bootstrap';
import { 
  FaChartLine, 
  FaChartBar, 
  FaChartPie, 
  FaCalendarAlt, 
  FaDownload,
  FaDollarSign,
  FaTrendingUp,
  FaUsers
} from 'react-icons/fa';
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  BarChart,
  Bar,
  PieChart,
  Pie,
  Cell,
  ResponsiveContainer,
  AreaChart,
  Area
} from 'recharts';
import Sidebar from '../components/Sidebar';

const AdminAnalytics = () => {
  const [user, setUser] = useState(null);
  const [token, setToken] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [analytics, setAnalytics] = useState({
    revenue: [],
    appointments: [],
    services: [],
    customers: []
  });
  const [dateRange, setDateRange] = useState('week');
  const [totalStats, setTotalStats] = useState({
    totalRevenue: 0,
    totalAppointments: 0,
    totalCustomers: 0,
    avgOrderValue: 0
  });

  // Check for admin token
  useEffect(() => {
    const savedToken = localStorage.getItem('adminToken');
    const savedUser = localStorage.getItem('user');
    if (savedToken && savedUser) {
      setToken(savedToken);
      setUser(JSON.parse(savedUser));
      fetchAnalytics(savedToken);
    } else {
      window.location.href = '/admin';
    }
  }, []);

  const fetchAnalytics = async (authToken) => {
    setLoading(true);
    setError('');
    
    try {
      // Fetch dashboard stats
      const statsResponse = await fetch('http://localhost:3001/api/dashboard/stats', {
        headers: { 'Authorization': `Bearer ${authToken}` }
      });
      
      if (statsResponse.ok) {
        const statsData = await statsResponse.json();
        setTotalStats({
          totalRevenue: statsData.overview.totalRevenue || 0,
          totalAppointments: statsData.appointments.total || 0,
          totalCustomers: statsData.overview.totalUsers || 0,
          avgOrderValue: statsData.orders.revenue > 0 ? (statsData.orders.revenue / Math.max(statsData.orders.today, 1)) : 0
        });
      }

      // Fetch revenue analytics
      const revenueResponse = await fetch(`http://localhost:3001/api/dashboard/revenue?period=${dateRange}`, {
        headers: { 'Authorization': `Bearer ${authToken}` }
      });
      
      if (revenueResponse.ok) {
        const revenueData = await revenueResponse.json();
        setAnalytics(prev => ({ ...prev, revenue: revenueData.orderRevenue || [] }));
      }

      // Fetch popular services
      const servicesResponse = await fetch('http://localhost:3001/api/dashboard/popular-services', {
        headers: { 'Authorization': `Bearer ${authToken}` }
      });
      
      if (servicesResponse.ok) {
        const servicesData = await servicesResponse.json();
        setAnalytics(prev => ({ ...prev, services: servicesData }));
      }

      // Generate sample appointment analytics (you can replace with real data)
      const appointmentAnalytics = generateAppointmentAnalytics();
      setAnalytics(prev => ({ ...prev, appointments: appointmentAnalytics }));

    } catch (err) {
      setError('Failed to fetch analytics data: ' + err.message);
      console.error('Analytics fetch error:', err);
    } finally {
      setLoading(false);
    }
  };

  const generateAppointmentAnalytics = () => {
    const days = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
    return days.map(day => ({
      day,
      appointments: Math.floor(Math.random() * 20) + 5,
      completed: Math.floor(Math.random() * 15) + 3,
      cancelled: Math.floor(Math.random() * 5) + 1
    }));
  };

  const handleDateRangeChange = (newRange) => {
    setDateRange(newRange);
    fetchAnalytics(token);
  };

  const toggleSidebar = () => {
    setSidebarOpen(!sidebarOpen);
  };

  const handleLogout = () => {
    localStorage.removeItem('adminToken');
    localStorage.removeItem('user');
    window.location.href = '/admin';
  };

  const exportData = (type) => {
    const data = analytics[type];
    const csvContent = "data:text/csv;charset=utf-8," 
      + Object.keys(data[0] || {}).join(",") + "\n"
      + data.map(row => Object.values(row).join(",")).join("\n");
    
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement("a");
    link.setAttribute("href", encodedUri);
    link.setAttribute("download", `${type}_analytics.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const COLORS = ['#0088FE', '#00C49F', '#FFBB28', '#FF8042', '#8884D8'];

  if (!token) {
    return (
      <div className="d-flex justify-content-center align-items-center" style={{ minHeight: '100vh' }}>
        <Alert variant="warning">Please login as admin to view analytics.</Alert>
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
              <FaChartBar />
            </Button>
            <h2>Analytics Dashboard</h2>
          </div>
          <div className="header-right">
            <Form.Select 
              value={dateRange} 
              onChange={(e) => handleDateRangeChange(e.target.value)}
              style={{ width: 'auto' }}
            >
              <option value="day">Today</option>
              <option value="week">This Week</option>
              <option value="month">This Month</option>
              <option value="year">This Year</option>
            </Form.Select>
          </div>
        </div>

        <Container fluid className="dashboard-content">
          {error && <Alert variant="danger">{error}</Alert>}
          
          {loading && (
            <div className="text-center py-5">
              <Spinner animation="border" variant="primary" />
              <p className="mt-2">Loading analytics...</p>
            </div>
          )}

          {/* Stats Cards */}
          <Row className="mb-4">
            <Col md={3} className="mb-3">
              <Card className="stat-card">
                <Card.Body>
                  <div className="stat-content">
                    <div className="stat-icon revenue">
                      <FaDollarSign />
                    </div>
                    <div className="stat-details">
                      <h3>${totalStats.totalRevenue.toLocaleString()}</h3>
                      <p>Total Revenue</p>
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
                      <FaCalendarAlt />
                    </div>
                    <div className="stat-details">
                      <h3>{totalStats.totalAppointments}</h3>
                      <p>Total Appointments</p>
                    </div>
                  </div>
                </Card.Body>
              </Card>
            </Col>
            <Col md={3} className="mb-3">
              <Card className="stat-card">
                <Card.Body>
                  <div className="stat-content">
                    <div className="stat-icon customers">
                      <FaUsers />
                    </div>
                    <div className="stat-details">
                      <h3>{totalStats.totalCustomers}</h3>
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
                    <div className="stat-icon avg-order">
                      <FaTrendingUp />
                    </div>
                    <div className="stat-details">
                      <h3>${totalStats.avgOrderValue.toFixed(2)}</h3>
                      <p>Avg Order Value</p>
                    </div>
                  </div>
                </Card.Body>
              </Card>
            </Col>
          </Row>

          {/* Revenue Chart */}
          <Row className="mb-4">
            <Col md={8}>
              <Card>
                <Card.Header className="d-flex justify-content-between align-items-center">
                  <h5><FaChartLine className="me-2" />Revenue Analytics</h5>
                  <Button variant="outline-primary" size="sm" onClick={() => exportData('revenue')}>
                    <FaDownload className="me-1" />Export
                  </Button>
                </Card.Header>
                <Card.Body>
                  <ResponsiveContainer width="100%" height={300}>
                    <AreaChart data={analytics.revenue}>
                      <CartesianGrid strokeDasharray="3 3" />
                      <XAxis dataKey="date" />
                      <YAxis />
                      <Tooltip formatter={(value) => [`$${value}`, 'Revenue']} />
                      <Legend />
                      <Area type="monotone" dataKey="total" stroke="#8884d8" fill="#8884d8" fillOpacity={0.6} />
                    </AreaChart>
                  </ResponsiveContainer>
                </Card.Body>
              </Card>
            </Col>
            <Col md={4}>
              <Card>
                <Card.Header>
                  <h5><FaChartPie className="me-2" />Popular Services</h5>
                </Card.Header>
                <Card.Body>
                  <ResponsiveContainer width="100%" height={300}>
                    <PieChart>
                      <Pie
                        data={analytics.services.slice(0, 5)}
                        cx="50%"
                        cy="50%"
                        labelLine={false}
                        label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
                        outerRadius={80}
                        fill="#8884d8"
                        dataKey="bookings"
                      >
                        {analytics.services.slice(0, 5).map((entry, index) => (
                          <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                        ))}
                      </Pie>
                      <Tooltip />
                    </PieChart>
                  </ResponsiveContainer>
                </Card.Body>
              </Card>
            </Col>
          </Row>

          {/* Appointment Analytics */}
          <Row className="mb-4">
            <Col md={8}>
              <Card>
                <Card.Header className="d-flex justify-content-between align-items-center">
                  <h5><FaChartBar className="me-2" />Weekly Appointment Trends</h5>
                  <Button variant="outline-primary" size="sm" onClick={() => exportData('appointments')}>
                    <FaDownload className="me-1" />Export
                  </Button>
                </Card.Header>
                <Card.Body>
                  <ResponsiveContainer width="100%" height={300}>
                    <BarChart data={analytics.appointments}>
                      <CartesianGrid strokeDasharray="3 3" />
                      <XAxis dataKey="day" />
                      <YAxis />
                      <Tooltip />
                      <Legend />
                      <Bar dataKey="appointments" fill="#8884d8" name="Total Appointments" />
                      <Bar dataKey="completed" fill="#82ca9d" name="Completed" />
                      <Bar dataKey="cancelled" fill="#ffc658" name="Cancelled" />
                    </BarChart>
                  </ResponsiveContainer>
                </Card.Body>
              </Card>
            </Col>
            <Col md={4}>
              <Card>
                <Card.Header>
                  <h5>Top Services</h5>
                </Card.Header>
                <Card.Body>
                  <Table responsive size="sm">
                    <thead>
                      <tr>
                        <th>Service</th>
                        <th>Bookings</th>
                        <th>Revenue</th>
                      </tr>
                    </thead>
                    <tbody>
                      {analytics.services.slice(0, 5).map((service, index) => (
                        <tr key={index}>
                          <td>{service.name}</td>
                          <td>{service.bookings}</td>
                          <td>${service.revenue}</td>
                        </tr>
                      ))}
                    </tbody>
                  </Table>
                </Card.Body>
              </Card>
            </Col>
          </Row>
        </Container>
      </div>
    </div>
  );
};

export default AdminAnalytics;
