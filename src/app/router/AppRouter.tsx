import { Navigate, Route, Routes } from 'react-router-dom';

import { DashboardPage } from '../../pages/dashboard/DashboardPage';
import { LandingPage } from '../../pages/landing/LandingPage';
import { LoginPage } from '../../pages/login/LoginPage';

export function AppRouter() {
  return (
    <Routes>
      <Route path="/" element={<LandingPage />} />
      <Route path="/login" element={<LoginPage />} />
      <Route path="/app" element={<DashboardPage />} />
      <Route path="*" element={<Navigate replace to="/" />} />
    </Routes>
  );
}
