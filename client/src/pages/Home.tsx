import { useEffect } from "react";
import { useLocation } from "wouter";
import { useAuth } from "@/hooks/useAuth";
import { useToast } from "@/hooks/use-toast";
import type { User } from "@shared/schema";

export default function Home() {
  const { user, isLoading, isAuthenticated } = useAuth();
  const [, setLocation] = useLocation();
  const { toast } = useToast();
  const typedUser = user as User | undefined;

  useEffect(() => {
    if (!isLoading && isAuthenticated && typedUser) {
      // Redirect based on user role
      if (typedUser.role === 'provider') {
        setLocation('/provider/dashboard');
      } else {
        setLocation('/discover');
      }
    }
  }, [isLoading, isAuthenticated, typedUser, setLocation]);

  // Show loading state while checking auth
  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-center space-y-4">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mx-auto" />
          <p className="text-muted-foreground">Loading...</p>
        </div>
      </div>
    );
  }

  return null;
}
