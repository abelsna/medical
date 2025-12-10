import { useEffect, useState } from 'react';
import { useAuth } from '../../contexts/AuthContext';
import { useAppointments } from '../../contexts/AppointmentContext';
import {
  Calendar,
  Clock,
  Users,
  Stethoscope,
  TrendingUp,
  CheckCircle,
  AlertCircle,
  User,
  FileText,
  DollarSign
} from 'lucide-react';

const DoctorDashboard = () => {
  const { user } = useAuth();
  const { appointments, loading } = useAppointments();
  const [stats, setStats] = useState({
    totalAppointments: 0,
    todayAppointments: 0,
    completedToday: 0,
    pendingAppointments: 0,
    totalEarnings: 0
  });

  useEffect(() => {
    // Calculate stats from appointments
    const now = new Date();
    const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());

    const totalAppointments = appointments.length;
    const todayAppointments = appointments.filter(apt => {
      const aptDate = new Date(apt.appointment_date);
      return aptDate.toDateString() === today.toDateString();
    }).length;

    const completedToday = appointments.filter(apt => {
      const aptDate = new Date(apt.appointment_date);
      return aptDate.toDateString() === today.toDateString() && apt.status === 'completed';
    }).length;

    const pendingAppointments = appointments.filter(apt =>
      apt.status === 'confirmed' || apt.status === 'pending'
    ).length;

    const totalEarnings = appointments
      .filter(apt => apt.status === 'completed')
      .reduce((total, apt) => total + (apt.service?.base_price || 0), 0);

    setStats({
      totalAppointments,
      todayAppointments,
      completedToday,
      pendingAppointments,
      totalEarnings
    });
  }, [appointments]);

  const todayAppointments = appointments.filter(apt => {
    const aptDate = new Date(apt.appointment_date);
    const today = new Date();
    return aptDate.toDateString() === today.toDateString();
  }).sort((a, b) => new Date(a.appointment_date) - new Date(b.appointment_date));

  const upcomingAppointments = appointments
    .filter(apt => {
      const aptDate = new Date(apt.appointment_date);
      const now = new Date();
      return aptDate > now && (apt.status === 'confirmed' || apt.status === 'pending');
    })
    .slice(0, 5)
    .sort((a, b) => new Date(a.appointment_date) - new Date(b.appointment_date));

  return (
    <div className="space-y-6">
      {/* Welcome Header */}
      <div className="bg-gradient-to-r from-primary-600 to-primary-700 rounded-xl p-6 text-white">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold mb-2">
              Welcome back, Dr. {user?.last_name}
            </h1>
            <p className="text-primary-100">
              Here's your practice overview for today
            </p>
          </div>
          <div className="hidden md:block">
            <Stethoscope className="h-16 w-16 text-primary-200" />
          </div>
        </div>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-6">
        <div className="card">
          <div className="flex items-center">
            <div className="p-3 bg-primary-100 rounded-lg">
              <Calendar className="h-6 w-6 text-primary-600" />
            </div>
            <div className="ml-4">
              <p className="text-sm font-medium text-secondary-600">Today's Appointments</p>
              <p className="text-2xl font-bold text-secondary-900">{stats.todayAppointments}</p>
            </div>
          </div>
        </div>

        <div className="card">
          <div className="flex items-center">
            <div className="p-3 bg-success-100 rounded-lg">
              <CheckCircle className="h-6 w-6 text-success-600" />
            </div>
            <div className="ml-4">
              <p className="text-sm font-medium text-secondary-600">Completed Today</p>
              <p className="text-2xl font-bold text-secondary-900">{stats.completedToday}</p>
            </div>
          </div>
        </div>

        <div className="card">
          <div className="flex items-center">
            <div className="p-3 bg-warning-100 rounded-lg">
              <Clock className="h-6 w-6 text-warning-600" />
            </div>
            <div className="ml-4">
              <p className="text-sm font-medium text-secondary-600">Pending</p>
              <p className="text-2xl font-bold text-secondary-900">{stats.pendingAppointments}</p>
            </div>
          </div>
        </div>

        <div className="card">
          <div className="flex items-center">
            <div className="p-3 bg-secondary-100 rounded-lg">
              <Users className="h-6 w-6 text-secondary-600" />
            </div>
            <div className="ml-4">
              <p className="text-sm font-medium text-secondary-600">Total Patients</p>
              <p className="text-2xl font-bold text-secondary-900">{stats.totalAppointments}</p>
            </div>
          </div>
        </div>

        <div className="card">
          <div className="flex items-center">
            <div className="p-3 bg-success-100 rounded-lg">
              <DollarSign className="h-6 w-6 text-success-600" />
            </div>
            <div className="ml-4">
              <p className="text-sm font-medium text-secondary-600">Total Earnings</p>
              <p className="text-2xl font-bold text-secondary-900">${stats.totalEarnings}</p>
            </div>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Today's Schedule */}
        <div className="card">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-lg font-semibold text-secondary-900">Today's Schedule</h2>
            <span className="text-sm text-secondary-500">
              {new Date().toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' })}
            </span>
          </div>

          {loading ? (
            <div className="text-center py-8">
              <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary-600 mx-auto"></div>
              <p className="text-secondary-600 mt-2">Loading schedule...</p>
            </div>
          ) : todayAppointments.length > 0 ? (
            <div className="space-y-4">
              {todayAppointments.map((appointment) => (
                <div key={appointment.id} className="flex items-center justify-between p-4 border border-secondary-200 rounded-lg">
                  <div className="flex items-center space-x-4">
                    <div className="w-10 h-10 bg-primary-100 rounded-full flex items-center justify-center">
                      <User className="h-5 w-5 text-primary-600" />
                    </div>
                    <div>
                      <h3 className="font-medium text-secondary-900">
                        {appointment.patient?.first_name} {appointment.patient?.last_name}
                      </h3>
                      <p className="text-sm text-secondary-600">
                        {appointment.service?.name}
                      </p>
                      <p className="text-sm text-secondary-500">
                        {new Date(appointment.appointment_date).toLocaleTimeString('en-US', {
                          hour: '2-digit',
                          minute: '2-digit'
                        })}
                      </p>
                    </div>
                  </div>
                  <div className={`px-3 py-1 rounded-full text-xs font-medium ${
                    appointment.status === 'confirmed' ? 'bg-success-100 text-success-700' :
                    appointment.status === 'pending' ? 'bg-warning-100 text-warning-700' :
                    'bg-secondary-100 text-secondary-700'
                  }`}>
                    {appointment.status}
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="text-center py-8">
              <Calendar className="h-12 w-12 text-secondary-400 mx-auto mb-4" />
              <h3 className="text-lg font-medium text-secondary-900 mb-2">No appointments today</h3>
              <p className="text-secondary-600">Your schedule is free for today</p>
            </div>
          )}
        </div>

        {/* Upcoming Appointments */}
        <div className="card">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-lg font-semibold text-secondary-900">Upcoming Appointments</h2>
            <button className="text-primary-600 hover:text-primary-700 font-medium text-sm">
              View all
            </button>
          </div>

          {upcomingAppointments.length > 0 ? (
            <div className="space-y-4">
              {upcomingAppointments.map((appointment) => (
                <div key={appointment.id} className="flex items-center justify-between p-4 border border-secondary-200 rounded-lg">
                  <div className="flex items-center space-x-4">
                    <div className="w-10 h-10 bg-secondary-100 rounded-full flex items-center justify-center">
                      <User className="h-5 w-5 text-secondary-600" />
                    </div>
                    <div>
                      <h3 className="font-medium text-secondary-900">
                        {appointment.patient?.first_name} {appointment.patient?.last_name}
                      </h3>
                      <p className="text-sm text-secondary-600">
                        {appointment.service?.name}
                      </p>
                      <p className="text-sm text-secondary-500">
                        {new Date(appointment.appointment_date).toLocaleDateString('en-US', {
                          month: 'short',
                          day: 'numeric',
                          hour: '2-digit',
                          minute: '2-digit'
                        })}
                      </p>
                    </div>
                  </div>
                  <div className="text-right">
                    <div className={`px-2 py-1 rounded-full text-xs font-medium ${
                      appointment.status === 'confirmed' ? 'bg-success-100 text-success-700' :
                      'bg-warning-100 text-warning-700'
                    }`}>
                      {appointment.status}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="text-center py-8">
              <Clock className="h-12 w-12 text-secondary-400 mx-auto mb-4" />
              <h3 className="text-lg font-medium text-secondary-900 mb-2">No upcoming appointments</h3>
              <p className="text-secondary-600">All caught up!</p>
            </div>
          )}
        </div>
      </div>

      {/* Quick Actions */}
      <div className="card">
        <h2 className="text-lg font-semibold text-secondary-900 mb-4">Quick Actions</h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <button className="flex items-center p-4 bg-primary-50 rounded-lg hover:bg-primary-100 transition-colors duration-200">
            <Calendar className="h-8 w-8 text-primary-600 mr-3" />
            <div className="text-left">
              <h3 className="font-medium text-secondary-900">View Schedule</h3>
              <p className="text-sm text-secondary-600">Manage appointments</p>
            </div>
          </button>

          <button className="flex items-center p-4 bg-secondary-50 rounded-lg hover:bg-secondary-100 transition-colors duration-200">
            <Users className="h-8 w-8 text-secondary-600 mr-3" />
            <div className="text-left">
              <h3 className="font-medium text-secondary-900">Patient Records</h3>
              <p className="text-sm text-secondary-600">Access medical records</p>
            </div>
          </button>

          <button className="flex items-center p-4 bg-warning-50 rounded-lg hover:bg-warning-100 transition-colors duration-200">
            <FileText className="h-8 w-8 text-warning-600 mr-3" />
            <div className="text-left">
              <h3 className="font-medium text-secondary-900">Create Report</h3>
              <p className="text-sm text-secondary-600">Generate patient reports</p>
            </div>
          </button>

          <button className="flex items-center p-4 bg-success-50 rounded-lg hover:bg-success-100 transition-colors duration-200">
            <TrendingUp className="h-8 w-8 text-success-600 mr-3" />
            <div className="text-left">
              <h3 className="font-medium text-secondary-900">Analytics</h3>
              <p className="text-sm text-secondary-600">View practice insights</p>
            </div>
          </button>
        </div>
      </div>

      {/* Recent Activity */}
      <div className="card">
        <h2 className="text-lg font-semibold text-secondary-900 mb-4">Recent Activity</h2>
        <div className="space-y-4">
          <div className="flex items-center p-4 bg-secondary-50 rounded-lg">
            <div className="w-8 h-8 bg-success-100 rounded-full flex items-center justify-center mr-4">
              <CheckCircle className="h-4 w-4 text-success-600" />
            </div>
            <div className="flex-1">
              <p className="font-medium text-secondary-900">Completed appointment with John Doe</p>
              <p className="text-sm text-secondary-600">General Consultation • 2 hours ago</p>
            </div>
          </div>

          <div className="flex items-center p-4 bg-secondary-50 rounded-lg">
            <div className="w-8 h-8 bg-primary-100 rounded-full flex items-center justify-center mr-4">
              <Calendar className="h-4 w-4 text-primary-600" />
            </div>
            <div className="flex-1">
              <p className="font-medium text-secondary-900">New appointment scheduled</p>
              <p className="text-sm text-secondary-600">Sarah Johnson • Tomorrow at 10:00 AM</p>
            </div>
          </div>

          <div className="flex items-center p-4 bg-secondary-50 rounded-lg">
            <div className="w-8 h-8 bg-warning-100 rounded-full flex items-center justify-center mr-4">
              <FileText className="h-4 w-4 text-warning-600" />
            </div>
            <div className="flex-1">
              <p className="font-medium text-secondary-900">Medical record updated</p>
              <p className="text-sm text-secondary-600">Jane Smith • Updated prescription</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default DoctorDashboard;
