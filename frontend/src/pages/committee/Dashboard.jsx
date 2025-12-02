import { useState, useEffect } from 'react';
import { Routes, Route, Link, useNavigate } from 'react-router-dom';
import { FileText, Users, Calendar, CheckCircle, Clock, XCircle } from 'lucide-react';
import api from '../../services/api';
import toast from 'react-hot-toast';
import RegistrationsList from './RegistrationsList';
import SessionsManager from './SessionsManager';
import AnnouncementManager from './AnnouncementManager';

export default function CommitteeDashboard() {
  return (
    <Routes>
      <Route index element={<DashboardHome />} />
      <Route path="registrations" element={<RegistrationsList />} />
      <Route path="sessions" element={<SessionsManager />} />
      <Route path="announcements" element={<AnnouncementManager />} />
    </Routes>
  );
}

function DashboardHome() {
  const [stats, setStats] = useState({
    total: 0,
    pending: 0,
    verified: 0,
    approved: 0,
    rejected: 0,
  });
  const [recentRegistrations, setRecentRegistrations] = useState([]);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const fetchDashboardData = async () => {
    try {
      const [summaryRes, registrationsRes] = await Promise.all([
        api.get('/reports/summary'),
        api.get('/registrations?limit=5'),
      ]);

      const summary = summaryRes.data.data;
      setStats({
        total: summary.total_registrations,
        pending: summary.by_status.find(s => s.status === 'pending')?.count || 0,
        verified: summary.by_status.find(s => s.status === 'verified')?.count || 0,
        approved: summary.by_status.find(s => s.status === 'approved')?.count || 0,
        rejected: summary.by_status.find(s => s.status === 'rejected')?.count || 0,
      });

      setRecentRegistrations(registrationsRes.data.data.registrations);
    } catch (error) {
      toast.error('Failed to load dashboard data');
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return <div className="flex justify-center items-center h-64">Loading...</div>;
  }

  const statCards = [
    { label: 'Total Registrations', value: stats.total, icon: FileText, color: 'bg-blue-500' },
    { label: 'Pending Review', value: stats.pending, icon: Clock, color: 'bg-yellow-500' },
    { label: 'Verified', value: stats.verified, icon: CheckCircle, color: 'bg-green-500' },
    { label: 'Approved', value: stats.approved, icon: CheckCircle, color: 'bg-primary-500' },
  ];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold mb-2">Committee Dashboard</h1>
        <p className="text-gray-600 dark:text-gray-400">Review and manage student registrations</p>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {statCards.map((stat) => {
          const Icon = stat.icon;
          return (
            <div key={stat.label} className="card">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-gray-600 dark:text-gray-400 mb-1">{stat.label}</p>
                  <p className="text-3xl font-bold">{stat.value}</p>
                </div>
                <div className={`w-12 h-12 ${stat.color} rounded-lg flex items-center justify-center`}>
                  <Icon className="w-6 h-6 text-white" />
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Quick Actions */}
      <div className="card">
        <h2 className="text-xl font-semibold mb-4">Quick Actions</h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <Link to="/committee/registrations?status=pending" className="p-4 border-2 border-gray-200 dark:border-gray-700 rounded-lg hover:border-primary-500 transition-colors">
            <Clock className="w-8 h-8 text-yellow-500 mb-2" />
            <h3 className="font-semibold mb-1">Review Pending</h3>
            <p className="text-sm text-gray-600 dark:text-gray-400">Review {stats.pending} pending applications</p>
          </Link>

          <Link to="/committee/sessions" className="p-4 border-2 border-gray-200 dark:border-gray-700 rounded-lg hover:border-primary-500 transition-colors">
            <Calendar className="w-8 h-8 text-blue-500 mb-2" />
            <h3 className="font-semibold mb-1">Manage Sessions</h3>
            <p className="text-sm text-gray-600 dark:text-gray-400">Create and schedule exam sessions</p>
          </Link>

          <Link to="/committee/announcements" className="p-4 border-2 border-gray-200 dark:border-gray-700 rounded-lg hover:border-primary-500 transition-colors">
            <FileText className="w-8 h-8 text-green-500 mb-2" />
            <h3 className="font-semibold mb-1">Announcements</h3>
            <p className="text-sm text-gray-600 dark:text-gray-400">Manage announcements</p>
          </Link>
        </div>
      </div>

      {/* Recent Registrations */}
      <div className="card">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-xl font-semibold">Recent Registrations</h2>
          <Link to="/committee/registrations" className="text-primary-600 hover:text-primary-700 text-sm font-medium">
            View All →
          </Link>
        </div>

        <div className="space-y-3">
          {recentRegistrations.length === 0 ? (
            <p className="text-gray-600 dark:text-gray-400 text-center py-8">No recent registrations</p>
          ) : (
            recentRegistrations.map((reg) => (
              <div
                key={reg.id}
                onClick={() => navigate(`/committee/registrations?id=${reg.id}`)}
                className="flex items-center justify-between p-4 bg-gray-50 dark:bg-gray-900 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-800 cursor-pointer transition-colors"
              >
                <div className="flex items-center gap-4">
                  <div className="w-10 h-10 bg-primary-100 dark:bg-primary-900/20 rounded-full flex items-center justify-center">
                    <Users className="w-5 h-5 text-primary-600" />
                  </div>
                  <div>
                    <p className="font-medium">{reg.name}</p>
                    <p className="text-sm text-gray-600 dark:text-gray-400">{reg.registration_no}</p>
                  </div>
                </div>
                <span className={`px-3 py-1 rounded-full text-xs font-medium ${getStatusColor(reg.status)}`}>
                  {reg.status.toUpperCase()}
                </span>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
}

function getStatusColor(status) {
  const colors = {
    pending: 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900/20 dark:text-yellow-400',
    verified: 'bg-blue-100 text-blue-800 dark:bg-blue-900/20 dark:text-blue-400',
    approved: 'bg-green-100 text-green-800 dark:bg-green-900/20 dark:text-green-400',
    rejected: 'bg-red-100 text-red-800 dark:bg-red-900/20 dark:text-red-400',
  };
  return colors[status] || colors.pending;
}