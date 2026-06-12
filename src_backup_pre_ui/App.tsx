/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import AcademyPage from './components/AcademyPage';
import { CoachPortal } from './components/CoachPortal';
import ClientPortal from './components/ClientPortal';
import TechDirectorPortal from './components/TechDirectorPortal';
import LoginPage from './components/LoginPage';
import PublicSetupWizard from './components/PublicSetupWizard';
import LandingPage from './components/LandingPage';
import BAMAdminPage from './components/BAMAdminPage';
import PresenceConfirmation from './components/PresenceConfirmation';
import { FirebaseProvider, useFirebase } from './contexts/FirebaseContext';
import { Toaster } from 'sonner';

const ProtectedRoute = ({ children, allowedRoles }: { children: React.ReactNode, allowedRoles?: string[] }) => {
  const { user, userData, loading } = useFirebase();
  if (loading) return <div className="min-h-screen flex items-center justify-center bg-zinc-50"><div className="w-8 h-8 border-4 border-blue-600 border-t-transparent rounded-full animate-spin"></div></div>;
  if (!user) return <Navigate to="/login" replace />;
  if (allowedRoles && userData && !allowedRoles.includes(userData.role)) {
    return <Navigate to="/app" replace />;
  }
  return <>{children}</>;
};

import { AcademyDataProvider } from './contexts/AcademyDataContext';

const MainRoute = () => {
  const { userData } = useFirebase();
  if (userData?.role === 'coach') {
    return (
      <AcademyDataProvider>
        <CoachPortal />
      </AcademyDataProvider>
    );
  }
  if (userData?.role === 'client') {
    return <ClientPortal />;
  }
  return (
    <AcademyDataProvider>
        <AcademyPage />
    </AcademyDataProvider>
  );
};

export default function App() {
  return (
    <FirebaseProvider>
      <BrowserRouter>
        <Routes>
          <Route path="/" element={<LandingPage />} />
          <Route path="/setup/:token" element={<PublicSetupWizard />} />
          <Route path="/login" element={<LoginPage />} />
          <Route path="/confirm-presence/:seminarId" element={<PresenceConfirmation />} />
          <Route path="/app" element={<ProtectedRoute><MainRoute /></ProtectedRoute>} />
          <Route path="/coach" element={<ProtectedRoute><AcademyDataProvider><CoachPortal /></AcademyDataProvider></ProtectedRoute>} />
          <Route path="/technical-portal" element={<ProtectedRoute allowedRoles={['admin', 'technical_director', 'bam_super_admin', 'branch_manager']}><AcademyDataProvider><TechDirectorPortal /></AcademyDataProvider></ProtectedRoute>} />
          <Route path="/client" element={<ProtectedRoute allowedRoles={['client', 'admin', 'bam_super_admin']}><ClientPortal /></ProtectedRoute>} />
          <Route path="/bam-admin/*" element={<ProtectedRoute allowedRoles={['bam_super_admin', 'bam_support']}><BAMAdminPage /></ProtectedRoute>} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
        <Toaster position="top-right" richColors />
      </BrowserRouter>
    </FirebaseProvider>
  );
}
