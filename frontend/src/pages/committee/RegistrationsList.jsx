import { useState, useEffect } from 'react';
import { Search, Filter, Eye, CheckCircle, XCircle } from 'lucide-react';
import api from '../../services/api';
import toast from 'react-hot-toast';

export default function RegistrationsList() {
  const [registrations, setRegistrations] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filters, setFilters] = useState({
    status: '',
    search: '',
    page: 1,
    limit: 20,
  });
  const [selectedRegistration, setSelectedRegistration] = useState(null);
  const [showModal, setShowModal] = useState(false);

  useEffect(() => {
    fetchRegistrations();
  }, [filters]);

  const fetchRegistrations = async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      if (filters.status) params.append('status', filters.status);
      if (filters.search) params.append('search', filters.search);
      params.append('page', filters.page);
      params.append('limit', filters.limit);

      const response = await api.get(`/registrations?${params}`);
      setRegistrations(response.data.data.registrations);
    } catch (error) {
      toast.error('Failed to load registrations');
    } finally {
      setLoading(false);
    }
  };

  const viewDetails = async (id) => {
    try {
      const response = await api.get(`/registrations/${id}`);
      setSelectedRegistration(response.data.data);
      setShowModal(true);
    } catch (error) {
      toast.error('Failed to load registration details');
    }
  };

  const updateStatus = async (id, status, notes) => {
    try {
      await api.patch(`/registrations/${id}/status`, { status, notes });
      toast.success(`Registration ${status} successfully`);
      setShowModal(false);
      fetchRegistrations();
    } catch (error) {
      toast.error('Failed to update status');
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold mb-2">Manage Registrations</h1>
        <p className="text-gray-600 dark:text-gray-400">Review and verify student applications</p>
      </div>

      {/* Filters */}
      <div className="card">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div>
            <label className="block text-sm font-medium mb-2">Search</label>
            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
              <input
                type="text"
                placeholder="Search by name, email, NISN..."
                value={filters.search}
                onChange={(e) => setFilters({ ...filters, search: e.target.value })}
                className="input pl-10"
              />
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium mb-2">Status</label>
            <select
              value={filters.status}
              onChange={(e) => setFilters({ ...filters, status: e.target.value })}
              className="input"
            >
              <option value="">All Status</option>
              <option value="pending">Pending</option>
              <option value="verified">Verified</option>
              <option value="approved">Approved</option>
              <option value="rejected">Rejected</option>
            </select>
          </div>

          <div className="flex items-end">
            <button onClick={fetchRegistrations} className="btn btn-primary w-full">
              <Filter className="w-5 h-5 mr-2" />
              Apply Filters
            </button>
          </div>
        </div>
      </div>

      {/* Registrations Table */}
      <div className="card overflow-x-auto">
        <table className="w-full">
          <thead>
            <tr className="border-b border-gray-200 dark:border-gray-700">
              <th className="text-left py-3 px-4">Registration No</th>
              <th className="text-left py-3 px-4">Name</th>
              <th className="text-left py-3 px-4">School</th>
              <th className="text-left py-3 px-4">Program</th>
              <th className="text-left py-3 px-4">Status</th>
              <th className="text-left py-3 px-4">Submitted</th>
              <th className="text-left py-3 px-4">Actions</th>
            </tr>
          </thead>
          <tbody>
            {loading ? (
              <tr>
                <td colSpan={7} className="text-center py-8">Loading...</td>
              </tr>
            ) : registrations.length === 0 ? (
              <tr>
                <td colSpan={7} className="text-center py-8 text-gray-600 dark:text-gray-400">
                  No registrations found
                </td>
              </tr>
            ) : (
              registrations.map((reg) => (
                <tr key={reg.id} className="border-b border-gray-200 dark:border-gray-700 hover:bg-gray-50 dark:hover:bg-gray-900">
                  <td className="py-3 px-4 font-medium">{reg.registration_no}</td>
                  <td className="py-3 px-4">{reg.name}</td>
                  <td className="py-3 px-4">{reg.school_name}</td>
                  <td className="py-3 px-4">{reg.applied_program}</td>
                  <td className="py-3 px-4">
                    <span className={`px-2 py-1 rounded-full text-xs font-medium ${getStatusColor(reg.status)}`}>
                      {reg.status}
                    </span>
                  </td>
                  <td className="py-3 px-4">{new Date(reg.submitted_at).toLocaleDateString()}</td>
                  <td className="py-3 px-4">
                    <button
                      onClick={() => viewDetails(reg.id)}
                      className="text-primary-600 hover:text-primary-700"
                    >
                      <Eye className="w-5 h-5" />
                    </button>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {/* Detail Modal */}
      {showModal && selectedRegistration && (
        <RegistrationDetailModal
          registration={selectedRegistration}
          onClose={() => setShowModal(false)}
          onUpdateStatus={updateStatus}
        />
      )}
    </div>
  );
}

function RegistrationDetailModal({ registration, onClose, onUpdateStatus }) {
  const [status, setStatus] = useState(registration.status);
  const [notes, setNotes] = useState('');

  const handleSubmit = (e) => {
    e.preventDefault();
    onUpdateStatus(registration.id, status, notes);
  };

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
      <div className="bg-white dark:bg-gray-800 rounded-lg max-w-2xl w-full max-h-[90vh] overflow-y-auto">
        <div className="p-6">
          <h2 className="text-2xl font-bold mb-4">Registration Details</h2>

          <div className="space-y-4 mb-6">
            <div>
              <label className="text-sm text-gray-600 dark:text-gray-400">Registration No</label>
              <p className="font-medium">{registration.registration_no}</p>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="text-sm text-gray-600 dark:text-gray-400">Name</label>
                <p className="font-medium">{registration.name}</p>
              </div>
              <div>
                <label className="text-sm text-gray-600 dark:text-gray-400">NISN</label>
                <p className="font-medium">{registration.nisn}</p>
              </div>
            </div>

            <div>
              <label className="text-sm text-gray-600 dark:text-gray-400">School</label>
              <p className="font-medium">{registration.school_name}</p>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="text-sm text-gray-600 dark:text-gray-400">Major</label>
                <p className="font-medium">{registration.major}</p>
              </div>
              <div>
                <label className="text-sm text-gray-600 dark:text-gray-400">Applied Program</label>
                <p className="font-medium">{registration.applied_program}</p>
              </div>
            </div>

            <div>
              <label className="text-sm text-gray-600 dark:text-gray-400">Uploaded Files</label>
              {registration.files?.length > 0 ? (
                <div className="space-y-2">
                  {registration.files.map((file) => (
                    <div key={file.id} className="flex items-center gap-2 p-2 bg-gray-50 dark:bg-gray-900 rounded">
                      <FileText className="w-4 h-4" />
                      <span className="text-sm">{file.original_name}</span>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-sm text-gray-500">No files uploaded</p>
              )}
            </div>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-sm font-medium mb-2">Update Status</label>
              <select value={status} onChange={(e) => setStatus(e.target.value)} className="input">
                <option value="pending">Pending</option>
                <option value="verified">Verified</option>
                <option value="approved">Approved</option>
                <option value="rejected">Rejected</option>
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium mb-2">Notes</label>
              <textarea
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                className="input"
                rows={3}
                placeholder="Add notes for this status update..."
              />
            </div>

            <div className="flex gap-4">
              <button type="button" onClick={onClose} className="btn btn-secondary flex-1">
                Cancel
              </button>
              <button type="submit" className="btn btn-primary flex-1">
                Update Status
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}