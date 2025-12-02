import { Routes, Route } from 'react-router-dom';
import AdminHome from './AdminHome';
import UserManagement from './UserManagement';
import RegistrationsList from './RegistrationsList';
import SessionsManager from './SessionsManager';
import AnnouncementManager from './AnnouncementManager';
import Reports from './Reports';

export default function AdminDashboard() {
  return (
    <Routes>
      <Route index element={<AdminHome />} />
      <Route path="users" element={<UserManagement />} />
      <Route path="registrations" element={<RegistrationsList />} />
      <Route path="sessions" element={<SessionsManager />} />
      <Route path="announcements" element={<AnnouncementManager />} />
      <Route path="reports" element={<Reports />} />
    </Routes>
  );
}