import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { SidebarProvider } from "@/components/ui/sidebar";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { AuthProvider, useAuth } from "@/hooks/useAuth";
import { AppSidebar } from "@/components/AppSidebar";
import Landing from "./pages/Landing";
import Auth from "./pages/Auth";
import PatientDashboard from "./pages/PatientDashboard";
import Overview from "./pages/Overview";
import Analytics from "./pages/Analytics";
import Prediction from "./pages/Prediction";
import ModelPerformance from "./pages/ModelPerformance";
import FeatureInsights from "./pages/FeatureInsights";
import Records from "./pages/Records";
import NotFound from "./pages/NotFound";
import { Loader2 } from "lucide-react";

const queryClient = new QueryClient();

function ProtectedRoute({ children, allowedRoles }: { children: React.ReactNode; allowedRoles?: string[] }) {
  const { user, loading, profile } = useAuth();

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin" />
      </div>
    );
  }

  if (!user) {
    return <Navigate to="/auth" replace />;
  }

  if (allowedRoles && profile && !allowedRoles.includes(profile.role)) {
    return profile.role === 'patient' ? <Navigate to="/patient" replace /> : <Navigate to="/dashboard" replace />;
  }

  return <>{children}</>;
}

function DashboardLayout({ children }: { children: React.ReactNode }) {
  return (
    <SidebarProvider>
      <div className="min-h-screen flex w-full">
        <AppSidebar />
        <main className="flex-1">{children}</main>
      </div>
    </SidebarProvider>
  );
}

function AppContent() {
  const { user, loading, profile } = useAuth();

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin" />
      </div>
    );
  }

  return (
    <Routes>
      <Route path="/" element={
        user 
          ? (profile?.role === 'patient' ? <Navigate to="/patient" replace /> : <Navigate to="/dashboard" replace />)
          : <Landing />
      } />
      <Route path="/auth" element={
        user 
          ? (profile?.role === 'patient' ? <Navigate to="/patient" replace /> : <Navigate to="/dashboard" replace />)
          : <Auth />
      } />
      
      <Route path="/patient" element={
        <ProtectedRoute allowedRoles={['patient']}>
          <PatientDashboard />
        </ProtectedRoute>
      } />
      
      <Route path="/dashboard" element={
        <ProtectedRoute allowedRoles={['doctor']}>
          <DashboardLayout><Overview /></DashboardLayout>
        </ProtectedRoute>
      } />
      
      <Route path="/analytics" element={
        <ProtectedRoute allowedRoles={['doctor']}>
          <DashboardLayout><Analytics /></DashboardLayout>
        </ProtectedRoute>
      } />
      
      <Route path="/prediction" element={
        <ProtectedRoute allowedRoles={['doctor']}>
          <DashboardLayout><Prediction /></DashboardLayout>
        </ProtectedRoute>
      } />
      
      <Route path="/model-performance" element={
        <ProtectedRoute allowedRoles={['doctor']}>
          <DashboardLayout><ModelPerformance /></DashboardLayout>
        </ProtectedRoute>
      } />
      
      <Route path="/feature-insights" element={
        <ProtectedRoute allowedRoles={['doctor']}>
          <DashboardLayout><FeatureInsights /></DashboardLayout>
        </ProtectedRoute>
      } />
      
      <Route path="/records" element={
        <ProtectedRoute allowedRoles={['doctor']}>
          <DashboardLayout><Records /></DashboardLayout>
        </ProtectedRoute>
      } />

      <Route path="*" element={<NotFound />} />
    </Routes>
  );
}

export default function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <AuthProvider>
          <BrowserRouter>
            <AppContent />
            <Toaster />
            <Sonner />
          </BrowserRouter>
        </AuthProvider>
      </TooltipProvider>
    </QueryClientProvider>
  );
}