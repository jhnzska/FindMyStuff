import React from "react";
import { BrowserRouter as Router, Routes, Route, Navigate } from "react-router-dom";
import { AuthProvider, useAuth } from "./lib/AuthContext";
import Landing from "./pages/Landing";
import Login from "./pages/Login";
import AdminLogin from "./pages/AdminLogin";
import AppLayout from "./pages/AppLayout";
import Dashboard from "./pages/Dashboard";
import ReportFound from "./pages/ReportFound";
import ReportLost from "./pages/ReportLost";
import FoundGallery from "./pages/FoundGallery";
import ExchangePoints from "./pages/ExchangePoints";
import AdminDashboard from "./pages/AdminDashboard";
import ValidateLaporan from "./pages/ValidateLaporan";
import ClaimManagement from "./pages/ClaimManagement";
import UserManagement from "./pages/UserManagement";

function ProtectedRoute({ children, adminOnly = false }: { children: React.ReactNode, adminOnly?: boolean }) {
  const { user, profile, loading, isAdmin } = useAuth();
  
  if (loading) return <div className="h-screen w-screen flex items-center justify-center bg-pink-50 text-pink-500 font-bold">Memuat...</div>;
  if (!user && !profile) return <Navigate to="/login" />;
  if (adminOnly && !isAdmin) return <Navigate to="/app" />;
  
  return <>{children}</>;
}

export default function App() {
  return (
    <AuthProvider>
      <Router>
        <Routes>
          <Route path="/" element={<Landing />} />
          <Route path="/login" element={<Login />} />
          <Route path="/admin-login" element={<AdminLogin />} />
          
          <Route path="/app" element={
            <ProtectedRoute>
              <AppLayout />
            </ProtectedRoute>
          }>
            <Route index element={<Dashboard />} />
            <Route path="report-found" element={<ReportFound />} />
            <Route path="report-lost" element={<ReportLost />} />
            <Route path="gallery" element={<FoundGallery />} />
            <Route path="exchange" element={<ExchangePoints />} />
            
            {/* Admin Routes */}
            <Route path="admin" element={<AdminDashboard />} />
            <Route path="admin/validate" element={<ValidateLaporan />} />
            <Route path="admin/claims" element={<ClaimManagement />} />
            <Route path="admin/users" element={<UserManagement />} />
          </Route>

          <Route path="*" element={<Navigate to="/" />} />
        </Routes>
      </Router>
    </AuthProvider>
  );
}
