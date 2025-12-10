import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../contexts/AuthContext';
import { useAppointments } from '../../contexts/AppointmentContext';
import DatePicker from 'react-datepicker';
import "react-datepicker/dist/react-datepicker.css";
import {
  Calendar,
  Clock,
  User,
  MapPin,
  CreditCard,
  CheckCircle,
  ArrowLeft,
  Stethoscope
} from 'lucide-react';

const BookAppointment = () => {
  const navigate = useNavigate();
  const { user } = useAuth();
  const { services, doctors, bookAppointment, loading } = useAppointments();

  const [step, setStep] = useState(1);
  const [formData, setFormData] = useState({
    service_id: '',
    doctor_id: '',
    appointment_date: null,
    appointment_time: '',
    address_id: '',
    notes: ''
  });

  const [availableTimes, setAvailableTimes] = useState([]);
  const [bookingLoading, setBookingLoading] = useState(false);

  // Generate available time slots
  const generateTimeSlots = () => {
    const slots = [];
    for (let hour = 9; hour <= 17; hour++) {
      for (let minute of [0, 30]) {
        const timeString = `${hour.toString().padStart(2, '0')}:${minute.toString().padStart(2, '0')}`;
        slots.push(timeString);
      }
    }
    return slots;
  };

  useEffect(() => {
    setAvailableTimes(generateTimeSlots());
  }, []);

  const handleInputChange = (field, value) => {
    setFormData(prev => ({
      ...prev,
      [field]: value
    }));
  };

  const nextStep = () => {
    if (step < 4) {
      setStep(step + 1);
    }
  };

  const prevStep = () => {
    if (step > 1) {
      setStep(step - 1);
    }
  };

  const handleSubmit = async () => {
    setBookingLoading(true);

    try {
      // Combine date and time
      const dateTime = new Date(formData.appointment_date);
      const [hours, minutes] = formData.appointment_time.split(':');
      dateTime.setHours(parseInt(hours), parseInt(minutes), 0, 0);

      const appointmentData = {
        patient_id: user.id,
        service_id: parseInt(formData.service_id),
        doctor_id: formData.doctor_id ? parseInt(formData.doctor_id) : null,
        appointment_date: dateTime.toISOString(),
        address_id: formData.address_id ? parseInt(formData.address_id) : null,
        notes: formData.notes
      };

      const result = await bookAppointment(appointmentData);

      if (result.success) {
        setStep(5); // Success step
      }
    } catch (error) {
      console.error('Booking error:', error);
    } finally {
      setBookingLoading(false);
    }
  };

  const selectedService = services.find(s => s.id === parseInt(formData.service_id));
  const selectedDoctor = doctors.find(d => d.id === parseInt(formData.doctor_id));

  const renderStepIndicator = () => (
    <div className="flex items-center justify-center mb-8">
      {[1, 2, 3, 4].map((stepNum) => (
        <div key={stepNum} className="flex items-center">
          <div className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-medium ${
            step >= stepNum
              ? 'bg-primary-600 text-white'
              : 'bg-secondary-200 text-secondary-600'
          }`}>
            {stepNum}
          </div>
          {stepNum < 4 && (
            <div className={`w-12 h-0.5 mx-2 ${
              step > stepNum ? 'bg-primary-600' : 'bg-secondary-200'
            }`} />
          )}
        </div>
      ))}
    </div>
  );

  const renderStep1 = () => (
    <div className="space-y-6">
      <div>
        <h3 className="text-lg font-semibold text-secondary-900 mb-4">Select Service</h3>
        <div className="grid gap-4">
          {services.map((service) => (
            <div
              key={service.id}
              onClick={() => handleInputChange('service_id', service.id.toString())}
              className={`p-4 border-2 rounded-lg cursor-pointer transition-all ${
                formData.service_id === service.id.toString()
                  ? 'border-primary-500 bg-primary-50'
                  : 'border-secondary-200 hover:border-secondary-300'
              }`}
            >
              <div className="flex items-center justify-between">
                <div>
                  <h4 className="font-medium text-secondary-900">{service.name}</h4>
                  <p className="text-sm text-secondary-600 mt-1">{service.description}</p>
                  <p className="text-sm font-medium text-primary-600 mt-2">
                    ${service.base_price} • {service.duration_minutes} minutes
                  </p>
                </div>
                {formData.service_id === service.id.toString() && (
                  <CheckCircle className="h-6 w-6 text-primary-600" />
                )}
              </div>
            </div>
          ))}
        </div>
      </div>

      <div className="flex justify-end">
        <button
          onClick={nextStep}
          disabled={!formData.service_id}
          className="btn-primary disabled:opacity-50 disabled:cursor-not-allowed"
        >
          Next: Choose Doctor
        </button>
      </div>
    </div>
  );

  const renderStep2 = () => (
    <div className="space-y-6">
      <div>
        <h3 className="text-lg font-semibold text-secondary-900 mb-4">Choose Doctor (Optional)</h3>
        <p className="text-secondary-600 mb-4">
          You can book with a specific doctor or leave it open for any available doctor.
        </p>

        <div className="grid gap-4">
          <div
            onClick={() => handleInputChange('doctor_id', '')}
            className={`p-4 border-2 rounded-lg cursor-pointer transition-all ${
              formData.doctor_id === ''
                ? 'border-primary-500 bg-primary-50'
                : 'border-secondary-200 hover:border-secondary-300'
            }`}
          >
            <div className="flex items-center justify-between">
              <div>
                <h4 className="font-medium text-secondary-900">Any Available Doctor</h4>
                <p className="text-sm text-secondary-600">We'll assign the best doctor for you</p>
              </div>
              {formData.doctor_id === '' && (
                <CheckCircle className="h-6 w-6 text-primary-600" />
              )}
            </div>
          </div>

          {doctors.map((doctor) => (
            <div
              key={doctor.id}
              onClick={() => handleInputChange('doctor_id', doctor.id.toString())}
              className={`p-4 border-2 rounded-lg cursor-pointer transition-all ${
                formData.doctor_id === doctor.id.toString()
                  ? 'border-primary-500 bg-primary-50'
                  : 'border-secondary-200 hover:border-secondary-300'
              }`}
            >
              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-4">
                  <div className="w-12 h-12 bg-primary-100 rounded-full flex items-center justify-center">
                    <User className="h-6 w-6 text-primary-600" />
                  </div>
                  <div>
                    <h4 className="font-medium text-secondary-900">
                      Dr. {doctor.first_name} {doctor.last_name}
                    </h4>
                    <p className="text-sm text-secondary-600">
                      {doctor.doctor_profile?.specialization || 'General Practice'}
                    </p>
                  </div>
                </div>
                {formData.doctor_id === doctor.id.toString() && (
                  <CheckCircle className="h-6 w-6 text-primary-600" />
                )}
              </div>
            </div>
          ))}
        </div>
      </div>

      <div className="flex justify-between">
        <button onClick={prevStep} className="btn-secondary">
          Back
        </button>
        <button onClick={nextStep} className="btn-primary">
          Next: Select Date & Time
        </button>
      </div>
    </div>
  );

  const renderStep3 = () => (
    <div className="space-y-6">
      <div>
        <h3 className="text-lg font-semibold text-secondary-900 mb-4">Select Date & Time</h3>

        <div className="grid md:grid-cols-2 gap-6">
          {/* Date Picker */}
          <div>
            <label className="label">Appointment Date</label>
            <DatePicker
              selected={formData.appointment_date}
              onChange={(date) => handleInputChange('appointment_date', date)}
              minDate={new Date()}
              dateFormat="MMMM d, yyyy"
              className="input-field"
              placeholderText="Select a date"
            />
          </div>

          {/* Time Slots */}
          <div>
            <label className="label">Available Times</label>
            <div className="grid grid-cols-3 gap-2 max-h-48 overflow-y-auto">
              {availableTimes.map((time) => (
                <button
                  key={time}
                  onClick={() => handleInputChange('appointment_time', time)}
                  className={`p-2 text-sm border rounded-lg transition-colors ${
                    formData.appointment_time === time
                      ? 'border-primary-500 bg-primary-50 text-primary-700'
                      : 'border-secondary-200 hover:border-secondary-300'
                  }`}
                >
                  {time}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Notes */}
        <div className="mt-6">
          <label className="label">Additional Notes (Optional)</label>
          <textarea
            value={formData.notes}
            onChange={(e) => handleInputChange('notes', e.target.value)}
            className="input-field"
            rows={3}
            placeholder="Any specific concerns or requirements..."
          />
        </div>
      </div>

      <div className="flex justify-between">
        <button onClick={prevStep} className="btn-secondary">
          Back
        </button>
        <button
          onClick={nextStep}
          disabled={!formData.appointment_date || !formData.appointment_time}
          className="btn-primary disabled:opacity-50 disabled:cursor-not-allowed"
        >
          Next: Review & Confirm
        </button>
      </div>
    </div>
  );

  const renderStep4 = () => (
    <div className="space-y-6">
      <div>
        <h3 className="text-lg font-semibold text-secondary-900 mb-4">Review Your Appointment</h3>

        <div className="space-y-4">
          {/* Service */}
          <div className="flex items-center justify-between p-4 bg-secondary-50 rounded-lg">
            <div className="flex items-center space-x-3">
              <Stethoscope className="h-5 w-5 text-secondary-600" />
              <div>
                <p className="font-medium text-secondary-900">Service</p>
                <p className="text-secondary-600">{selectedService?.name}</p>
              </div>
            </div>
            <span className="font-medium text-secondary-900">${selectedService?.base_price}</span>
          </div>

          {/* Doctor */}
          <div className="flex items-center justify-between p-4 bg-secondary-50 rounded-lg">
            <div className="flex items-center space-x-3">
              <User className="h-5 w-5 text-secondary-600" />
              <div>
                <p className="font-medium text-secondary-900">Doctor</p>
                <p className="text-secondary-600">
                  {selectedDoctor ? `Dr. ${selectedDoctor.first_name} ${selectedDoctor.last_name}` : 'Any Available Doctor'}
                </p>
              </div>
            </div>
          </div>

          {/* Date & Time */}
          <div className="flex items-center justify-between p-4 bg-secondary-50 rounded-lg">
            <div className="flex items-center space-x-3">
              <Calendar className="h-5 w-5 text-secondary-600" />
              <div>
                <p className="font-medium text-secondary-900">Date & Time</p>
                <p className="text-secondary-600">
                  {formData.appointment_date?.toLocaleDateString('en-US', {
                    weekday: 'long',
                    year: 'numeric',
                    month: 'long',
                    day: 'numeric'
                  })} at {formData.appointment_time}
                </p>
              </div>
            </div>
          </div>

          {/* Duration */}
          <div className="flex items-center justify-between p-4 bg-secondary-50 rounded-lg">
            <div className="flex items-center space-x-3">
              <Clock className="h-5 w-5 text-secondary-600" />
              <div>
                <p className="font-medium text-secondary-900">Duration</p>
                <p className="text-secondary-600">{selectedService?.duration_minutes} minutes</p>
              </div>
            </div>
          </div>

          {/* Notes */}
          {formData.notes && (
            <div className="p-4 bg-secondary-50 rounded-lg">
              <p className="font-medium text-secondary-900 mb-2">Notes</p>
              <p className="text-secondary-600">{formData.notes}</p>
            </div>
          )}
        </div>

        {/* Total */}
        <div className="mt-6 p-4 bg-primary-50 border border-primary-200 rounded-lg">
          <div className="flex items-center justify-between">
            <span className="text-lg font-semibold text-secondary-900">Total Amount</span>
            <span className="text-2xl font-bold text-primary-600">${selectedService?.base_price}</span>
          </div>
        </div>
      </div>

      <div className="flex justify-between">
        <button onClick={prevStep} className="btn-secondary">
          Back
        </button>
        <button
          onClick={handleSubmit}
          disabled={bookingLoading}
          className="btn-primary disabled:opacity-50 disabled:cursor-not-allowed"
        >
          {bookingLoading ? 'Booking Appointment...' : 'Confirm Booking'}
        </button>
      </div>
    </div>
  );

  const renderSuccess = () => (
    <div className="text-center py-12">
      <div className="w-16 h-16 bg-success-100 rounded-full flex items-center justify-center mx-auto mb-4">
        <CheckCircle className="h-8 w-8 text-success-600" />
      </div>
      <h3 className="text-2xl font-bold text-secondary-900 mb-2">Appointment Booked!</h3>
      <p className="text-secondary-600 mb-6">
        Your appointment has been successfully scheduled. You'll receive a confirmation email shortly.
      </p>

      <div className="space-y-4">
        <button
          onClick={() => navigate('/patient/appointments')}
          className="btn-primary mr-4"
        >
          View My Appointments
        </button>
        <button
          onClick={() => navigate('/patient/dashboard')}
          className="btn-secondary"
        >
          Back to Dashboard
        </button>
      </div>
    </div>
  );

  const renderCurrentStep = () => {
    switch (step) {
      case 1: return renderStep1();
      case 2: return renderStep2();
      case 3: return renderStep3();
      case 4: return renderStep4();
      case 5: return renderSuccess();
      default: return renderStep1();
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-96">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary-600"></div>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto">
      {/* Header */}
      <div className="flex items-center mb-6">
        <button
          onClick={() => navigate('/patient/dashboard')}
          className="flex items-center text-secondary-600 hover:text-secondary-900 mr-4"
        >
          <ArrowLeft className="h-5 w-5 mr-2" />
          Back to Dashboard
        </button>
        <div>
          <h1 className="text-2xl font-bold text-secondary-900">Book Appointment</h1>
          <p className="text-secondary-600">Schedule your healthcare appointment</p>
        </div>
      </div>

      {/* Progress Indicator */}
      {step < 5 && renderStepIndicator()}

      {/* Current Step Content */}
      <div className="card">
        {renderCurrentStep()}
      </div>
    </div>
  );
};

export default BookAppointment;
