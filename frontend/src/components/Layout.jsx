import React from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { LogOut, LayoutDashboard, Users, Menu, X } from 'lucide-react';
import { useState } from 'react';

export default function Layout({ children }) {
  const { logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [sidebarOpen, setSidebarOpen] = useState(true);

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const isActive = (path) => location.pathname === path;

  return (
    <div className="flex h-screen bg-gray-100">
      {/* Sidebar */}
      <div
        className={`${
          sidebarOpen ? 'w-64' : 'w-20'
        } bg-medical-900 text-white transition-all duration-300 flex flex-col`}
      >
        {/* Logo */}
        <div className="p-6 border-b border-medical-800 flex items-center justify-between">
          {sidebarOpen && <h1 className="text-2xl font-bold">FHIR</h1>}
          <button
            onClick={() => setSidebarOpen(!sidebarOpen)}
            className="p-2 hover:bg-medical-800 rounded-lg transition"
          >
            {sidebarOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>

        {/* Navigation */}
        <nav className="flex-1 p-4 space-y-2">
          <NavLink
            icon={<LayoutDashboard className="w-5 h-5" />}
            label="Dashboard"
            href="/dashboard"
            active={isActive('/dashboard')}
            collapsed={!sidebarOpen}
          />
          <NavLink
            icon={<Users className="w-5 h-5" />}
            label="Patients"
            href="/dashboard"
            active={isActive('/dashboard')}
            collapsed={!sidebarOpen}
          />
        </nav>

        {/* Logout Button */}
        <div className="p-4 border-t border-medical-800">
          <button
            onClick={handleLogout}
            className={`w-full flex items-center gap-3 px-4 py-2 rounded-lg hover:bg-medical-800 transition ${
              sidebarOpen ? '' : 'justify-center'
            }`}
          >
            <LogOut className="w-5 h-5" />
            {sidebarOpen && <span>Déconnexion</span>}
          </button>
        </div>
      </div>

      {/* Main Content */}
      <div className="flex-1 flex flex-col overflow-hidden">
        {/* Top Bar */}
        <div className="bg-white border-b border-gray-200 px-6 py-4 flex items-center justify-between">
          <h2 className="text-xl font-semibold text-gray-900">
            {location.pathname === '/dashboard' ? 'Tableau de bord' : 'Détails du patient'}
          </h2>
          <div className="flex items-center gap-4">
            <div className="w-10 h-10 bg-medical-600 rounded-full flex items-center justify-center text-white font-semibold">
              U
            </div>
          </div>
        </div>

        {/* Page Content */}
        <div className="flex-1 overflow-auto p-6">{children}</div>
      </div>
    </div>
  );
}

function NavLink({ icon, label, href, active, collapsed }) {
  const navigate = useNavigate();
  return (
    <button
      onClick={() => navigate(href)}
      className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg transition ${
        active
          ? 'bg-medical-600 text-white'
          : 'text-medical-100 hover:bg-medical-800'
      } ${collapsed ? 'justify-center' : ''}`}
      title={collapsed ? label : ''}
    >
      {icon}
      {!collapsed && <span>{label}</span>}
    </button>
  );
}
