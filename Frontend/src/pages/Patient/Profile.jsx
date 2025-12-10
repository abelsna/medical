import { useState, useEffect } from 'react';
import { useAuth } from '../../contexts/AuthContext';
import {
  User,
  MapPin,
  Phone,
  Mail,
  Edit,
  Plus,
  Trash2,
  Save,
  X,
  CheckCircle
} from 'lucide-react';

const PatientProfile = () => {
  const { user, updateProfile } = useAuth();
  const [activeTab, setActiveTab] = useState('personal');
  const [loading, setLoading] = useState(false);
  const [addresses, setAddresses] = useState([]);
  const [editingProfile, setEditingProfile] = useState(false);
  const [editingAddress, setEditingAddress] = useState(null);

  // Profile form state
  const [profileData, setProfileData] = useState({
    first_name: user?.first_name || '',
    last_name: user?.last_name || '',
    phone_number: user?.phone_number || '',
    email: user?.email || ''
  });

  // Address form state
  const [addressData, setAddressData] = useState({
    label: '',
    address_line1: '',
    address_line2: '',
    city: '',
    state_region: '',
    zip_code: '',
    country: 'Ethiopia',
    is_default: false
  });

  // Fetch user addresses
  const fetchAddresses = async () => {
    try {
      const response = await fetch('/api/user-addresses', {
        headers: {
          'Authorization': `Bearer ${localStorage.getItem('token')}`
        }
      });
      const data = await response.json();
      setAddresses(data.addresses || []);
    } catch (error) {
      console.error('Error fetching addresses:', error);
    }
  };

  useEffect(() => {
    fetchAddresses();
  }, []);

  const handleProfileUpdate = async () => {
    setLoading(true);
    try {
      const result = await updateProfile(profileData);
      if (result.success) {
        setEditingProfile(false);
      }
    } catch (error) {
      console.error('Error updating profile:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleAddressSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);

    try {
      const url = editingAddress ? `/api/user-addresses/${editingAddress.id}` : '/api/user-addresses';
      const method = editingAddress ? 'PUT' : 'POST';

      const response = await fetch(url, {
        method,
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${localStorage.getItem('token')}`
        },
        body: JSON.stringify(addressData)
      });

      if (response.ok) {
        await fetchAddresses();
        setEditingAddress(null);
        setAddressData({
          label: '',
          address_line1: '',
          address_line2: '',
          city: '',
          state_region: '',
          zip_code: '',
          country: 'Ethiopia',
          is_default: false
        });
      }
    } catch (error) {
      console.error('Error saving address:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleAddressEdit = (address) => {
    setEditingAddress(address);
    setAddressData({
      label: address.label,
      address_line1: address.address_line1,
      address_line2: address.address_line2 || '',
      city: address.city,
      state_region: address.state_region || '',
      zip_code: address.zip_code || '',
      country: address.country,
      is_default: address.is_default
    });
  };

  const handleAddressDelete = async (addressId) => {
    if (window.confirm('Are you sure you want to delete this address?')) {
      try {
        const response = await fetch(`/api/user-addresses/${addressId}`, {
          method: 'DELETE',
          headers: {
            'Authorization': `Bearer ${localStorage.getItem('token')}`
          }
        });

        if (response.ok) {
          await fetchAddresses();
        }
      } catch (error) {
        console.error('Error deleting address:', error);
      }
    }
  };

  const handleSetDefaultAddress = async (addressId) => {
    try {
      const response = await fetch(`/api/user-addresses/${addressId}/default`, {
        method: 'PUT',
        headers: {
          'Authorization': `Bearer ${localStorage.getItem('token')}`
        }
      });

      if (response.ok) {
        await fetchAddresses();
      }
    } catch (error) {
      console.error('Error setting default address:', error);
    }
  };

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold text-secondary-900">My Profile</h1>
        <p className="text-secondary-600">Manage your personal information and addresses</p>
      </div>

      {/* Tab Navigation */}
      <div className="border-b border-secondary-200">
        <nav className="flex space-x-8">
          {[
            { id: 'personal', label: 'Personal Information', icon: User },
            { id: 'addresses', label: 'Addresses', icon: MapPin }
          ].map((tab) => {
            const Icon = tab.icon;
            return (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`flex items-center py-4 px-1 border-b-2 font-medium text-sm transition-colors ${
                  activeTab === tab.id
                    ? 'border-primary-500 text-primary-600'
                    : 'border-transparent text-secondary-500 hover:text-secondary-700'
                }`}
              >
                <Icon className="h-4 w-4 mr-2" />
                {tab.label}
              </button>
            );
          })}
        </nav>
      </div>

      {/* Personal Information Tab */}
      {activeTab === 'personal' && (
        <div className="card">
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-lg font-semibold text-secondary-900">Personal Information</h2>
            {!editingProfile && (
              <button
                onClick={() => setEditingProfile(true)}
                className="flex items-center text-primary-600 hover:text-primary-700 font-medium"
              >
                <Edit className="h-4 w-4 mr-2" />
                Edit
              </button>
            )}
          </div>

          {editingProfile ? (
            <form onSubmit={(e) => { e.preventDefault(); handleProfileUpdate(); }} className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <label className="label">First Name</label>
                  <input
                    type="text"
                    value={profileData.first_name}
                    onChange={(e) => setProfileData({...profileData, first_name: e.target.value})}
                    className="input-field"
                    required
                  />
                </div>

                <div>
                  <label className="label">Last Name</label>
                  <input
                    type="text"
                    value={profileData.last_name}
                    onChange={(e) => setProfileData({...profileData, last_name: e.target.value})}
                    className="input-field"
                    required
                  />
                </div>

                <div>
                  <label className="label">Email</label>
                  <input
                    type="email"
                    value={profileData.email}
                    onChange={(e) => setProfileData({...profileData, email: e.target.value})}
                    className="input-field"
                    required
                  />
                </div>

                <div>
                  <label className="label">Phone Number</label>
                  <input
                    type="tel"
                    value={profileData.phone_number}
                    onChange={(e) => setProfileData({...profileData, phone_number: e.target.value})}
                    className="input-field"
                  />
                </div>
              </div>

              <div className="flex justify-end space-x-4">
                <button
                  type="button"
                  onClick={() => {
                    setEditingProfile(false);
                    setProfileData({
                      first_name: user?.first_name || '',
                      last_name: user?.last_name || '',
                      phone_number: user?.phone_number || '',
                      email: user?.email || ''
                    });
                  }}
                  className="btn-secondary"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={loading}
                  className="btn-primary disabled:opacity-50"
                >
                  {loading ? 'Saving...' : 'Save Changes'}
                </button>
              </div>
            </form>
          ) : (
            <div className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="flex items-center p-4 bg-secondary-50 rounded-lg">
                  <User className="h-5 w-5 text-secondary-400 mr-3" />
                  <div>
                    <p className="text-sm text-secondary-500">Full Name</p>
                    <p className="font-medium text-secondary-900">
                      {user?.first_name} {user?.last_name}
                    </p>
                  </div>
                </div>

                <div className="flex items-center p-4 bg-secondary-50 rounded-lg">
                  <Mail className="h-5 w-5 text-secondary-400 mr-3" />
                  <div>
                    <p className="text-sm text-secondary-500">Email</p>
                    <p className="font-medium text-secondary-900">{user?.email}</p>
                  </div>
                </div>

                <div className="flex items-center p-4 bg-secondary-50 rounded-lg">
                  <Phone className="h-5 w-5 text-secondary-400 mr-3" />
                  <div>
                    <p className="text-sm text-secondary-500">Phone Number</p>
                    <p className="font-medium text-secondary-900">
                      {user?.phone_number || 'Not provided'}
                    </p>
                  </div>
                </div>

                <div className="flex items-center p-4 bg-secondary-50 rounded-lg">
                  <CheckCircle className="h-5 w-5 text-secondary-400 mr-3" />
                  <div>
                    <p className="text-sm text-secondary-500">Account Status</p>
                    <p className="font-medium text-success-600">Active</p>
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>
      )}

      {/* Addresses Tab */}
      {activeTab === 'addresses' && (
        <div className="space-y-6">
          {/* Add New Address Button */}
          <div className="flex justify-between items-center">
            <h2 className="text-lg font-semibold text-secondary-900">My Addresses</h2>
            <button
              onClick={() => setEditingAddress({})}
              className="flex items-center btn-primary"
            >
              <Plus className="h-4 w-4 mr-2" />
              Add Address
            </button>
          </div>

          {/* Address Form */}
          {(editingAddress !== null) && (
            <div className="card">
              <h3 className="text-lg font-semibold text-secondary-900 mb-4">
                {editingAddress.id ? 'Edit Address' : 'Add New Address'}
              </h3>

              <form onSubmit={handleAddressSubmit} className="space-y-6">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="md:col-span-2">
                    <label className="label">Label (e.g., Home, Work)</label>
                    <input
                      type="text"
                      value={addressData.label}
                      onChange={(e) => setAddressData({...addressData, label: e.target.value})}
                      className="input-field"
                      placeholder="Home"
                      required
                    />
                  </div>

                  <div className="md:col-span-2">
                    <label className="label">Address Line 1</label>
                    <input
                      type="text"
                      value={addressData.address_line1}
                      onChange={(e) => setAddressData({...addressData, address_line1: e.target.value})}
                      className="input-field"
                      placeholder="Street address"
                      required
                    />
                  </div>

                  <div className="md:col-span-2">
                    <label className="label">Address Line 2 (Optional)</label>
                    <input
                      type="text"
                      value={addressData.address_line2}
                      onChange={(e) => setAddressData({...addressData, address_line2: e.target.value})}
                      className="input-field"
                      placeholder="Apartment, suite, etc."
                    />
                  </div>

                  <div>
                    <label className="label">City</label>
                    <input
                      type="text"
                      value={addressData.city}
                      onChange={(e) => setAddressData({...addressData, city: e.target.value})}
                      className="input-field"
                      required
                    />
                  </div>

                  <div>
                    <label className="label">State/Region</label>
                    <input
                      type="text"
                      value={addressData.state_region}
                      onChange={(e) => setAddressData({...addressData, state_region: e.target.value})}
                      className="input-field"
                    />
                  </div>

                  <div>
                    <label className="label">ZIP Code</label>
                    <input
                      type="text"
                      value={addressData.zip_code}
                      onChange={(e) => setAddressData({...addressData, zip_code: e.target.value})}
                      className="input-field"
                    />
                  </div>

                  <div>
                    <label className="label">Country</label>
                    <select
                      value={addressData.country}
                      onChange={(e) => setAddressData({...addressData, country: e.target.value})}
                      className="input-field"
                    >
                      <option value="Ethiopia">Ethiopia</option>
                      <option value="Kenya">Kenya</option>
                      <option value="Tanzania">Tanzania</option>
                      <option value="Uganda">Uganda</option>
                    </select>
                  </div>
                </div>

                <div className="flex items-center">
                  <input
                    id="is_default"
                    type="checkbox"
                    checked={addressData.is_default}
                    onChange={(e) => setAddressData({...addressData, is_default: e.target.checked})}
                    className="h-4 w-4 text-primary-600 focus:ring-primary-500 border-secondary-300 rounded"
                  />
                  <label htmlFor="is_default" className="ml-2 text-sm text-secondary-700">
                    Set as default address
                  </label>
                </div>

                <div className="flex justify-end space-x-4">
                  <button
                    type="button"
                    onClick={() => {
                      setEditingAddress(null);
                      setAddressData({
                        label: '',
                        address_line1: '',
                        address_line2: '',
                        city: '',
                        state_region: '',
                        zip_code: '',
                        country: 'Ethiopia',
                        is_default: false
                      });
                    }}
                    className="btn-secondary"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={loading}
                    className="btn-primary disabled:opacity-50"
                  >
                    {loading ? 'Saving...' : 'Save Address'}
                  </button>
                </div>
              </form>
            </div>
          )}

          {/* Address List */}
          <div className="space-y-4">
            {addresses.length > 0 ? (
              addresses.map((address) => (
                <div key={address.id} className="card">
                  <div className="flex items-start justify-between">
                    <div className="flex-1">
                      <div className="flex items-center space-x-2 mb-2">
                        <h3 className="font-medium text-secondary-900">{address.label}</h3>
                        {address.is_default && (
                          <span className="px-2 py-1 text-xs font-medium bg-primary-100 text-primary-700 rounded-full">
                            Default
                          </span>
                        )}
                      </div>

                      <div className="text-secondary-600 space-y-1">
                        <p>{address.address_line1}</p>
                        {address.address_line2 && <p>{address.address_line2}</p>}
                        <p>
                          {address.city}
                          {address.state_region && `, ${address.state_region}`}
                          {address.zip_code && ` ${address.zip_code}`}
                        </p>
                        <p>{address.country}</p>
                      </div>
                    </div>

                    <div className="flex space-x-2 ml-4">
                      {!address.is_default && (
                        <button
                          onClick={() => handleSetDefaultAddress(address.id)}
                          className="p-2 text-secondary-400 hover:text-primary-600 transition-colors"
                          title="Set as default"
                        >
                          <CheckCircle className="h-4 w-4" />
                        </button>
                      )}

                      <button
                        onClick={() => handleAddressEdit(address)}
                        className="p-2 text-secondary-400 hover:text-secondary-600 transition-colors"
                        title="Edit address"
                      >
                        <Edit className="h-4 w-4" />
                      </button>

                      <button
                        onClick={() => handleAddressDelete(address.id)}
                        className="p-2 text-secondary-400 hover:text-danger-600 transition-colors"
                        title="Delete address"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  </div>
                </div>
              ))
            ) : (
              <div className="card">
                <div className="text-center py-8">
                  <MapPin className="h-12 w-12 text-secondary-400 mx-auto mb-4" />
                  <h3 className="text-lg font-medium text-secondary-900 mb-2">No addresses yet</h3>
                  <p className="text-secondary-600 mb-4">
                    Add your first address to make appointment booking easier.
                  </p>
                  <button
                    onClick={() => setEditingAddress({})}
                    className="btn-primary"
                  >
                    Add Your First Address
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};

export default PatientProfile;
