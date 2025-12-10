import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../../contexts/AuthContext';
import { useAppointments } from '../../contexts/AppointmentContext';
import {
  Calendar,
  Clock,
  Stethoscope,
  CreditCard,
  TrendingUp,
  CalendarDays,
  CheckCircle,
  XCircle,
  AlertCircle
} from 'lucide-react';

const PatientDashboard = () => {
  const { user } = useAuth();
  const { appointments, loading } = useAppointments();
  const [stats, setStats] = useState({
    totalAppointments: 0,
    upcomingAppointments: 0,
    completedAppointments: 0,
    totalSpent: 0
  });

  useEffect(() => {
    // Calculate stats from appointments
    const totalAppointments = appointments.length;
    const upcomingAppointments = appointments.filter(
      apt => apt.status === 'confirmed' || apt.status === 'pending'
    ).length;
    const completedAppointments = appointments.filter(
      apt => apt.status === 'completed'
    ).length;

    // Calculate total spent (this would come from payments data)
    const totalSpent = appointments
      .filter(apt => apt.status === 'completed')
      .reduce((total, apt) => total + (apt.service?.base_price || 0), 0);

    setStats({
      totalAppointments,
      upcomingAppointments,
      completedAppointments,
      totalSpent
    });
  }, [appointments]);

  const getStatusColor = (status) => {
    switch (status) {
      case 'confirmed':
        return 'text-success-600 bg-success-100';
      case 'pending':
        return 'text-warning-600 bg-warning-100';
      case 'completed':
        return 'text-primary-600 bg-primary-100';
      case 'cancelled':
        return 'text-danger-600 bg-danger-100';
      default:
        return 'text-secondary-600 bg-secondary-100';
    }
  };

  const getStatusIcon = (status) => {
    switch (status) {
      case 'confirmed':
        return <CheckCircle className="h-4 w-4" />;
      case 'pending':
        return <Clock className="h-4 w-4" />;
      case 'completed':
        return <CheckCircle className="h-4 w-4" />;
      case 'cancelled':
        return <XCircle className="h-4 w-4" />;
      default:
        return <AlertCircle className="h-4 w-4" />;
    }
  };

  const upcomingAppointments = appointments
    .filter(apt => apt.status === 'confirmed' || apt.status === 'pending')
    .slice(0, 3);

  const recentAppointments = appointments
    .filter(apt => apt.status === 'completed')
    .slice(0, 3);

  return (
    <div className="space-y-6">
      {/* Welcome Header */}
      <div className="bg-gradient-to-r from-primary-600 to-primary-700 rounded-xl p-6 text-white">
        <h1 className="text-2xl font-bold mb-2">
          Welcome back, {user?.first_name}!
        </h1>
        <p className="text-primary-100">
          Here's what's happening with your health today.
        </p>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <div className="card">
          <div className="flex items-center">
            <div className="p-3 bg-primary-100 rounded-lg">
              <Calendar className="h-6 w-6 text-primary-600" />
            </div>
            <div className="ml-4">
              <p className="text-sm font-medium text-secondary-600">Total Appointments</p>
              <p className="text-2xl font-bold text-secondary-900">{stats.totalAppointments}</p>
            </div>
          </div>
        </div>

        <div className="card">
          <div className="flex items-center">
            <div className="p-3 bg-warning-100 rounded-lg">
              <Clock className="h-6 w-6 text-warning-600" />
            </div>
            <div className="ml-4">
              <p className="text-sm font-medium text-secondary-600">Upcoming</p>
              <p className="text-2xl font-bold text-secondary-900">{stats.upcomingAppointments}</p>
            </div>
          </div>
        </div>

        <div className="card">
          <div className="flex items-center">
            <div className="p-3 bg-success-100 rounded-lg">
              <CheckCircle className="h-6 w-6 text-success-600" />
            </div>
            <div className="ml-4">
              <p className="text-sm font-medium text-secondary-600">Completed</p>
              <p className="text-2xl font-bold text-secondary-900">{stats.completedAppointments}</p>
            </div>
          </div>
        </div>

        <div className="card">
          <div className="flex items-center">
            <div className="p-3 bg-secondary-100 rounded-lg">
              <CreditCard className="h-6 w-6 text-secondary-600" />
            </div>
            <div className="ml-4">
              <p className="text-sm font-medium text-secondary-600">Total Spent</p>
              <p className="text-2xl font-bold text-secondary-900">${stats.totalSpent}</p>
            </div>
          </div>
        </div>
      </div>

      {/* Quick Actions */}
      <div className="card">
        <h2 className="text-lg font-semibold text-secondary-900 mb-4">Quick Actions</h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          <Link
            to="/patient/book-appointment"
            className="flex items-center p-4 bg-primary-50 rounded-lg hover:bg-primary-100 transition-colors duration-200"
          >
            <Calendar className="h-8 w-8 text-primary-600 mr-3" />
            <div>
              <h3 className="font-medium text-secondary-900">Book Appointment</h3>
              <p className="text-sm text-secondary-600">Schedule a new visit</p>
            </div>
          </Link>

          <Link
            to="/patient/appointments"
            className="flex items-center p-4 bg-secondary-50 rounded-lg hover:bg-secondary-100 transition-colors duration-200"
          >
            <CalendarDays className="h-8 w-8 text-secondary-600 mr-3" />
            <div>
              <h3 className="font-medium text-secondary-900">My Appointments</h3>
              <p className="text-sm text-secondary-600">View all appointments</p>
            </div>
          </Link>

          <Link
            to="/patient/profile"
            className="flex items-center p-4 bg-warning-50 rounded-lg hover:bg-warning-100 transition-colors duration-200"
          >
            <Stethoscope className="h-8 w-8 text-warning-600 mr-3" />
            <div>
              <h3 className="font-medium text-secondary-900">Medical Records</h3>
              <p className="text-sm text-secondary-600">Access health records</p>
            </div>
          </Link>
        </div>
      </div>

      {/* Upcoming Appointments */}
      <div className="card">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-lg font-semibold text-secondary-900">Upcoming Appointments</h2>
          <Link
            to="/patient/appointments"
            className="text-primary-600 hover:text-primary-700 font-medium text-sm"
          >
            View all
          </Link>
        </div>

        {loading ? (
          <div className="text-center py-8">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary-600 mx-auto"></div>
            <p className="text-secondary-600 mt-2">Loading appointments...</p>
          </div>
        ) : upcomingAppointments.length > 0 ? (
          <div className="space-y-4">
            {upcomingAppointments.map((appointment) => (
              <div key={appointment.id} className="flex items-center justify-between p-4 border border-secondary-200 rounded-lg">
                <div className="flex items-center space-x-4">
                  <div className="w-12 h-12 bg-primary-100 rounded-full flex items-center justify-center">
                    <Stethoscope className="h-6 w-6 text-primary-600" />
                  </div>
                  <div>
                    <h3 className="font-medium text-secondary-900">
                      {appointment.service?.name || 'Medical Consultation'}
                    </h3>
                    <p className="text-sm text-secondary-600">
                      Dr. {appointment.doctor?.first_name} {appointment.doctor?.last_name}
                    </p>
                    <p className="text-sm text-secondary-500">
                      {new Date(appointment.appointment_date).toLocaleDateString('en-US', {
                        weekday: 'long',
                        year: 'numeric',
                        month: 'long',
                        day: 'numeric',
                        hour: '2-digit',
                        minute: '2-digit'
                      })}
                    </p>
                  </div>
                </div>
                <div className={`px-3 py-1 rounded-full text-xs font-medium flex items-center ${getStatusColor(appointment.status)}`}>
                  {getStatusIcon(appointment.status)}
                  <span className="ml-1 capitalize">{appointment.status}</span>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="text-center py-8">
            <Calendar className="h-12 w-12 text-secondary-400 mx-auto mb-4" />
            <h3 className="text-lg font-medium text-secondary-900 mb-2">No upcoming appointments</h3>
            <p className="text-secondary-600 mb-4">Schedule your first appointment to get started</p>
            <Link to="/patient/book-appointment" className="btn-primary">
              Book Appointment
            </Link>
          </div>
        )}
      </div>

      {/* Recent Activity */}
      <div className="card">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-lg font-semibold text-secondary-900">Recent Activity</h2>
          <Link
            to="/patient/appointments"
            className="text-primary-600 hover:text-primary-700 font-medium text-sm"
          >
            View all
          </Link>
        </div>

        {recentAppointments.length > 0 ? (
          <div className="space-y-4">
            {recentAppointments.map((appointment) => (
              <div key={appointment.id} className="flex items-center justify-between p-4 border border-secondary-200 rounded-lg">
                <div className="flex items-center space-x-4">
                  <div className="w-10 h-10 bg-success-100 rounded-full flex items-center justify-center">
                    <CheckCircle className="h-5 w-5 text-success-600" />
                  </div>
                  <div>
                    <h3 className="font-medium text-secondary-900">
                      Completed: {appointment.service?.name || 'Medical Consultation'}
                    </h3>
                    <p className="text-sm text-secondary-600">
                      Dr. {appointment.doctor?.first_name} {appointment.doctor?.last_name}
                    </p>
                    <p className="text-sm text-secondary-500">
                      {new Date(appointment.appointment_date).toLocaleDateString()}
                    </p>
                  </div>
                </div>
                <div className="text-right">
                  <p className="font-medium text-secondary-900">
                    ${appointment.service?.base_price || 0}
                  </p>
                  <p className="text-sm text-success-600">Completed</p>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="text-center py-8">
            <TrendingUp className="h-12 w-12 text-secondary-400 mx-auto mb-4" />
            <h3 className="text-lg font-medium text-secondary-900 mb-2">No recent activity</h3>
            <p className="text-secondary-600">Your completed appointments will appear here</p>
          </div>
        )}
      </div>
    </div>
  );
};

export default PatientDashboard;
