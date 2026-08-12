import {
  BrowserRouter as Router,
  Routes,
  Route,
  Navigate,
} from "react-router-dom";
import { Toaster } from "react-hot-toast";
import { AuthProvider, useAuth } from "./context/AuthContext";
import Loader from "./components/ui/Loader";
import ErrorBoundary from "./components/ui/ErrorBoundary";

// Pages
import Landing from "./pages/Landing";
import Login from "./pages/Login";
import Register from "./pages/Register";
import PendingApproval from "./pages/PendingApproval";
import Dashboard from "./pages/Dashboard";
import TodayMenu from "./pages/TodayMenu";
import WeeklyMenu from "./pages/WeeklyMenu";
import RateMeal from "./pages/RateMeal";
import MyRatings from "./pages/MyRatings";
import Profile from "./pages/Profile";
import Complaints from "./pages/Complaints";
import Attendance from "./pages/Attendance";
import Notifications from "./pages/Notifications";
import Representatives from "./pages/Representatives";
import RepDashboard from "./pages/rep/RepDashboard";

// Admin Pages
import AdminLogin from "./pages/admin/AdminLogin";
import AdminDashboard from "./pages/admin/AdminDashboard";
import ManageStudents from "./pages/admin/ManageStudents";
import ManageReps from "./pages/admin/ManageReps";
import ViewRatings from "./pages/admin/ViewRatings";
import ViewComplaints from "./pages/admin/ViewComplaints";
import SendNotifications from "./pages/admin/SendNotifications";
import AdminSettings from "./pages/admin/AdminSettings";

// Protected Route Component
const ProtectedRoute = ({ children }) => {
  const { isAuthenticated, loading } = useAuth();

  if (loading) {
    return <Loader fullScreen />;
  }

  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }

  return children;
};

// Representative Protected Route Component
const RepRoute = ({ children }) => {
  const { isAuthenticated, isRep, loading } = useAuth();

  if (loading) {
    return <Loader fullScreen />;
  }

  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }

  if (!isRep) {
    return <Navigate to="/dashboard" replace />;
  }

  return children;
};

// Admin Protected Route Component
const AdminRoute = ({ children }) => {
  const { isAuthenticated, isAdmin, loading } = useAuth();

  if (loading) {
    return <Loader fullScreen />;
  }

  if (!isAuthenticated) {
    return <Navigate to="/admin/login" replace />;
  }

  if (!isAdmin) {
    return <Navigate to="/dashboard" replace />;
  }

  return children;
};

// Public Route Component (redirects to dashboard if logged in)
const PublicRoute = ({ children }) => {
  const { isAuthenticated, isAdmin, loading } = useAuth();

  if (loading) {
    return <Loader fullScreen />;
  }

  if (isAuthenticated) {
    return <Navigate to={isAdmin ? "/admin/dashboard" : "/dashboard"} replace />;
  }

  return children;
};

const AppRoutes = () => {
  return (
    <Routes>
      {/* Public Routes */}
      <Route
        path="/"
        element={
          <PublicRoute>
            <Landing />
          </PublicRoute>
        }
      />
      <Route
        path="/login"
        element={
          <PublicRoute>
            <Login />
          </PublicRoute>
        }
      />
      <Route
        path="/register"
        element={
          <PublicRoute>
            <Register />
          </PublicRoute>
        }
      />
      <Route
        path="/pending-approval"
        element={<PendingApproval />}
      />

      {/* Protected Routes */}
      <Route
        path="/dashboard"
        element={
          <ProtectedRoute>
            <Dashboard />
          </ProtectedRoute>
        }
      />
      <Route
        path="/weekly-menu"
        element={
          <ProtectedRoute>
            <WeeklyMenu />
          </ProtectedRoute>
        }
      />
      <Route
        path="/rate-meal/:menuId/:mealType"
        element={
          <ProtectedRoute>
            <RateMeal />
          </ProtectedRoute>
        }
      />
      <Route
        path="/my-ratings"
        element={
          <ProtectedRoute>
            <MyRatings />
          </ProtectedRoute>
        }
      />
      <Route
        path="/profile"
        element={
          <ProtectedRoute>
            <Profile />
          </ProtectedRoute>
        }
      />
      <Route
        path="/complaints"
        element={
          <ProtectedRoute>
            <Complaints />
          </ProtectedRoute>
        }
      />
      <Route
        path="/notifications"
        element={
          <ProtectedRoute>
            <Notifications />
          </ProtectedRoute>
        }
      />
      <Route
        path="/representatives"
        element={
          <ProtectedRoute>
            <Representatives />
          </ProtectedRoute>
        }
      />
      <Route
        path="/rep-dashboard"
        element={
          <RepRoute>
            <RepDashboard />
          </RepRoute>
        }
      />

      {/* Admin Routes */}
      <Route
        path="/admin/login"
        element={
          <PublicRoute>
            <AdminLogin />
          </PublicRoute>
        }
      />
      <Route
        path="/admin/dashboard"
        element={
          <AdminRoute>
            <AdminDashboard />
          </AdminRoute>
        }
      />
      <Route
        path="/admin/students"
        element={
          <AdminRoute>
            <ManageStudents />
          </AdminRoute>
        }
      />
      <Route
        path="/admin/representatives"
        element={
          <AdminRoute>
            <ManageReps />
          </AdminRoute>
        }
      />
      <Route
        path="/admin/complaints"
        element={
          <AdminRoute>
            <ViewComplaints />
          </AdminRoute>
        }
      />
      <Route
        path="/admin/notifications"
        element={
          <AdminRoute>
            <SendNotifications />
          </AdminRoute>
        }
      />
      <Route
        path="/admin/ratings"
        element={
          <AdminRoute>
            <ViewRatings />
          </AdminRoute>
        }
      />
      <Route
        path="/admin/settings"
        element={
          <AdminRoute>
            <AdminSettings />
          </AdminRoute>
        }
      />
      <Route path="/admin/manage-menu" element={<Navigate to="/admin/dashboard" replace />} />
      <Route path="/admin/attendance" element={<Navigate to="/admin/dashboard" replace />} />

      {/* Fallback */}
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
};

const App = () => {
  return (
    <ErrorBoundary>
      <AuthProvider>
        <Router>
          <AppRoutes />
          <Toaster
            position="top-right"
            toastOptions={{
              duration: 3000,
              style: {
                background: "#333",
                color: "#fff",
              },
            }}
          />
        </Router>
      </AuthProvider>
    </ErrorBoundary>
  );
};

export default App;
