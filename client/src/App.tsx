import { Switch, Route } from "wouter";
import { queryClient } from "./lib/queryClient";
import { QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import NotFound from "@/pages/not-found";
import AuthPage from "@/pages/auth-page";
import Dashboard from "@/pages/dashboard";
import Schedule from "@/pages/schedule";
import CreateSession from "@/pages/create-session";
import QrScanner from "@/pages/qr-scanner";
import { useAuth } from "@/hooks/use-auth";
import { useRole } from "@/hooks/use-role";
import { Loader2 } from "lucide-react";

function PrivateRoute({ component: Component, ...rest }: any) {
  const { user, isLoading } = useAuth();
  const { role } = useRole();

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  if (!user) {
    // Redirect logic handled by auth hook generally, but safe to show AuthPage
    return <AuthPage />;
  }
  
  // If user is logged in but hasn't selected role yet
  if (!role) {
    return <AuthPage />;
  }

  return <Component {...rest} />;
}

function Router() {
  return (
    <Switch>
      <Route path="/api/login" component={() => {
        window.location.href = "/api/login";
        return null;
      }} />
      <Route path="/auth" component={AuthPage} />
      
      <Route path="/" component={() => <PrivateRoute component={Dashboard} />} />
      <Route path="/schedule" component={() => <PrivateRoute component={Schedule} />} />
      <Route path="/create" component={() => <PrivateRoute component={CreateSession} />} />
      <Route path="/scan" component={() => <PrivateRoute component={QrScanner} />} />
      
      <Route component={NotFound} />
    </Switch>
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
