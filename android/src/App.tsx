import { Routes, Route, Navigate, useLocation } from "react-router-dom";
import { useEffect } from "react";
import { AuthProvider, useAuth } from "@/lib/auth";

// Auth screens
import LoginScreen from "@/screens/LoginScreen";
import SignupScreen from "@/screens/SignupScreen";

// Tabs
import JobsScreen from "@/screens/JobsScreen";
import NewJobScreen from "@/screens/NewJobScreen";
import JobDetailScreen from "@/screens/JobDetailScreen";
import UploadFlightScreen from "@/screens/UploadFlightScreen";
import LogFlightScreen from "@/screens/LogFlightScreen";
import ReportScreen from "@/screens/ReportScreen";
import FlightsScreen from "@/screens/FlightsScreen";
import FlightDetailScreen from "@/screens/FlightDetailScreen";
import PhotosScreen from "@/screens/PhotosScreen";
import ProfileScreen from "@/screens/ProfileScreen";
import DronesScreen from "@/screens/DronesScreen";
import NewDroneScreen from "@/screens/NewDroneScreen";
import CustomFieldsScreen from "@/screens/CustomFieldsScreen";

import SplashScreen from "@/screens/SplashScreen";

export default function App() {
  return (
    <AuthProvider>
      <RouterShell />
    </AuthProvider>
  );
}

function RouterShell() {
  const { user, loading } = useAuth();
  const location = useLocation();

  // Hide the splash plugin when React is ready
  useEffect(() => {
    if (loading) return;
    (async () => {
      try {
        const { SplashScreen: NativeSplash } = await import(
          "@capacitor/splash-screen"
        );
        await NativeSplash.hide();
      } catch {
        // Plugin not available — running in web dev mode
      }
    })();
  }, [loading]);

  if (loading) {
    return <SplashScreen />;
  }

  // Not signed in — only auth routes allowed
  if (!user) {
    return (
      <Routes>
        <Route path="/login" element={<LoginScreen />} />
        <Route path="/signup" element={<SignupScreen />} />
        <Route
          path="*"
          element={
            <Navigate to={`/login?next=${encodeURIComponent(location.pathname)}`} replace />
          }
        />
      </Routes>
    );
  }

  // Signed in — full app
  return (
    <Routes>
      <Route path="/login" element={<Navigate to="/jobs" replace />} />
      <Route path="/signup" element={<Navigate to="/jobs" replace />} />
      <Route path="/" element={<Navigate to="/jobs" replace />} />

      <Route path="/jobs" element={<JobsScreen />} />
      <Route path="/jobs/new" element={<NewJobScreen />} />
      <Route path="/jobs/:id" element={<JobDetailScreen />} />
      <Route path="/jobs/:id/upload" element={<UploadFlightScreen />} />
      <Route path="/jobs/:id/log-flight" element={<LogFlightScreen />} />
      <Route path="/jobs/:id/report" element={<ReportScreen />} />

      <Route path="/flights" element={<FlightsScreen />} />
      <Route path="/flights/:id" element={<FlightDetailScreen />} />

      <Route path="/photos" element={<PhotosScreen />} />

      <Route path="/profile" element={<ProfileScreen />} />
      <Route path="/drones" element={<DronesScreen />} />
      <Route path="/drones/new" element={<NewDroneScreen />} />
      <Route path="/settings/fields" element={<CustomFieldsScreen />} />

      <Route path="*" element={<Navigate to="/jobs" replace />} />
    </Routes>
  );
}
