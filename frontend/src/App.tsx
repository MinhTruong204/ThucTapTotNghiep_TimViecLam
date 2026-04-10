/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { BrowserRouter, Routes, Route } from 'react-router-dom';
import Home from './pages/Home';
import Login from './pages/Login';
import Register from './pages/Register';
import Search from './pages/Search';
import HelperDetail from './pages/HelperDetail';
import BookingConfirm from './pages/BookingConfirm';
import BookingSuccess from './pages/BookingSuccess';
import Dashboard from './pages/Dashboard';
import AdminPanel from './pages/AdminPanel';
import HelperRegStep1 from './pages/HelperRegStep1';
import HelperRegStep2 from './pages/HelperRegStep2';
import HelperRegStep3 from './pages/HelperRegStep3';
import HelperRegSuccess from './pages/HelperRegSuccess';

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />
        <Route path="/search" element={<Search />} />
        <Route path="/helper/:id" element={<HelperDetail />} />
        <Route path="/booking/confirm" element={<BookingConfirm />} />
        <Route path="/booking/success" element={<BookingSuccess />} />
        <Route path="/dashboard" element={<Dashboard />} />
        <Route path="/admin" element={<AdminPanel />} />
        <Route path="/register-helper/step-1" element={<HelperRegStep1 />} />
        <Route path="/register-helper/step-2" element={<HelperRegStep2 />} />
        <Route path="/register-helper/step-3" element={<HelperRegStep3 />} />
        <Route path="/register-helper/success" element={<HelperRegSuccess />} />
      </Routes>
    </BrowserRouter>
  );
}
