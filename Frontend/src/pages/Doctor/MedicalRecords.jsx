import { useState, useEffect } from 'react';
import axios from 'axios';
import { FileText, Plus, Search, User, Calendar, X, ChevronDown, ChevronUp } from 'lucide-react';
import toast from 'react-hot-toast';

const MedicalRecords = () => {
  const [records, setRecords] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [appointments, setAppointments] = useState([]);
  const [expandedRecord, setExpandedRecord] = useState(null);

  const [formData, setFormData] = useState({
    appointment_id: '',
    diagnosis: '',
    prescription: '',
    treatment_notes: ''
  });

  useEffect(() => {
    fetchRecords();
    fetchAppointments();
  }, []);

  const fetchRecords = async () => {
    try {
      const response = await axios.get('/api/medical-records');
      setRecords(response.data);
    } catch (error) {
      console.error('Error fetching records:', error);
      toast.error('Failed to load medical records');
    } finally {
      setLoading(false);
    }
  };

  const fetchAppointments = async () => {
    try {
      // Get all appointments to populate the dropdown
      const response = await axios.get('/api/appointments');
      // Filter for appointments that are confirmed or pending and ideally don't have a record yet
      // For simplicity/demo ensuring they can at least select something
      setAppointments(response.data.filter(apt => apt.status !== 'cancelled'));
    } catch (error) {
      console.error('Error fetching appointments:', error);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      await axios.post('/api/medical-records', formData);
      toast.success('Medical record created successfully');
      setIsModalOpen(false);
      setFormData({
        appointment_id: '',
        diagnosis: '',
        prescription: '',
        treatment_notes: ''
      });
      fetchRecords();
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to create record');
    }
  };

  const toggleExpand = (id) => {
    if (expandedRecord === id) {
      setExpandedRecord(null);
    } else {
      setExpandedRecord(id);
    }
  };

  const filteredRecords = records.filter(record =>
    record.patient?.first_name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    record.patient?.last_name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    record.diagnosis.toLowerCase().includes(searchTerm.toLowerCase())
  );

  if (loading) return <div>Loading...</div>;

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center bg-white p-6 rounded-xl shadow-soft">
        <div>
          <h1 className="text-2xl font-bold text-secondary-900">Medical Records</h1>
          <p className="text-secondary-600">Access and manage patient medical history</p>
        </div>
        <button
          onClick={() => setIsModalOpen(true)}
          className="btn-primary flex items-center space-x-2"
        >
          <Plus size={20} />
          <span>New Record</span>
        </button>
      </div>

      {/* Search */}
      <div className="bg-white p-4 rounded-xl shadow-soft">
        <div className="relative">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-secondary-400" size={20} />
          <input
            type="text"
            placeholder="Search by patient name or diagnosis..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="input-field pl-10"
          />
        </div>
      </div>

      {/* Records List */}
      <div className="space-y-4">
        {filteredRecords.length > 0 ? (
          filteredRecords.map((record) => (
            <div key={record.id} className="card transition-all duration-300">
              <div
                className="flex items-center justify-between cursor-pointer"
                onClick={() => toggleExpand(record.id)}
              >
                <div className="flex items-center space-x-4">
                  <div className="w-12 h-12 bg-primary-100 rounded-full flex items-center justify-center">
                    <FileText className="h-6 w-6 text-primary-600" />
                  </div>
                  <div>
                    <h3 className="font-semibold text-secondary-900">
                      {record.patient?.first_name} {record.patient?.last_name}
                    </h3>
                    <p className="text-secondary-600 font-medium">{record.diagnosis}</p>
                    <p className="text-sm text-secondary-500">
                      {new Date(record.created_at).toLocaleDateString()}
                    </p>
                  </div>
                </div>
                <div>
                  {expandedRecord === record.id ? (
                    <ChevronUp className="h-5 w-5 text-secondary-400" />
                  ) : (
                    <ChevronDown className="h-5 w-5 text-secondary-400" />
                  )}
                </div>
              </div>

              {expandedRecord === record.id && (
                <div className="mt-4 pt-4 border-t border-secondary-100 space-y-4 animate-fadeIn">
                  <div className="grid md:grid-cols-2 gap-4">
                    <div>
                      <h4 className="text-sm font-semibold text-secondary-700 mb-1">Prescription</h4>
                      <div className="p-3 bg-secondary-50 rounded-lg text-secondary-600 whitespace-pre-line">
                        {record.prescription || 'No prescription specified'}
                      </div>
                    </div>
                    <div>
                      <h4 className="text-sm font-semibold text-secondary-700 mb-1">Treatment Notes</h4>
                      <div className="p-3 bg-secondary-50 rounded-lg text-secondary-600 whitespace-pre-line">
                        {record.treatment_notes || 'No notes provided'}
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center text-sm text-secondary-500 mt-2">
                    <Calendar className="h-4 w-4 mr-1" />
                    <span className="mr-4">
                      Appointment Date: {record.appointment ? new Date(record.appointment.appointment_date).toLocaleDateString() : 'N/A'}
                    </span>
                    <User className="h-4 w-4 mr-1" />
                    <span>Dr. {record.doctor?.first_name} {record.doctor?.last_name}</span>
                  </div>
                </div>
              )}
            </div>
          ))
        ) : (
          <div className="text-center py-12 bg-white rounded-xl shadow-soft">
            <FileText className="h-12 w-12 text-secondary-400 mx-auto mb-4" />
            <h3 className="text-lg font-medium text-secondary-900 mb-2">No records found</h3>
            <p className="text-secondary-600">Create a new medical record to get started</p>
          </div>
        )}
      </div>

      {/* Create Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-50 p-4">
          <div className="bg-white rounded-xl shadow-hard max-w-lg w-full max-h-[90vh] overflow-y-auto">
            <div className="p-6 border-b border-secondary-100 flex justify-between items-center">
              <h2 className="text-xl font-bold text-secondary-900">New Medical Record</h2>
              <button
                onClick={() => setIsModalOpen(false)}
                className="text-secondary-400 hover:text-secondary-600"
              >
                <X size={24} />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="p-6 space-y-4">
              <div>
                <label className="label">Select Appointment</label>
                <select
                  required
                  value={formData.appointment_id}
                  onChange={(e) => setFormData({ ...formData, appointment_id: e.target.value })}
                  className="input-field"
                >
                  <option value="">Choose a patient appointment...</option>
                  {appointments.map(apt => (
                    <option key={apt.id} value={apt.id}>
                      {new Date(apt.appointment_date).toLocaleDateString()} - {apt.patient?.first_name} {apt.patient?.last_name} ({apt.service?.name})
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="label">Diagnosis</label>
                <input
                  type="text"
                  required
                  value={formData.diagnosis}
                  onChange={(e) => setFormData({ ...formData, diagnosis: e.target.value })}
                  className="input-field"
                  placeholder="e.g., Acute Bronchitis"
                />
              </div>

              <div>
                <label className="label">Prescription</label>
                <textarea
                  required
                  value={formData.prescription}
                  onChange={(e) => setFormData({ ...formData, prescription: e.target.value })}
                  className="input-field"
                  rows={3}
                  placeholder="Medication details..."
                />
              </div>

              <div>
                <label className="label">Treatment Notes</label>
                <textarea
                  value={formData.treatment_notes}
                  onChange={(e) => setFormData({ ...formData, treatment_notes: e.target.value })}
                  className="input-field"
                  rows={3}
                  placeholder="Additional notes..."
                />
              </div>

              <div className="pt-4 flex space-x-3">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="w-full btn-secondary"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="w-full btn-primary"
                >
                  Save Record
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default MedicalRecords;
