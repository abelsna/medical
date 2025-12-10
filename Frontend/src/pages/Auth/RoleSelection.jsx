import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../contexts/AuthContext';
import { Stethoscope, User, Shield, CheckCircle } from 'lucide-react';

const RoleSelection = () => {
  const [selectedRole, setSelectedRole] = useState('');
  const [loading, setLoading] = useState(false);
  const { user, updateProfile } = useAuth();
  const navigate = useNavigate();

  const roles = [
    {
      id: 'patient',
      title: 'Patient',
      description: 'Book appointments, manage health records, and access healthcare services.',
      icon: User,
      features: [
        'Book appointments with doctors',
        'View medical records',
        'Manage payments',
        '24/7 health support'
      ]
    },
    {
      id: 'doctor',
      title: 'Doctor',
      description: 'Manage appointments, create medical records, and provide healthcare services.',
      icon: Stethoscope,
      features: [
        'Manage patient appointments',
        'Create medical records',
        'Access patient history',
        'Professional dashboard'
      ]
    },
    {
      id: 'admin',
      title: 'Administrator',
      description: 'Oversee system operations, manage users, and configure services.',
      icon: Shield,
      features: [
        'User management',
        'System configuration',
        'Service management',
        'Analytics & reporting'
      ]
    }
  ];

  const handleRoleSelection = async () => {
    if (!selectedRole) return;

    setLoading(true);

    try {
      const result = await updateProfile({ role: selectedRole });

      if (result.success) {
        navigate(`/${selectedRole}/dashboard`);
      }
    } catch (error) {
      console.error('Role selection error:', error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-primary-50 via-white to-secondary-50 px-4 py-8">
      <div className="max-w-4xl w-full">
        {/* Header */}
        <div className="text-center mb-8">
          <div className="flex justify-center mb-4">
            <div className="w-16 h-16 bg-primary-100 rounded-full flex items-center justify-center">
              <Stethoscope className="h-8 w-8 text-primary-600" />
            </div>
          </div>
          <h2 className="text-3xl font-bold text-secondary-900 mb-2">
            Choose Your Role
          </h2>
          <p className="text-secondary-600 mb-8">
            Select how you want to use MedicalCare
          </p>
        </div>

        {/* Role Selection Cards */}
        <div className="grid md:grid-cols-3 gap-6 mb-8">
          {roles.map((role) => {
            const Icon = role.icon;
            const isSelected = selectedRole === role.id;

            return (
              <div
                key={role.id}
                onClick={() => setSelectedRole(role.id)}
                className={`card cursor-pointer transition-all duration-200 ${
                  isSelected
                    ? 'ring-2 ring-primary-500 bg-primary-50 border-primary-200'
                    : 'hover:shadow-medium'
                }`}
              >
                <div className="text-center mb-6">
                  <div className={`w-16 h-16 mx-auto mb-4 rounded-full flex items-center justify-center ${
                    isSelected ? 'bg-primary-100' : 'bg-secondary-100'
                  }`}>
                    <Icon className={`h-8 w-8 ${
                      isSelected ? 'text-primary-600' : 'text-secondary-600'
                    }`} />
                  </div>
                  <h3 className="text-xl font-semibold text-secondary-900 mb-2">
                    {role.title}
                  </h3>
                  <p className="text-secondary-600 text-sm">
                    {role.description}
                  </p>
                </div>

                <div className="space-y-2">
                  {role.features.map((feature, index) => (
                    <div key={index} className="flex items-center text-sm text-secondary-700">
                      <CheckCircle className="h-4 w-4 text-success-500 mr-2 flex-shrink-0" />
                      {feature}
                    </div>
                  ))}
                </div>

                {isSelected && (
                  <div className="mt-4 flex justify-center">
                    <div className="w-6 h-6 bg-primary-600 rounded-full flex items-center justify-center">
                      <CheckCircle className="h-4 w-4 text-white" />
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </div>

        {/* Continue Button */}
        <div className="text-center">
          <button
            onClick={handleRoleSelection}
            disabled={!selectedRole || loading}
            className="btn-primary px-8 py-3 text-lg disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {loading ? 'Setting up your account...' : 'Continue'}
          </button>

          {!selectedRole && (
            <p className="text-secondary-500 text-sm mt-2">
              Please select a role to continue
            </p>
          )}
        </div>

        {/* Welcome Message */}
        <div className="mt-8 text-center">
          <p className="text-secondary-600">
            Welcome, <span className="font-medium text-secondary-900">
              {user?.first_name} {user?.last_name}
            </span>!
          </p>
          <p className="text-sm text-secondary-500 mt-1">
            Complete your setup to access your personalized dashboard
          </p>
        </div>
      </div>
    </div>
  );
};

export default RoleSelection;
