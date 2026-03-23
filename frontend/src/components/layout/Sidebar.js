import React from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';

const navItems = [
  { path: '/', label: 'Dashboard', icon: '📊' },
  { path: '/members', label: 'Members', icon: '👥' },
  { path: '/trainers', label: 'Trainers', icon: '💪' },
  { path: '/subscriptions', label: 'Subscriptions', icon: '📋' },
  { path: '/payments', label: 'Payments', icon: '💳' },
  { path: '/workouts', label: 'Workouts', icon: '🏋️' },
  { path: '/diet-plans', label: 'Diet Plans', icon: '🥗' },
  { path: '/trainer-plans', label: 'Trainer Plans', icon: '📅' },
  { path: '/attendance', label: 'Attendance', icon: '✅' },
  { path: '/progress', label: 'Progress', icon: '📈' },
];

const Sidebar = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => { logout(); navigate('/login'); };

  return (
    <div className="w-64 bg-gray-900 h-screen flex flex-col fixed left-0 top-0 z-50 border-r border-gray-700">
      <div className="p-6 border-b border-gray-700">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 bg-blue-600 rounded-xl flex items-center justify-center text-xl font-bold">G</div>
          <div>
            <h1 className="text-white font-bold text-lg leading-tight">GymPro</h1>
            <p className="text-gray-400 text-xs">Management System</p>
          </div>
        </div>
      </div>

      <nav className="flex-1 overflow-y-auto py-4 px-3">
        {navItems.map(item => (
          <NavLink
            key={item.path}
            to={item.path}
            end={item.path === '/'}
            className={({ isActive }) =>
              `flex items-center gap-3 px-3 py-2.5 rounded-lg mb-1 text-sm transition-all duration-200 ${
                isActive
                  ? 'bg-blue-600 text-white font-medium shadow-lg shadow-blue-600/20'
                  : 'text-gray-400 hover:bg-gray-800 hover:text-white'
              }`
            }
          >
            <span className="text-lg">{item.icon}</span>
            <span>{item.label}</span>
          </NavLink>
        ))}
      </nav>

      <div className="p-4 border-t border-gray-700">
        <div className="flex items-center gap-3 mb-3">
          <div className="w-8 h-8 bg-blue-500 rounded-full flex items-center justify-center text-sm font-bold text-white">
            {user?.charAt(0).toUpperCase()}
          </div>
          <div>
            <p className="text-white text-sm font-medium">{user}</p>
            <p className="text-gray-400 text-xs">Administrator</p>
          </div>
        </div>
        <button
          onClick={handleLogout}
          className="w-full text-left px-3 py-2 text-gray-400 hover:text-red-400 hover:bg-gray-800 rounded-lg text-sm transition-colors"
        >
          🚪 Logout
        </button>
      </div>
    </div>
  );
};

export default Sidebar;
