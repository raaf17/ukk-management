import { useState, useEffect } from 'react';
import { Download, FileSpreadsheet, FileText, Calendar, TrendingUp } from 'lucide-react';
import api from '../../services/api';
import toast from 'react-hot-toast';

export default function Reports() {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [exporting, setExporting] = useState(false);

  useEffect(() => {
    fetchStats();
  }, []);

  const fetchStats = async () => {
    try {
      const response = await api.get('/reports/summary');
      setStats(response.data.data);
    } catch (error) {
      toast.error('Failed to load statistics');
    } finally {
      setLoading(false);
    }
  };

  const exportData = async (format) => {
    setExporting(true);
    try {
      const response = await api.get(`/reports/registrations/export?format=${format}`, {
        responseType: 'blob',
      });

      const url = window.URL.createObjectURL(new Blob([response.data]));
      const link = document.createElement('a');
      link.href = url;
      link.download = `registrations-${new Date().toISOString().split('T')[0]}.${format}`;
      link.click();
      
      toast.success(`Data exported as ${format.toUpperCase()}`);
    } catch (error) {
      toast.error('Failed to export data');
    } finally {
      setExporting(false);
    }
  };

  if (loading) {
    return <div className="flex justify-center items-center h-64">Loading...</div>;
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold mb-2">Reports & Analytics</h1>
        <p className="text-gray-600 dark:text-gray-400">View statistics and export data</p>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="card">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-600 dark:text-gray-400 mb-1">Total Registrations</p>
              <p className="text-3xl font-bold">{stats.total_registrations}</p>
            </div>
            <div className="w-12 h-12 bg-blue-500 rounded-lg flex items-center justify-center">
              <FileText className="w-6 h-6 text-white" />
            </div>
          </div>
        </div>

        <div className="card">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-600 dark:text-gray-400 mb-1">Active Sessions</p>
              <p className="text-3xl font-bold">{stats.total_sessions}</p>
            </div>
            <div className="w-12 h-12 bg-green-500 rounded-lg flex items-center justify-center">
              <Calendar className="w-6 h-6 text-white" />
            </div>
          </div>
        </div>

        <div className="card">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-600 dark:text-gray-400 mb-1">Approval Rate</p>
              <p className="text-3xl font-bold">
                {stats.total_registrations > 0
                  ? Math.round(
                      ((stats.by_status.find(s => s.status === 'approved')?.count || 0) /
                        stats.total_registrations) *
                        100
                    )
                  : 0}
                %
              </p>
            </div>
            <div className="w-12 h-12 bg-primary-500 rounded-lg flex items-center justify-center">
              <TrendingUp className="w-6 h-6 text-white" />
            </div>
          </div>
        </div>
      </div>

      {/* Export Options */}
      <div className="card">
        <h2 className="text-xl font-semibold mb-4">Export Data</h2>
        <p className="text-gray-600 dark:text-gray-400 mb-6">
          Download registration data in various formats for further analysis
        </p>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <button
            onClick={() => exportData('csv')}
            disabled={exporting}
            className="p-6 border-2 border-gray-200 dark:border-gray-700 rounded-lg hover:border-primary-500 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
          >
            <FileSpreadsheet className="w-12 h-12 text-green-500 mx-auto mb-3" />
            <h3 className="font-semibold text-lg mb-2">Export as CSV</h3>
            <p className="text-sm text-gray-600 dark:text-gray-400">
              Compatible with Excel, Google Sheets, and data analysis tools
            </p>
            <div className="mt-4">
              <span className="inline-flex items-center px-3 py-1 bg-green-100 dark:bg-green-900/20 text-green-800 dark:text-green-400 rounded-full text-sm">
                <Download className="w-4 h-4 mr-1" />
                Download CSV
              </span>
            </div>
          </button>

          <button
            onClick={() => exportData('xlsx')}
            disabled={exporting}
            className="p-6 border-2 border-gray-200 dark:border-gray-700 rounded-lg hover:border-primary-500 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
          >
            <FileSpreadsheet className="w-12 h-12 text-blue-500 mx-auto mb-3" />
            <h3 className="font-semibold text-lg mb-2">Export as Excel</h3>
            <p className="text-sm text-gray-600 dark:text-gray-400">
              Native Excel format with formatting and formulas
            </p>
            <div className="mt-4">
              <span className="inline-flex items-center px-3 py-1 bg-blue-100 dark:bg-blue-900/20 text-blue-800 dark:text-blue-400 rounded-full text-sm">
                <Download className="w-4 h-4 mr-1" />
                Download Excel
              </span>
            </div>
          </button>
        </div>
      </div>

      {/* Statistics Details */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Status Distribution */}
        <div className="card">
          <h2 className="text-xl font-semibold mb-4">Registration by Status</h2>
          <div className="space-y-4">
            {stats.by_status.map((item) => {
              const percentage = (item.count / stats.total_registrations) * 100;
              return (
                <div key={item.status}>
                  <div className="flex justify-between mb-2">
                    <span className="capitalize font-medium">{item.status}</span>
                    <span className="text-gray-600 dark:text-gray-400">
                      {item.count} ({percentage.toFixed(1)}%)
                    </span>
                  </div>
                  <div className="w-full bg-gray-200 dark:bg-gray-700 rounded-full h-3">
                    <div
                      className={`h-3 rounded-full ${getStatusColor(item.status)}`}
                      style={{ width: `${percentage}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Program Distribution */}
        <div className="card">
          <h2 className="text-xl font-semibold mb-4">Registration by Program</h2>
          <div className="space-y-4">
            {stats.by_program.map((item) => {
              const percentage = (item.count / stats.total_registrations) * 100;
              return (
                <div key={item.applied_program}>
                  <div className="flex justify-between mb-2">
                    <span className="font-medium text-sm">{item.applied_program}</span>
                    <span className="text-gray-600 dark:text-gray-400">
                      {item.count} ({percentage.toFixed(1)}%)
                    </span>
                  </div>
                  <div className="w-full bg-gray-200 dark:bg-gray-700 rounded-full h-3">
                    <div
                      className="h-3 rounded-full bg-primary-500"
                      style={{ width: `${percentage}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* Additional Insights */}
      <div className="card">
        <h2 className="text-xl font-semibold mb-4">Key Insights</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="p-4 bg-blue-50 dark:bg-blue-900/10 rounded-lg">
            <p className="text-sm text-blue-600 dark:text-blue-400 mb-1">Pending Review</p>
            <p className="text-2xl font-bold">
              {stats.by_status.find(s => s.status === 'pending')?.count || 0}
            </p>
          </div>

          <div className="p-4 bg-green-50 dark:bg-green-900/10 rounded-lg">
            <p className="text-sm text-green-600 dark:text-green-400 mb-1">Approved</p>
            <p className="text-2xl font-bold">
              {stats.by_status.find(s => s.status === 'approved')?.count || 0}
            </p>
          </div>

          <div className="p-4 bg-yellow-50 dark:bg-yellow-900/10 rounded-lg">
            <p className="text-sm text-yellow-600 dark:text-yellow-400 mb-1">Verified</p>
            <p className="text-2xl font-bold">
              {stats.by_status.find(s => s.status === 'verified')?.count || 0}
            </p>
          </div>

          <div className="p-4 bg-red-50 dark:bg-red-900/10 rounded-lg">
            <p className="text-sm text-red-600 dark:text-red-400 mb-1">Rejected</p>
            <p className="text-2xl font-bold">
              {stats.by_status.find(s => s.status === 'rejected')?.count || 0}
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}

function getStatusColor(status) {
  const colors = {
    pending: 'bg-yellow-500',
    verified: 'bg-blue-500',
    approved: 'bg-green-500',
    rejected: 'bg-red-500',
  };
  return colors[status] || 'bg-gray-500';
}