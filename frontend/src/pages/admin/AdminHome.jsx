import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Users, FileText, Calendar, TrendingUp, Download } from 'lucide-react';
import api from '../../services/api';
import toast from 'react-hot-toast';

export default function AdminHome() {
  const [stats, setStats] = useState({
    total_registrations: 0,
    by_status: [],
    by_program: [],
    total_sessions: 0,
  });
  const [loading, setLoading] = useState(true);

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

  if (loading) {
    return <div className="flex justify-center items-center h-64">Loading...</div>;
  }

  const statusStats = {
    pending: stats.by_status.find(s => s.status === 'pending')?.count || 0,
    verified: stats.by_status.find(s => s.status === 'verified')?.count || 0,
    approved: stats.by_status.find(s => s.status === 'approved')?.count || 0,
    rejected: stats.by_status.find(s => s.status === 'rejected')?.count || 0,
  };

  const statCards = [
    { 
      label: 'Total Registrations', 
      value: stats.total_registrations, 
      icon: FileText, 
      color: 'bg-blue-500',
      link: '/admin/registrations'
    },
    { 
      label: 'Pending Review', 
      value: statusStats.pending, 
      icon: Clock, 
      color: 'bg-yellow-500',
      link: '/admin/registrations?status=pending'
    },
    { 
      label: 'Total Sessions', 
      value: stats.total_sessions, 
      icon: Calendar, 
      color: 'bg-green-500',
      link: '/admin/sessions'
    },
    { 
      label: 'Approved', 
      value: statusStats.approved, 
      icon: TrendingUp, 
      color: 'bg-primary-500',
      link: '/admin/registrations?status=approved'
    },
  ];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold mb-2">Admin Dashboard</h1>
        <p className="text-gray-600 dark:text-gray-400">System overview and management</p>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {statCards.map((stat) => {
          const Icon = stat.icon;
          return (
            <Link key={stat.label} to={stat.link} className="card hover:shadow-lg transition-shadow">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-gray-600 dark:text-gray-400 mb-1">{stat.label}</p>
                  <p className="text-3xl font-bold">{stat.value}</p>
                </div>
                <div className={`w-12 h-12 ${stat.color} rounded-lg flex items-center justify-center`}>
                  <Icon className="w-6 h-6 text-white" />
                </div>
              </div>
            </Link>
          );
        })}
      </div>

      {/* Status Distribution */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="card">
          <h2 className="text-xl font-semibold mb-4">Registration Status</h2>
          <div className="space-y-4">
            {stats.by_status.map((item) => {
              const percentage = (item.count / stats.total_registrations) * 100;
              return (
                <div key={item.status}>
                  <div className="flex justify-between mb-2">
                    <span className="capitalize">{item.status}</span>
                    <span className="font-medium">{item.count}</span>
                  </div>
                  <div className="w-full bg-gray-200 dark:bg-gray-700 rounded-full h-2">
                    <div
                      className={`h-2 rounded-full ${getStatusBarColor(item.status)}`}
                      style={{ width: `${percentage}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        <div className="card">
          <h2 className="text-xl font-semibold mb-4">Programs Distribution</h2>
          <div className="space-y-4">
            {stats.by_program.slice(0, 5).map((item) => {
              const percentage = (item.count / stats.total_registrations) * 100;
              return (
                <div key={item.applied_program}>
                  <div className="flex justify-between mb-2">
                    <span className="text-sm">{item.applied_program}</span>
                    <span className="font-medium">{item.count}</span>
                  </div>
                  <div className="w-full bg-gray-200 dark:bg-gray-700 rounded-full h-2">
                    <div
                      className="h-2 rounded-full bg-primary-500"
                      style={{ width: `${percentage}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* Quick Actions */}
      <div className="card">
        <h2 className="text-xl font-semibold mb-4">Quick Actions</h2>
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <Link to="/admin/users" className="p-4 border-2 border-gray-200 dark:border-gray-700 rounded-lg hover:border-primary-500 transition-colors text-center">
            <Users className="w-8 h-8 text-primary-500 mx-auto mb-2" />
            <h3 className="font-semibold">Manage Users</h3>
          </Link>

          <Link to="/admin/sessions" className="p-4 border-2 border-gray-200 dark:border-gray-700 rounded-lg hover:border-primary-500 transition-colors text-center">
            <Calendar className="w-8 h-8 text-green-500 mx-auto mb-2" />
            <h3 className="font-semibold">Create Session</h3>
          </Link>

          <Link to="/admin/announcements" className="p-4 border-2 border-gray-200 dark:border-gray-700 rounded-lg hover:border-primary-500 transition-colors text-center">
            <FileText className="w-8 h-8 text-blue-500 mx-auto mb-2" />
            <h3 className="font-semibold">Post Announcement</h3>
          </Link>

          <Link to="/admin/reports" className="p-4 border-2 border-gray-200 dark:border-gray-700 rounded-lg hover:border-primary-500 transition-colors text-center">
            <Download className="w-8 h-8 text-orange-500 mx-auto mb-2" />
            <h3 className="font-semibold">Export Reports</h3>
          </Link>
        </div>
      </div>
    </div>
  );
}

function getStatusBarColor(status) {
  const colors = {
    pending: 'bg-yellow-500',
    verified: 'bg-blue-500',
    approved: 'bg-green-500',
    rejected: 'bg-red-500',
  };
  return colors[status] || 'bg-gray-500';
}