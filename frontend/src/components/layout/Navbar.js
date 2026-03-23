import React from 'react';
import { useLocation } from 'react-router-dom';

const titles = {
  '/': 'Dashboard',
  '/members': 'Members',
  '/trainers': 'Trainers',
  '/subscriptions': 'Subscriptions',
  '/payments': 'Payments',
  '/workouts': 'Workouts',
  '/diet-plans': 'Diet Plans',
  '/trainer-plans': 'Trainer Plans',
  '/attendance': 'Attendance',
  '/progress': 'Progress Tracking',
};

const Navbar = () => {
  const location = useLocation();
  const title = titles[location.pathname] || 'GymPro';
  const now = new Date().toLocaleDateString('en-US', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' });

  return (
    <div className="h-16 bg-gray-900 border-b border-gray-700 flex items-center justify-between px-6 sticky top-0 z-40">
      <div>
        <h2 className="text-white font-semibold text-lg">{title}</h2>
        <p className="text-gray-400 text-xs">{now}</p>
      </div>
      <div className="flex items-center gap-2">
        <div className="w-2 h-2 bg-green-400 rounded-full animate-pulse"></div>
        <span className="text-gray-400 text-sm">System Online</span>
      </div>
    </div>
  );
};

export default Navbar;
