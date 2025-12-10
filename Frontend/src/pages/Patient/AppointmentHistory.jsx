import { useState, useEffect } from 'react';
import { useAuth } from '../../contexts/AuthContext';
import { useAppointments } from '../../contexts/AppointmentContext';
import {
  Calendar,
  Clock,
  User,
  MapPin,
  CreditCard,
  CheckCircle,
  XCircle,
  AlertCircle,
  FileText,
  Star,
  MessageSquare
} from 'lucide-react';

const AppointmentHistory = () => {
  const { user } = useAuth();
  const { appointments, loading, cancelAppointment } = useAppointments();
  const [filter, setFilter] = useState('all'); // all, upcoming, completed, cancelled
  const [cancellingId, setCancellingId] = useState(null);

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

  const filterAppointments = () => {
    switch (filter) {
      case 'upcoming':
        return appointments.filter(apt => apt.status === 'confirmed' || apt.status === 'pending');
      case 'completed':
        return appointments.filter(apt => apt.status === 'completed');
      case 'cancelled':
        return appointments.filter(apt => apt.status === 'cancelled');
      default:
        return appointments;
    }
  };

  const handleCancelAppointment = async (appointmentId) => {
    if (window.confirm('Are you sure you want to cancel this appointment?')) {
      setCancellingId(appointmentId);
      try {
        await cancelAppointment(appointmentId);
      } catch (error) {
        console.error('Error cancelling appointment:', error);
      } finally {
        setCancellingId(null);
      }
    }
  };

  const canCancelAppointment = (appointment) => {
    if (appointment.status === 'cancelled' || appointment.status === 'completed') {
      return false;
    }

    const appointmentDate = new Date(appointment.appointment_date);
    const now = new Date();
    const hoursDiff = (appointmentDate - now) / (1000 * 60 * 60);

    // Can cancel if more than 24 hours away
    return hoursDiff > 24;
  };

  const filteredAppointments = filterAppointments();

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-96">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary-600"></div>
      </div>
    );
  }

  return (
    <div className="max-w-6xl mx-auto space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold text-secondary-900">My Appointments</h1>
        <p className="text-secondary-600">View and manage your appointment history</p>
      </div>

      {/* Filter Tabs */}
      <div className="card">
        <div className="flex space-x-1">
          {[
            { key: 'all', label: 'All Appointments', count: appointments.length },
            { key: 'upcoming', label: 'Upcoming', count: appointments.filter(apt => apt.status === 'confirmed' || apt.status === 'pending').length },
            { key: 'completed', label: 'Completed', count: appointments.filter(apt => apt.status === 'completed').length },
            { key: 'cancelled', label: 'Cancelled', count: appointments.filter(apt => apt.status === 'cancelled').length }
          ].map((tab) => (
            <button
              key={tab.key}
              onClick={() => setFilter(tab.key)}
              className={`px-4 py-2 rounded-lg font-medium transition-colors ${
                filter === tab.key
                  ? 'bg-primary-100 text-primary-700'
                  : 'text-secondary-600 hover:text-secondary-900 hover:bg-secondary-100'
              }`}
            >
              {tab.label} ({tab.count})
            </button>
          ))}
        </div>
      </div>

      {/* Appointments List */}
      <div className="space-y-4">
        {filteredAppointments.length > 0 ? (
          filteredAppointments.map((appointment) => (
            <div key={appointment.id} className="card">
              <div className="flex flex-col lg:flex-row lg:items-center justify-between">
                <div className="flex items-start space-x-4 flex-1">
                  {/* Doctor Avatar */}
                  <div className="w-12 h-12 bg-primary-100 rounded-full flex items-center justify-center flex-shrink-0">
                    <User className="h-6 w-6 text-primary-600" />
                  </div>

                  {/* Appointment Details */}
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between mb-2">
                      <h3 className="text-lg font-semibold text-secondary-900">
                        {appointment.service?.name || 'Medical Consultation'}
                      </h3>
                      <div className={`px-3 py-1 rounded-full text-xs font-medium flex items-center ${getStatusColor(appointment.status)}`}>
                        {getStatusIcon(appointment.status)}
                        <span className="ml-1 capitalize">{appointment.status}</span>
                      </div>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm text-secondary-600">
                      <div className="flex items-center">
                        <User className="h-4 w-4 mr-2 text-secondary-400" />
                        <span>Dr. {appointment.doctor?.first_name} {appointment.doctor?.last_name}</span>
                      </div>

                      <div className="flex items-center">
                        <Calendar className="h-4 w-4 mr-2 text-secondary-400" />
                        <span>
                          {new Date(appointment.appointment_date).toLocaleDateString('en-US', {
                            weekday: 'long',
                            year: 'numeric',
                            month: 'long',
                            day: 'numeric',
                            hour: '2-digit',
                            minute: '2-digit'
                          })}
                        </span>
                      </div>

                      <div className="flex items-center">
                        <Clock className="h-4 w-4 mr-2 text-secondary-400" />
                        <span>{appointment.service?.duration_minutes || 60} minutes</span>
                      </div>

                      <div className="flex items-center">
                        <CreditCard className="h-4 w-4 mr-2 text-secondary-400" />
                        <span>${appointment.service?.base_price || 0}</span>
                      </div>
                    </div>

                    {/* Address */}
                    {appointment.address && (
                      <div className="mt-3 flex items-start">
                        <MapPin className="h-4 w-4 mr-2 text-secondary-400 mt-0.5" />
                        <div className="text-sm text-secondary-600">
                          <p>{appointment.address.address_line1}</p>
                          {appointment.address.address_line2 && (
                            <p>{appointment.address.address_line2}</p>
                          )}
                          <p>
                            {appointment.address.city}, {appointment.address.state_region} {appointment.address.zip_code}
                          </p>
                          <p>{appointment.address.country}</p>
                        </div>
                      </div>
                    )}

                    {/* Notes */}
                    {appointment.notes && (
                      <div className="mt-3 p-3 bg-secondary-50 rounded-lg">
                        <p className="text-sm text-secondary-700">
                          <strong>Notes:</strong> {appointment.notes}
                        </p>
                      </div>
                    )}
                  </div>
                </div>

                {/* Actions */}
                <div className="flex flex-col space-y-2 mt-4 lg:mt-0 lg:ml-6">
                  {appointment.status === 'completed' && (
                    <div className="space-y-2">
                      <button className="w-full flex items-center justify-center px-4 py-2 text-sm font-medium text-secondary-700 bg-secondary-100 rounded-lg hover:bg-secondary-200 transition-colors">
                        <FileText className="h-4 w-4 mr-2" />
                        View Records
                      </button>
                      <button className="w-full flex items-center justify-center px-4 py-2 text-sm font-medium text-secondary-700 bg-secondary-100 rounded-lg hover:bg-secondary-200 transition-colors">
                        <Star className="h-4 w-4 mr-2" />
                        Leave Review
                      </button>
                    </div>
                  )}

                  {canCancelAppointment(appointment) && (
                    <button
                      onClick={() => handleCancelAppointment(appointment.id)}
                      disabled={cancellingId === appointment.id}
                      className="w-full flex items-center justify-center px-4 py-2 text-sm font-medium text-danger-700 bg-danger-100 rounded-lg hover:bg-danger-200 transition-colors disabled:opacity-50"
                    >
                      <XCircle className="h-4 w-4 mr-2" />
                      {cancellingId === appointment.id ? 'Cancelling...' : 'Cancel Appointment'}
                    </button>
                  )}

                  {appointment.status === 'confirmed' && (
                    <button className="w-full flex items-center justify-center px-4 py-2 text-sm font-medium text-primary-700 bg-primary-100 rounded-lg hover:bg-primary-200 transition-colors">
                      <MessageSquare className="h-4 w-4 mr-2" />
                      Reschedule
                    </button>
                  )}
                </div>
              </div>
            </div>
          ))
        ) : (
          <div className="card">
            <div className="text-center py-12">
              <Calendar className="h-16 w-16 text-secondary-400 mx-auto mb-4" />
              <h3 className="text-xl font-semibold text-secondary-900 mb-2">
                {filter === 'all' ? 'No appointments yet' : `No ${filter} appointments`}
              </h3>
              <p className="text-secondary-600 mb-6">
                {filter === 'all'
                  ? 'Start by booking your first appointment with a healthcare professional.'
                  : `You don't have any ${filter} appointments at the moment.`
                }
              </p>
              {filter === 'all' && (
                <button
                  onClick={() => window.location.href = '/patient/book-appointment'}
                  className="btn-primary"
                >
                  Book Your First Appointment
                </button>
              )}
            </div>
          </div>
        )}
      </div>

      {/* Stats Summary */}
      {appointments.length > 0 && (
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
          <div className="card text-center">
            <div className="text-2xl font-bold text-primary-600 mb-1">
              {appointments.length}
            </div>
            <div className="text-sm text-secondary-600">Total Appointments</div>
          </div>

          <div className="card text-center">
            <div className="text-2xl font-bold text-warning-600 mb-1">
              {appointments.filter(apt => apt.status === 'pending').length}
            </div>
            <div className="text-sm text-secondary-600">Pending</div>
          </div>

          <div className="card text-center">
            <div className="text-2xl font-bold text-success-600 mb-1">
              {appointments.filter(apt => apt.status === 'completed').length}
            </div>
            <div className="text-sm text-secondary-600">Completed</div>
          </div>

          <div className="card text-center">
            <div className="text-2xl font-bold text-secondary-600 mb-1">
              ${appointments
                .filter(apt => apt.status === 'completed')
                .reduce((total, apt) => total + (apt.service?.base_price || 0), 0)}
            </div>
            <div className="text-sm text-secondary-600">Total Spent</div>
          </div>
        </div>
      )}
    </div>
  );
};

export default AppointmentHistory;
