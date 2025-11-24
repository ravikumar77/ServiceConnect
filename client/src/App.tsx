import { Switch, Route } from "wouter";
import { queryClient } from "./lib/queryClient";
import { QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { useAuth } from "@/hooks/useAuth";
import { Header } from "@/components/Header";
import Landing from "@/pages/Landing";
import Home from "@/pages/Home";
import ServiceDiscovery from "@/pages/ServiceDiscovery";
import ServiceDetail from "@/pages/ServiceDetail";
import ProviderDashboard from "@/pages/ProviderDashboard";
import CreateService from "@/pages/CreateService";
import EditService from "@/pages/EditService";
import MyBookings from "@/pages/MyBookings";
import Profile from "@/pages/Profile";
import NotFound from "@/pages/not-found";

function Router() {
  const { isAuthenticated, isLoading } = useAuth();

  // Show loading state while checking authentication
  if (isLoading) {
    return (
      <div className="min-h-screen flex flex-col">
        <Header />
        <div className="flex-1 flex items-center justify-center">
          <div className="text-center space-y-4">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mx-auto" />
            <p className="text-muted-foreground">Loading...</p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex flex-col">
      <Header />
      <div className="flex-1">
        <Switch>
          {!isAuthenticated ? (
            <Route path="/" component={Landing} />
          ) : (
            <>
              <Route path="/" component={Home} />
              <Route path="/discover" component={ServiceDiscovery} />
              <Route path="/services/create" component={CreateService} />
              <Route path="/services/:id/edit" component={EditService} />
              <Route path="/services/:id" component={ServiceDetail} />
              <Route path="/provider/dashboard" component={ProviderDashboard} />
              <Route path="/bookings" component={MyBookings} />
              <Route path="/profile" component={Profile} />
            </>
          )}
          <Route component={NotFound} />
        </Switch>
      </div>
    </div>
  );
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <Toaster />
        <Router />
      </TooltipProvider>
    </QueryClientProvider>
  );
}

export default App;
