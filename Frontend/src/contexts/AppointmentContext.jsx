import { createContext, useContext, useState, useEffect } from 'react';
import axios from 'axios';
import { useAuth } from './AuthContext';
import toast from 'react-hot-toast';

const AppointmentContext = createContext();

export const useAppointments = () => {
  const context = useContext(AppointmentContext);
  if (!context) {
    throw new Error('useAppointments must be used within an AppointmentProvider');
  }
  return context;
};

export const AppointmentProvider = ({ children }) => {
  const [appointments, setAppointments] = useState([]);
  const [services, setServices] = useState([]);
  const [doctors, setDoctors] = useState([]);
  const [loading, setLoading] = useState(false);
  const { user } = useAuth();

  // Fetch appointments based on user role (backend handles filtering)
  const fetchAppointments = async () => {
    if (!user) return;

    setLoading(true);
    try {
      const response = await axios.get('/api/appointments');
      setAppointments(response.data || []);
    } catch (error) {
      console.error('Error fetching appointments:', error);
      toast.error('Failed to fetch appointments');
    } finally {
      setLoading(false);
    }
  };

  // Fetch services
  const fetchServices = async () => {
    try {
      const response = await axios.get('/api/services');
      setServices(response.data || []);
    } catch (error) {
      console.error('Error fetching services:', error);
      toast.error('Failed to fetch services');
    }
  };

  // Fetch doctors
  const fetchDoctors = async () => {
    try {
      const response = await axios.get('/api/users?role=doctor');
      setDoctors(response.data.users || []);
    } catch (error) {
      console.error('Error fetching doctors:', error);
      toast.error('Failed to fetch doctors');
    }
  };

  // Book appointment
  const bookAppointment = async (appointmentData) => {
    try {
      const response = await axios.post('/api/appointments', appointmentData);
      setAppointments(prev => [response.data.appointment, ...prev]);
      toast.success('Appointment booked successfully!');
      return { success: true, appointment: response.data.appointment };
    } catch (error) {
      const message = error.response?.data?.message || 'Failed to book appointment';
      toast.error(message);
      return { success: false, error: message };
    }
  };

  // Update appointment status
  const updateAppointmentStatus = async (appointmentId, status) => {
    try {
      const response = await axios.put(`/api/appointments/${appointmentId}/status`, { status });
      setAppointments(prev =>
        prev.map(apt => apt.id === appointmentId ? response.data : apt)
      );
      toast.success('Appointment status updated!');
      return { success: true };
    } catch (error) {
      const message = error.response?.data?.message || 'Failed to update appointment';
      toast.error(message);
      return { success: false, error: message };
    }
  };

  // Cancel appointment
  const cancelAppointment = async (appointmentId) => {
    return updateAppointmentStatus(appointmentId, 'cancelled');
  };

  // Load data when user changes
  useEffect(() => {
    if (user) {
      fetchAppointments();
      fetchServices();
      if (user.role === 'patient') {
        fetchDoctors();
      }
    }
  }, [user]);

  const value = {
    appointments,
    services,
    doctors,
    loading,
    fetchAppointments,
    fetchServices,
    fetchDoctors,
    bookAppointment,
    updateAppointmentStatus,
    cancelAppointment,
  };

  return (
    <AppointmentContext.Provider value={value}>
      {children}
    </AppointmentContext.Provider>
  );
};
