import { useState, useEffect } from 'react';
import { useAuth } from '../../contexts/AuthContext';
import { User, Stethoscope, Mail, Phone, FileText, Clock, DollarSign, Award, Save } from 'lucide-react';
import toast from 'react-hot-toast';

const DoctorProfile = () => {
  const { user, updateProfile } = useAuth();
  const [loading, setLoading] = useState(false);
  const [isEditing, setIsEditing] = useState(false);

  const [formData, setFormData] = useState({
    firstName: '',
    lastName: '',
    email: '',
    doctorProfile: {
      specialization: '',
      bio: '',
      hourly_rate: '',
      license_number: '',
      availability_hours: ''
    }
  });

  useEffect(() => {
    if (user) {
      setFormData({
        firstName: user.first_name || '',
        lastName: user.last_name || '',
        email: user.email || '',
        doctorProfile: {
          specialization: user.doctor_profile?.specialization || '',
          bio: user.doctor_profile?.bio || '',
          hourly_rate: user.doctor_profile?.hourly_rate || '',
          license_number: user.doctor_profile?.license_number || '',
          availability_hours: user.doctor_profile?.availability_hours || ''
        }
      });
    }
  }, [user]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    if (name.startsWith('dp_')) {
      const field = name.replace('dp_', '');
      setFormData(prev => ({
        ...prev,
        doctorProfile: {
          ...prev.doctorProfile,
          [field]: value
        }
      }));
    } else {
      setFormData(prev => ({
        ...prev,
        [name]: value
      }));
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const result = await updateProfile(formData);
      if (result.success) {
        setIsEditing(false);
        toast.success('Profile updated successfully');
      }
    } catch (error) {
      console.error('Error updating profile:', error);
      toast.error('Failed to update profile');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-2xl font-bold text-secondary-900">Doctor Profile</h1>
          <p className="text-secondary-600">Manage your professional information</p>
        </div>
        <button
          onClick={() => setIsEditing(!isEditing)}
          className={`btn-${isEditing ? 'secondary' : 'primary'}`}
        >
          {isEditing ? 'Cancel Editing' : 'Edit Profile'}
        </button>
      </div>

      <form onSubmit={handleSubmit} className="space-y-6">
        {/* Basic Information */}
        <div className="card">
          <h2 className="text-lg font-semibold text-secondary-900 mb-4 flex items-center">
            <User className="h-5 w-5 mr-2 text-primary-600" />
            Basic Information
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <label className="label">First Name</label>
              <input
                type="text"
                name="firstName"
                value={formData.firstName}
                onChange={handleChange}
                disabled={!isEditing}
                className="input-field disabled:bg-secondary-50 disabled:text-secondary-500"
                required
              />
            </div>
            <div>
              <label className="label">Last Name</label>
              <input
                type="text"
                name="lastName"
                value={formData.lastName}
                onChange={handleChange}
                disabled={!isEditing}
                className="input-field disabled:bg-secondary-50 disabled:text-secondary-500"
                required
              />
            </div>
            <div>
              <label className="label">Email Address</label>
              <div className="relative">
                <Mail className="absolute left-3 top-1/2 transform -translate-y-1/2 h-5 w-5 text-secondary-400" />
                <input
                  type="email"
                  name="email"
                  value={formData.email}
                  onChange={handleChange}
                  disabled={!isEditing}
                  className="input-field pl-10 disabled:bg-secondary-50 disabled:text-secondary-500"
                  required
                />
              </div>
            </div>
            <div>
              <label className="label">Phone Number</label>
              <div className="relative">
                <Phone className="absolute left-3 top-1/2 transform -translate-y-1/2 h-5 w-5 text-secondary-400" />
                <input
                  type="tel"
                  value={user?.phone_number || ''}
                  disabled={true}
                  className="input-field pl-10 bg-secondary-50 text-secondary-500 cursor-not-allowed"
                />
              </div>
              <p className="text-xs text-secondary-500 mt-1">Contact admin to change phone number</p>
            </div>
          </div>
        </div>

        {/* Professional Details */}
        <div className="card">
          <h2 className="text-lg font-semibold text-secondary-900 mb-4 flex items-center">
            <Stethoscope className="h-5 w-5 mr-2 text-primary-600" />
            Professional Details
          </h2>
          <div className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <label className="label">Specialization</label>
                <input
                  type="text"
                  name="dp_specialization"
                  value={formData.doctorProfile.specialization}
                  onChange={handleChange}
                  disabled={!isEditing}
                  className="input-field disabled:bg-secondary-50 disabled:text-secondary-500"
                  placeholder="e.g., Cardiology, Pediatrics"
                  required
                />
              </div>
              <div>
                <label className="label">License Number</label>
                <div className="relative">
                  <Award className="absolute left-3 top-1/2 transform -translate-y-1/2 h-5 w-5 text-secondary-400" />
                  <input
                    type="text"
                    name="dp_license_number"
                    value={formData.doctorProfile.license_number}
                    onChange={handleChange}
                    disabled={!isEditing}
                    className="input-field pl-10 disabled:bg-secondary-50 disabled:text-secondary-500"
                    placeholder="Medical License #"
                  />
                </div>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <label className="label">Hourly Rate ($)</label>
                <div className="relative">
                  <DollarSign className="absolute left-3 top-1/2 transform -translate-y-1/2 h-5 w-5 text-secondary-400" />
                  <input
                    type="number"
                    name="dp_hourly_rate"
                    value={formData.doctorProfile.hourly_rate}
                    onChange={handleChange}
                    disabled={!isEditing}
                    className="input-field pl-10 disabled:bg-secondary-50 disabled:text-secondary-500"
                    placeholder="0.00"
                    min="0"
                    step="0.01"
                  />
                </div>
              </div>
              <div>
                <label className="label">Availability Hours</label>
                <div className="relative">
                  <Clock className="absolute left-3 top-1/2 transform -translate-y-1/2 h-5 w-5 text-secondary-400" />
                  <input
                    type="text"
                    name="dp_availability_hours"
                    value={formData.doctorProfile.availability_hours}
                    onChange={handleChange}
                    disabled={!isEditing}
                    className="input-field pl-10 disabled:bg-secondary-50 disabled:text-secondary-500"
                    placeholder="e.g., Mon-Fri 9AM-5PM"
                  />
                </div>
              </div>
            </div>

            <div>
              <label className="label">Professional Bio</label>
              <div className="relative">
                <FileText className="absolute left-3 top-3 h-5 w-5 text-secondary-400" />
                <textarea
                  name="dp_bio"
                  value={formData.doctorProfile.bio}
                  onChange={handleChange}
                  disabled={!isEditing}
                  rows={4}
                  className="input-field pl-10 disabled:bg-secondary-50 disabled:text-secondary-500"
                  placeholder="Tell patients about your experience and medical philosophy..."
                />
              </div>
            </div>
          </div>
        </div>

        {isEditing && (
          <div className="flex justify-end">
            <button
              type="submit"
              disabled={loading}
              className="btn-primary flex items-center space-x-2"
            >
              <Save size={20} />
              <span>{loading ? 'Saving Changes...' : 'Save Profile'}</span>
            </button>
          </div>
        )}
      </form>
    </div>
  );
};

export default DoctorProfile;
