import { Link, useLocation } from 'react-router-dom';
import { Home, FileText, Calendar, Bell, Users, Settings, X } from 'lucide-react';
import { useAuthStore } from '../store/authStore';

export default function Sidebar({ isOpen, onClose }) {
  const location = useLocation();
  const { user } = useAuthStore();
  
  const studentLinks = [
    { to: '/', icon: Home, label: 'Dashboard' },
    { to: '/registrations', icon: FileText, label: 'My Registration' },
    { to: '/schedule', icon: Calendar, label: 'Schedule' },
    { to: '/announcements', icon: Bell, label: 'Announcements' },
  ];
  
  const committeeLinks = [
    { to: '/committee', icon: Home, label: 'Dashboard' },
    { to: '/committee/registrations', icon: FileText, label: 'Registrations' },
    { to: '/committee/sessions', icon: Calendar, label: 'Sessions' },
    { to: '/committee/announcements', icon: Bell, label: 'Announcements' },
  ];
  
  const adminLinks = [
    { to: '/admin', icon: Home, label: 'Dashboard' },
    { to: '/admin/users', icon: Users, label: 'Users' },
    { to: '/admin/registrations', icon: FileText, label: 'Registrations' },
    { to: '/admin/sessions', icon: Calendar, label: 'Sessions' },
    { to: '/admin/announcements', icon: Bell, label: 'Announcements' },
    { to: '/admin/reports', icon: Settings, label: 'Reports' },
  ];
  
  const links = user?.role === 'admin' ? adminLinks : user?.role === 'committee' ? committeeLinks : studentLinks;
  
  return (
    <>
      {/* Mobile overlay */}
      {isOpen && (
        <div
          className="fixed inset-0 bg-black/50 z-40 lg:hidden"
          onClick={onClose}
        />
      )}
      
      {/* Sidebar */}
      <aside
        className={`fixed top-16 left-0 z-40 w-64 h-[calc(100vh-4rem)] bg-white dark:bg-gray-800 border-r border-gray-200 dark:border-gray-700 transition-transform duration-300 ${
          isOpen ? 'translate-x-0' : '-translate-x-full'
        } lg:translate-x-0`}
      >
        <button
          onClick={onClose}
          className="lg:hidden absolute top-4 right-4 p-2 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-700"
        >
          <X className="w-5 h-5" />
        </button>
        
        <nav className="p-4 space-y-2">
          {links.map((link) => {
            const Icon = link.icon;
            const isActive = location.pathname === link.to;
            
            return (
              <Link
                key={link.to}
                to={link.to}
                onClick={onClose}
                className={`flex items-center gap-3 px-4 py-3 rounded-lg transition-colors ${
                  isActive
                    ? 'bg-primary-50 dark:bg-primary-900/20 text-primary-600 dark:text-primary-400'
                    : 'hover:bg-gray-100 dark:hover:bg-gray-700'
                }`}
              >
                <Icon className="w-5 h-5" />
                <span className="font-medium">{link.label}</span>
              </Link>
            );
          })}
        </nav>
      </aside>
    </>
  );
}