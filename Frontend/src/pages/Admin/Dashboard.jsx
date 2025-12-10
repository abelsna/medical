import { useEffect, useState } from 'react';
import {
  Users,
  Stethoscope,
  Calendar,
  DollarSign,
  TrendingUp,
  TrendingDown,
  Activity,
  UserPlus,
  FileText,
  Settings,
  BarChart3
} from 'lucide-react';

const AdminDashboard = () => {
  const [stats, setStats] = useState({
    totalUsers: 0,
    totalDoctors: 0,
    totalPatients: 0,
    totalAppointments: 0,
    totalRevenue: 0,
    monthlyGrowth: 0
  });

  const [recentActivity, setRecentActivity] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Simulate fetching dashboard data
    const fetchDashboardData = async () => {
      // In a real app, this would fetch from your API
      setTimeout(() => {
        setStats({
          totalUsers: 1247,
          totalDoctors: 89,
          totalPatients: 1158,
          totalAppointments: 2847,
          totalRevenue: 45680,
          monthlyGrowth: 12.5
        });

        setRecentActivity([
          {
            id: 1,
            type: 'user_registration',
            message: 'New patient registered: John Doe',
            time: '2 minutes ago',
            icon: UserPlus
          },
          {
            id: 2,
            type: 'appointment_booked',
            message: 'Appointment booked: Sarah Johnson with Dr. Smith',
            time: '15 minutes ago',
            icon: Calendar
          },
          {
            id: 3,
            type: 'payment_received',
            message: 'Payment received: $150 from Michael Brown',
            time: '1 hour ago',
            icon: DollarSign
          },
          {
            id: 4,
            type: 'doctor_joined',
            message: 'New doctor joined: Dr. Emily Davis',
            time: '2 hours ago',
            icon: Stethoscope
          }
        ]);

        setLoading(false);
      }, 1000);
    };

    fetchDashboardData();
  }, []);

  const StatCard = ({ title, value, icon: Icon, trend, trendValue, color = 'primary' }) => (
    <div className="card">
      <div className="flex items-center justify-between">
        <div>
          <p className="text-sm font-medium text-secondary-600">{title}</p>
          <p className="text-3xl font-bold text-secondary-900">{value.toLocaleString()}</p>
          {trend && (
            <div className={`flex items-center mt-2 text-sm ${
              trend === 'up' ? 'text-success-600' : 'text-danger-600'
            }`}>
              {trend === 'up' ? (
                <TrendingUp className="h-4 w-4 mr-1" />
              ) : (
                <TrendingDown className="h-4 w-4 mr-1" />
              )}
              <span>{trendValue}% from last month</span>
            </div>
          )}
        </div>
        <div className={`p-3 bg-${color}-100 rounded-lg`}>
          <Icon className={`h-6 w-6 text-${color}-600`} />
        </div>
      </div>
    </div>
  );

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-96">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary-600"></div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-secondary-900">Admin Dashboard</h1>
          <p className="text-secondary-600">Overview of your healthcare platform</p>
        </div>
        <div className="flex space-x-3">
          <button className="btn-secondary">
            <BarChart3 className="h-4 w-4 mr-2" />
            View Reports
          </button>
          <button className="btn-primary">
            <Settings className="h-4 w-4 mr-2" />
            Settings
          </button>
        </div>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        <StatCard
          title="Total Users"
          value={stats.totalUsers}
          icon={Users}
          trend="up"
          trendValue="8.2"
          color="primary"
        />

        <StatCard
          title="Active Doctors"
          value={stats.totalDoctors}
          icon={Stethoscope}
          trend="up"
          trendValue="5.1"
          color="success"
        />

        <StatCard
          title="Registered Patients"
          value={stats.totalPatients}
          icon={Users}
          trend="up"
          trendValue="12.8"
          color="warning"
        />

        <StatCard
          title="Total Appointments"
          value={stats.totalAppointments}
          icon={Calendar}
          trend="up"
          trendValue="15.3"
          color="secondary"
        />

        <StatCard
          title="Total Revenue"
          value={stats.totalRevenue}
          icon={DollarSign}
          trend="up"
          trendValue="18.7"
          color="success"
        />

        <StatCard
          title="Monthly Growth"
          value={stats.monthlyGrowth}
          icon={TrendingUp}
          trend="up"
          trendValue="3.2"
          color="primary"
        />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Recent Activity */}
        <div className="card">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-lg font-semibold text-secondary-900">Recent Activity</h2>
            <button className="text-primary-600 hover:text-primary-700 font-medium text-sm">
              View all
            </button>
          </div>

          <div className="space-y-4">
            {recentActivity.map((activity) => {
              const Icon = activity.icon;
              return (
                <div key={activity.id} className="flex items-center space-x-4 p-3 bg-secondary-50 rounded-lg">
                  <div className="w-8 h-8 bg-primary-100 rounded-full flex items-center justify-center">
                    <Icon className="h-4 w-4 text-primary-600" />
                  </div>
                  <div className="flex-1">
                    <p className="text-sm font-medium text-secondary-900">{activity.message}</p>
                    <p className="text-xs text-secondary-500">{activity.time}</p>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Quick Actions */}
        <div className="card">
          <h2 className="text-lg font-semibold text-secondary-900 mb-4">Quick Actions</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <button className="flex items-center p-4 bg-primary-50 rounded-lg hover:bg-primary-100 transition-colors duration-200 text-left">
              <Users className="h-8 w-8 text-primary-600 mr-3" />
              <div>
                <h3 className="font-medium text-secondary-900">Manage Users</h3>
                <p className="text-sm text-secondary-600">Add, edit, or remove users</p>
              </div>
            </button>

            <button className="flex items-center p-4 bg-secondary-50 rounded-lg hover:bg-secondary-100 transition-colors duration-200 text-left">
              <Stethoscope className="h-8 w-8 text-secondary-600 mr-3" />
              <div>
                <h3 className="font-medium text-secondary-900">Doctor Management</h3>
                <p className="text-sm text-secondary-600">Manage doctor profiles</p>
              </div>
            </button>

            <button className="flex items-center p-4 bg-warning-50 rounded-lg hover:bg-warning-100 transition-colors duration-200 text-left">
              <FileText className="h-8 w-8 text-warning-600 mr-3" />
              <div>
                <h3 className="font-medium text-secondary-900">Services</h3>
                <p className="text-sm text-secondary-600">Manage medical services</p>
              </div>
            </button>

            <button className="flex items-center p-4 bg-success-50 rounded-lg hover:bg-success-100 transition-colors duration-200 text-left">
              <BarChart3 className="h-8 w-8 text-success-600 mr-3" />
              <div>
                <h3 className="font-medium text-secondary-900">Analytics</h3>
                <p className="text-sm text-secondary-600">View platform analytics</p>
              </div>
            </button>
          </div>
        </div>
      </div>

      {/* System Status */}
      <div className="card">
        <h2 className="text-lg font-semibold text-secondary-900 mb-4">System Status</h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="flex items-center p-4 bg-success-50 rounded-lg">
            <div className="w-3 h-3 bg-success-500 rounded-full mr-3"></div>
            <div>
              <h3 className="font-medium text-secondary-900">Database</h3>
              <p className="text-sm text-secondary-600">All systems operational</p>
            </div>
          </div>

          <div className="flex items-center p-4 bg-success-50 rounded-lg">
            <div className="w-3 h-3 bg-success-500 rounded-full mr-3"></div>
            <div>
              <h3 className="font-medium text-secondary-900">API Services</h3>
              <p className="text-sm text-secondary-600">Response time: 45ms</p>
            </div>
          </div>

          <div className="flex items-center p-4 bg-success-50 rounded-lg">
            <div className="w-3 h-3 bg-success-500 rounded-full mr-3"></div>
            <div>
              <h3 className="font-medium text-secondary-900">Payment Gateway</h3>
              <p className="text-sm text-secondary-600">All transactions secure</p>
            </div>
          </div>
        </div>
      </div>

      {/* Performance Metrics */}
      <div className="card">
        <h2 className="text-lg font-semibold text-secondary-900 mb-4">Performance Metrics</h2>
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
          <div className="text-center">
            <div className="text-2xl font-bold text-primary-600 mb-1">99.9%</div>
            <div className="text-sm text-secondary-600">Uptime</div>
          </div>

          <div className="text-center">
            <div className="text-2xl font-bold text-success-600 mb-1">245ms</div>
            <div className="text-sm text-secondary-600">Avg Response Time</div>
          </div>

          <div className="text-center">
            <div className="text-2xl font-bold text-warning-600 mb-1">98.5%</div>
            <div className="text-sm text-secondary-600">User Satisfaction</div>
          </div>

          <div className="text-center">
            <div className="text-2xl font-bold text-secondary-600 mb-1">24/7</div>
            <div className="text-sm text-secondary-600">Support Available</div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AdminDashboard;
