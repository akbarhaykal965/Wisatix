import React, { useEffect } from 'react';
import { BrowserRouter, Routes, Route, useLocation, Navigate } from 'react-router-dom';
import { Navbar } from './components/common/Navbar';
import { Footer } from './components/common/Footer';
import { LandingPage } from './pages/LandingPage';
import { DestinationListPage } from './pages/DestinationListPage';
import { DestinationDetailPage } from './pages/DestinationDetailPage';
import { CheckoutPage } from './pages/CheckoutPage';
import { PaymentPage } from './pages/PaymentPage';
import { ETicketPage } from './pages/ETicketPage';
import { TicketValidationPage } from './pages/TicketValidationPage';
import { AuthProvider, AuthContext } from './context/AuthContext';
import { LoginPage } from './pages/LoginPage';
import { RegisterPage } from './pages/RegisterPage';
import { StaffAnalyticsPage } from './pages/StaffAnalyticsPage';

// Scroll to top helper on route change
function ScrollToTop() {
  const { pathname } = useLocation();
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [pathname]);
  return null;
}

export const App: React.FC = () => {
  return (
    <BrowserRouter>
      <ScrollToTop />
      <AuthProvider>
        <div className="flex flex-col min-h-screen">
          <Navbar />
          <main className="flex-1">
            <Routes>
              <Route path="/login" element={<LoginPage />} />
              <Route path="/register" element={<RegisterPage />} />
              <Route path="/" element={<PrivateRoute element={<LandingPage />} />} />
              <Route path="/destinasi" element={<PrivateRoute element={<DestinationListPage />} />} />
              <Route path="/destinasi/:id" element={<PrivateRoute element={<DestinationDetailPage />} />} />
              <Route path="/checkout" element={<PrivateRoute element={<CheckoutPage />} />} />
              <Route path="/pembayaran/:orderId" element={<PrivateRoute element={<PaymentPage />} />} />
              <Route path="/tiket/:ticketCode" element={<PrivateRoute element={<ETicketPage />} />} />
              {/* Route khusus petugas loket / admin dengan pemeriksaan role ketat */}
              <Route path="/petugas/validasi" element={<StaffRoute element={<TicketValidationPage />} />} />
              <Route path="/petugas/analitik" element={<StaffRoute element={<StaffAnalyticsPage />} />} />
              {/* Catch-all redirect */}
              <Route path="*" element={<PrivateRoute element={<LandingPage />} />} />
            </Routes>
          </main>
          <Footer />
        </div>
      </AuthProvider>
    </BrowserRouter>
  );
};

// PrivateRoute component to protect authenticated routes
const PrivateRoute: React.FC<{ element: JSX.Element }> = ({ element }) => {
  const { isAuthenticated, loading } = React.useContext(AuthContext);

  if (loading) {
    return (
      <div className="min-h-[70vh] flex flex-col items-center justify-center p-4">
        <div className="w-8 h-8 border-3 border-slate-200 border-t-brand-800 rounded-full animate-spin mb-3" />
        <p className="text-xs text-slate-500 font-medium">Memeriksa sesi...</p>
      </div>
    );
  }

  return isAuthenticated ? element : <Navigate to="/login" replace />;
};

// StaffRoute component to protect staff-only routes (petugas & admin)
const StaffRoute: React.FC<{ element: JSX.Element }> = ({ element }) => {
  const { isAuthenticated, loading, isStaff } = React.useContext(AuthContext);

  if (loading) {
    return (
      <div className="min-h-[70vh] flex flex-col items-center justify-center p-4">
        <div className="w-8 h-8 border-3 border-slate-200 border-t-brand-800 rounded-full animate-spin mb-3" />
        <p className="text-xs text-slate-500 font-medium">Memeriksa hak akses petugas...</p>
      </div>
    );
  }

  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }

  // Jika bukan petugas atau admin, redirect ke beranda (/)
  if (!isStaff) {
    return <Navigate to="/" replace />;
  }

  return element;
};

export default App;
