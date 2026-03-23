import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
import Layout from './components/layout/Layout';
import Login from './pages/Login';
import Dashboard from './pages/Dashboard';
import Members from './pages/Members';
import Trainers from './pages/Trainers';
import Subscriptions from './pages/Subscriptions';
import Payments from './pages/Payments';
import Workouts from './pages/Workouts';
import DietPlans from './pages/DietPlans';
import TrainerPlans from './pages/TrainerPlans';
import Attendance from './pages/Attendance';
import Progress from './pages/Progress';

const PrivateRoute = ({ children }) => {
  const { isAuthenticated } = useAuth();
  return isAuthenticated ? <Layout>{children}</Layout> : <Navigate to="/login" replace />;
};

const AppRoutes = () => (
  <Routes>
    <Route path="/login" element={<Login />} />
    <Route path="/" element={<PrivateRoute><Dashboard /></PrivateRoute>} />
    <Route path="/members" element={<PrivateRoute><Members /></PrivateRoute>} />
    <Route path="/trainers" element={<PrivateRoute><Trainers /></PrivateRoute>} />
    <Route path="/subscriptions" element={<PrivateRoute><Subscriptions /></PrivateRoute>} />
    <Route path="/payments" element={<PrivateRoute><Payments /></PrivateRoute>} />
    <Route path="/workouts" element={<PrivateRoute><Workouts /></PrivateRoute>} />
    <Route path="/diet-plans" element={<PrivateRoute><DietPlans /></PrivateRoute>} />
    <Route path="/trainer-plans" element={<PrivateRoute><TrainerPlans /></PrivateRoute>} />
    <Route path="/attendance" element={<PrivateRoute><Attendance /></PrivateRoute>} />
    <Route path="/progress" element={<PrivateRoute><Progress /></PrivateRoute>} />
    <Route path="*" element={<Navigate to="/" replace />} />
  </Routes>
);

const App = () => (
  <AuthProvider>
    <BrowserRouter>
      <AppRoutes />
    </BrowserRouter>
  </AuthProvider>
);

export default App;
