import { lazy, Suspense } from "react";
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import "./styles/global.css";
import "./styles/app.css";
import "./styles/tenant.css";
import "./styles/main.css";
import "./styles/responsive.css";

import ProtectedRoute from "./components/common/ProtectedRoute";
import ComingSoonToast from "./components/common/ComingSoonToast";
import LiveToasts from "./components/common/LiveToasts";
import HomePage from "./pages/HomePage";

// Other pages load on demand to keep the first visit fast
const PropertyDetailPage = lazy(() => import("./pages/PropertyDetailPage"));
const AuthPage = lazy(() => import("./pages/AuthPage"));
const PropertyRegisterPage = lazy(() => import("./pages/PropertyRegisterPage"));
const UserProfilePage = lazy(() => import("./pages/UserProfilePage"));
const Dashboard = lazy(() => import("./pages/Dashboard"));
const SubmissionStatus = lazy(() => import("./pages/SubmissionStatus"));
const PropertyEditPage = lazy(() => import("./pages/PropertyEditPage"));
const BookingDetailPage = lazy(() => import("./pages/BookingDetailPage"));
const PaymentPage = lazy(() => import("./pages/PaymentPage"));
const PropertyReviewPage = lazy(() => import("./pages/PropertyReviewPage"));

export default function App() {
  return (
    <BrowserRouter>
      <Suspense fallback={null}>
      <Routes>
        <Route path="/" element={<HomePage />} />
        <Route path="/auth" element={<AuthPage />} />

        <Route
          path="/properties/get-property/:id"
          element={<PropertyDetailPage />}
        />

        <Route
          path="/smart-dashboard"
          element={
            <ProtectedRoute>
              <Dashboard />
            </ProtectedRoute>
          }
        />
        <Route
          path="/billing"
          element={<Navigate to="/smart-dashboard?tab=billing" replace />}
        />
        <Route
          path="/register-property"
          element={
            <ProtectedRoute>
              <PropertyRegisterPage />
            </ProtectedRoute>
          }
        />
        <Route
          path="/user-profile"
          element={
            <ProtectedRoute>
              <UserProfilePage />
            </ProtectedRoute>
          }
        />

        <Route
          path="/review/:id"
          element={
            <ProtectedRoute>
              <PropertyReviewPage />
            </ProtectedRoute>
          }
        />

        <Route path="/submission-status" element={<SubmissionStatus />} />

        <Route
          path="/dashboard"
          element={<Navigate to="/smart-dashboard" replace />}
        />

        <Route
          path="/tenant-dashboard"
          element={<Navigate to="/smart-dashboard" replace />}
        />

        <Route
          path="/edit-property/:id"
          element={
            <ProtectedRoute>
              <PropertyEditPage />
            </ProtectedRoute>
          }
        />

        <Route
          path="/booking/get-booking/:id"
          element={
            <ProtectedRoute>
              <BookingDetailPage />
            </ProtectedRoute>
          }
        />

        <Route
          path="/payment"
          element={
            <ProtectedRoute>
              <PaymentPage />
            </ProtectedRoute>
          }
        />

        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
      </Suspense>
      <ComingSoonToast />
      <LiveToasts />
    </BrowserRouter>
  );
}
