/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useEffect } from 'react';
import { BrowserRouter, Routes, Route, useLocation } from 'react-router-dom';
import Home from './pages/Home';
import Login from './pages/Login';
import Register from './pages/Register';
import Search from './pages/Search';
import HelperDetail from './pages/HelperDetail';
import BookingConfirm from './pages/BookingConfirm';
import BookingSuccess from './pages/BookingSuccess';
import Dashboard from './pages/Dashboard';
import CreateJob from './pages/CreateJob';
import AdminPanel from './pages/AdminPanel';
import HelperRegStep1 from './pages/HelperRegStep1';
import HelperRegStep2 from './pages/HelperRegStep2';
import HelperRegStep3 from './pages/HelperRegStep3';
import HelperRegSuccess from './pages/HelperRegSuccess';
import { getCurrentUser } from './lib/auth';

// Component để check quyền admin
function AdminGuard({ children }: { children: React.ReactNode }) {
  const location = useLocation();
  const user = getCurrentUser();

  useEffect(() => {
    // Nếu là admin nhưng không phải /admin route thì redirect về /admin
    if (user?.vai_tro === 'admin' && location.pathname !== '/admin' && location.pathname !== '/login') {
      window.location.href = '/admin';
    }
  }, [user, location.pathname]);

  // Nếu là admin và không phải /admin route thì không render
  if (user?.vai_tro === 'admin' && location.pathname !== '/admin') {
    return null;
  }

  return <>{children}</>;
}

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<AdminGuard><Home /></AdminGuard>} />
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<AdminGuard><Register /></AdminGuard>} />
        <Route path="/search" element={<AdminGuard><Search /></AdminGuard>} />
        <Route path="/helper/:id" element={<AdminGuard><HelperDetail /></AdminGuard>} />
        <Route path="/booking/create" element={<AdminGuard><CreateJob /></AdminGuard>} />
        <Route path="/booking/confirm" element={<AdminGuard><BookingConfirm /></AdminGuard>} />
        <Route path="/booking/success" element={<AdminGuard><BookingSuccess /></AdminGuard>} />
        <Route path="/dashboard" element={<AdminGuard><Dashboard /></AdminGuard>} />
        <Route path="/admin" element={<AdminPanel />} />
        <Route path="/register-helper/step-1" element={<AdminGuard><HelperRegStep1 /></AdminGuard>} />
        <Route path="/register-helper/step-2" element={<AdminGuard><HelperRegStep2 /></AdminGuard>} />
        <Route path="/register-helper/step-3" element={<AdminGuard><HelperRegStep3 /></AdminGuard>} />
        <Route path="/register-helper/success" element={<AdminGuard><HelperRegSuccess /></AdminGuard>} />
      </Routes>
    </BrowserRouter>
  );
}
