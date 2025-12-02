import { useState, useEffect } from 'react';
import { FileText, Calendar, CheckCircle, Clock, Download, Upload } from 'lucide-react';
import api from '../../services/api';
import toast from 'react-hot-toast';
import { QRCodeSVG } from 'qrcode.react';

export default function StudentDashboard() {
  const [registration, setRegistration] = useState(null);
  const [files, setFiles] = useState([]);
  const [qrCode, setQrCode] = useState(null);
  const [uploading, setUploading] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchRegistration();
  }, []);

  const fetchRegistration = async () => {
    try {
      const response = await api.get('/registrations');
      if (response.data.data.registrations.length > 0) {
        const reg = response.data.data.registrations[0];
        setRegistration(reg);
        fetchFiles(reg.id);
        fetchQRCode(reg.id);
      }
    } catch (error) {
      toast.error('Failed to load registration');
    } finally {
      setLoading(false);
    }
  };

  const fetchFiles = async (registrationId) => {
    try {
      const response = await api.get(`/registrations/${registrationId}/files`);
      setFiles(response.data.data);
    } catch (error) {
      console.error('Failed to load files');
    }
  };

  const fetchQRCode = async (registrationId) => {
    try {
      const response = await api.get(`/registrations/${registrationId}/qrcode`);
      setQrCode(response.data.data.qrCode);
    } catch (error) {
      console.error('Failed to load QR code');
    }
  };

  const handleFileUpload = async (e) => {
    const file = e.target.files[0];
    if (!file) return;

    if (file.size > 5 * 1024 * 1024) {
      toast.error('File size must be less than 5MB');
      return;
    }

    const formData = new FormData();
    formData.append('file', file);
    formData.append('registrationId', registration.id);

    setUploading(true);
    try {
      await api.post('/uploads', formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });
      toast.success('File uploaded successfully');
      fetchFiles(registration.id);
    } catch (error) {
      toast.error('Failed to upload file');
    } finally {
      setUploading(false);
    }
  };

  const downloadCard = async () => {
    try {
      const response = await api.get(`/registrations/${registration.id}/participant-card`, {
        responseType: 'blob',
      });
      const url = window.URL.createObjectURL(new Blob([response.data]));
      const link = document.createElement('a');
      link.href = url;
      link.download = `participant-card-${registration.registration_no}.pdf`;
      link.click();
    } catch (error) {
      toast.error('Failed to download participant card');
    }
  };

  if (loading) {
    return <div className="flex justify-center items-center h-64">Loading...</div>;
  }

  if (!registration) {
    return (
      <div className="text-center py-12">
        <FileText className="w-16 h-16 mx-auto text-gray-400 mb-4" />
        <h3 className="text-xl font-semibold mb-2">No Registration Found</h3>
        <p className="text-gray-600 dark:text-gray-400">You haven't registered yet.</p>
      </div>
    );
  }

  const getStatusColor = (status) => {
    const colors = {
      pending: 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900/20 dark:text-yellow-400',
      verified: 'bg-blue-100 text-blue-800 dark:bg-blue-900/20 dark:text-blue-400',
      approved: 'bg-green-100 text-green-800 dark:bg-green-900/20 dark:text-green-400',
      rejected: 'bg-red-100 text-red-800 dark:bg-red-900/20 dark:text-red-400',
    };
    return colors[status] || colors.pending;
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold mb-2">My Registration</h1>
        <p className="text-gray-600 dark:text-gray-400">Manage your UKK registration</p>
      </div>

      {/* Status Card */}
      <div className="card">
        <div className="flex items-start justify-between mb-6">
          <div>
            <h2 className="text-2xl font-bold mb-1">{registration.registration_no}</h2>
            <p className="text-gray-600 dark:text-gray-400">{registration.applied_program}</p>
          </div>
          <span className={`px-4 py-2 rounded-full text-sm font-medium ${getStatusColor(registration.status)}`}>
            {registration.status.toUpperCase()}
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-primary-100 dark:bg-primary-900/20 rounded-lg flex items-center justify-center">
              <FileText className="w-5 h-5 text-primary-600" />
            </div>
            <div>
              <p className="text-sm text-gray-600 dark:text-gray-400">School</p>
              <p className="font-medium">{registration.school_name}</p>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-primary-100 dark:bg-primary-900/20 rounded-lg flex items-center justify-center">
              <Calendar className="w-5 h-5 text-primary-600" />
            </div>
            <div>
              <p className="text-sm text-gray-600 dark:text-gray-400">Submitted</p>
              <p className="font-medium">{new Date(registration.submitted_at).toLocaleDateString()}</p>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-primary-100 dark:bg-primary-900/20 rounded-lg flex items-center justify-center">
              <CheckCircle className="w-5 h-5 text-primary-600" />
            </div>
            <div>
              <p className="text-sm text-gray-600 dark:text-gray-400">Major</p>
              <p className="font-medium">{registration.major}</p>
            </div>
          </div>
        </div>

        {registration.verification_notes && (
          <div className="mt-6 p-4 bg-gray-50 dark:bg-gray-900 rounded-lg">
            <p className="text-sm font-medium mb-1">Notes from Committee:</p>
            <p className="text-sm text-gray-600 dark:text-gray-400">{registration.verification_notes}</p>
          </div>
        )}
      </div>

      {/* QR Code & Download */}
      {qrCode && registration.status === 'approved' && (
        <div className="card">
          <h3 className="text-lg font-semibold mb-4">Participant Card</h3>
          <div className="flex flex-col md:flex-row items-center gap-6">
            <div className="p-4 bg-white dark:bg-gray-900 rounded-lg border-2 border-gray-200 dark:border-gray-700">
              <img src={qrCode} alt="QR Code" className="w-48 h-48" />
            </div>
            <div className="flex-1">
              <p className="text-gray-600 dark:text-gray-400 mb-4">
                Your participant card is ready! Download the PDF to print or show this QR code on exam day.
              </p>
              <button onClick={downloadCard} className="btn btn-primary">
                <Download className="w-5 h-5 mr-2" />
                Download Participant Card
              </button>
            </div>
          </div>
        </div>
      )}

      {/* File Upload */}
      <div className="card">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-lg font-semibold">Uploaded Documents</h3>
          <label className="btn btn-primary cursor-pointer">
            <Upload className="w-5 h-5 mr-2" />
            {uploading ? 'Uploading...' : 'Upload File'}
            <input
              type="file"
              onChange={handleFileUpload}
              className="hidden"
              accept=".pdf,.jpg,.jpeg,.png"
              disabled={uploading}
            />
          </label>
        </div>

        <div className="space-y-3">
          {files.length === 0 ? (
            <p className="text-gray-600 dark:text-gray-400 text-center py-8">No files uploaded yet</p>
          ) : (
            files.map((file) => (
              <div key={file.id} className="flex items-center justify-between p-4 bg-gray-50 dark:bg-gray-900 rounded-lg">
                <div className="flex items-center gap-3">
                  <FileText className="w-5 h-5 text-gray-400" />
                  <div>
                    <p className="font-medium">{file.original_name}</p>
                    <p className="text-sm text-gray-500">
                      {(file.size / 1024).toFixed(2)} KB • {new Date(file.uploaded_at).toLocaleDateString()}
                    </p>
                  </div>
                </div>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
}