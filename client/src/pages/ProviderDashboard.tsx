import { useState, useEffect } from "react";
import { Link, useLocation } from "wouter";
import { useQuery, useMutation } from "@tanstack/react-query";
import { useAuth } from "@/hooks/useAuth";
import { useToast } from "@/hooks/use-toast";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle, CardFooter } from "@/components/ui/card";
import { BookingCard } from "@/components/BookingCard";
import { BookingChat } from "@/components/BookingChat";
import { Skeleton } from "@/components/ui/skeleton";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Plus, Briefcase, Calendar, DollarSign, Edit, Trash2, MessageCircle, X } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import type { Service, BookingWithDetails, User, UpdateBookingStatus } from "@shared/schema";
import { isUnauthorizedError } from "@/lib/authUtils";

export default function ProviderDashboard() {
  const { user, isLoading: authLoading, isAuthenticated } = useAuth();
  const { toast } = useToast();
  const [, setLocation] = useLocation();
  const typedUser = user as User | undefined;
  const [deleteServiceId, setDeleteServiceId] = useState<string | null>(null);
  const [chatBookingId, setChatBookingId] = useState<string | null>(null);

  // Redirect if not a provider
  useEffect(() => {
    if (!authLoading && isAuthenticated && typedUser?.role !== 'provider') {
      toast({
        title: "Access Denied",
        description: "This page is only for service providers",
        variant: "destructive",
      });
      setLocation('/discover');
    }
  }, [authLoading, isAuthenticated, typedUser, toast, setLocation]);

  const { data: services, isLoading: servicesLoading, error: servicesError } = useQuery<Service[]>({
    queryKey: ["/api/provider/services"],
    enabled: isAuthenticated && typedUser?.role === 'provider',
  });

  const { data: bookings, isLoading: bookingsLoading, error: bookingsError } = useQuery<BookingWithDetails[]>({
    queryKey: ["/api/provider/bookings"],
    enabled: isAuthenticated && typedUser?.role === 'provider',
  });

  const deleteServiceMutation = useMutation({
    mutationFn: async (serviceId: string) => {
      await apiRequest("DELETE", `/api/services/${serviceId}`, undefined);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/provider/services"] });
      toast({
        title: "Service Deleted",
        description: "Your service has been removed",
      });
      setDeleteServiceId(null);
    },
    onError: (error: Error) => {
      if (isUnauthorizedError(error)) {
        toast({
          title: "Unauthorized",
          description: "You are logged out. Logging in again...",
          variant: "destructive",
        });
        setTimeout(() => {
          window.location.href = "/api/login";
        }, 500);
        return;
      }
      toast({
        title: "Error",
        description: error.message || "Failed to delete service",
        variant: "destructive",
      });
    },
  });

  const updateBookingMutation = useMutation({
    mutationFn: async ({ bookingId, status }: { bookingId: string; status: UpdateBookingStatus['status'] }) => {
      await apiRequest("PATCH", `/api/bookings/${bookingId}/status`, { status });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/provider/bookings"] });
      toast({
        title: "Booking Updated",
        description: "Booking status has been updated",
      });
    },
    onError: (error: Error) => {
      if (isUnauthorizedError(error)) {
        toast({
          title: "Unauthorized",
          description: "You are logged out. Logging in again...",
          variant: "destructive",
        });
        setTimeout(() => {
          window.location.href = "/api/login";
        }, 500);
        return;
      }
      toast({
        title: "Error",
        description: error.message || "Failed to update booking",
        variant: "destructive",
      });
    },
  });

  useEffect(() => {
    if (servicesError && isUnauthorizedError(servicesError as Error)) {
      toast({
        title: "Unauthorized",
        description: "You are logged out. Logging in again...",
        variant: "destructive",
      });
      setTimeout(() => {
        window.location.href = "/api/login";
      }, 500);
    }
  }, [servicesError, toast]);

  const handleUpdateBookingStatus = (bookingId: string, status: UpdateBookingStatus['status']) => {
    updateBookingMutation.mutate({ bookingId, status });
  };

  const activeServices = services?.filter(s => s.isActive === 1) || [];
  const pendingBookings = bookings?.filter(b => b.status === 'pending') || [];
  const totalEarnings = bookings
    ?.filter(b => b.status === 'completed')
    .reduce((sum, b) => sum + parseFloat(b.totalCost), 0) || 0;

  if (authLoading || servicesLoading) {
    return (
      <div className="container px-4 py-8 md:px-6">
        <Skeleton className="h-96 w-full" />
      </div>
    );
  }

  if (typedUser?.role !== 'provider') {
    return null;
  }

  return (
    <div className="min-h-screen bg-background">
      <div className="container px-4 py-8 md:px-6">
        {/* Header */}
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 mb-8">
          <div>
            <h1 className="text-3xl md:text-4xl font-semibold mb-2">Provider Dashboard</h1>
            <p className="text-muted-foreground">Manage your services and bookings</p>
          </div>
          <Button asChild data-testid="button-create-service">
            <Link href="/services/create">
              <Plus className="h-4 w-4 mr-2" />
              Create Service
            </Link>
          </Button>
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Active Services</CardTitle>
              <Briefcase className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-semibold">{activeServices.length}</div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Pending Bookings</CardTitle>
              <Calendar className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-semibold">{pendingBookings.length}</div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Total Earnings</CardTitle>
              <DollarSign className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-semibold">${totalEarnings.toFixed(2)}</div>
            </CardContent>
          </Card>
        </div>

        {/* Tabs */}
        <Tabs defaultValue="services" className="space-y-6">
          <TabsList>
            <TabsTrigger value="services" data-testid="tab-services">My Services</TabsTrigger>
            <TabsTrigger value="bookings" data-testid="tab-bookings">Bookings</TabsTrigger>
          </TabsList>

          <TabsContent value="services" className="space-y-4">
            {activeServices.length === 0 ? (
              <Card className="p-12">
                <div className="text-center space-y-3">
                  <Briefcase className="h-12 w-12 mx-auto text-muted-foreground" />
                  <h3 className="text-lg font-semibold">No services yet</h3>
                  <p className="text-muted-foreground mb-4">
                    Create your first service to start receiving bookings
                  </p>
                  <Button asChild data-testid="button-create-first-service">
                    <Link href="/services/create">
                      <Plus className="h-4 w-4 mr-2" />
                      Create Service
                    </Link>
                  </Button>
                </div>
              </Card>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {activeServices.map((service) => (
                  <Card key={service.id} data-testid={`card-my-service-${service.id}`}>
                    <CardHeader>
                      <div className="flex items-start justify-between gap-2">
                        <div className="flex-1 min-w-0">
                          <CardTitle className="text-lg line-clamp-2">{service.name}</CardTitle>
                          {service.category && (
                            <Badge variant="secondary" className="mt-2 text-xs">
                              {service.category}
                            </Badge>
                          )}
                        </div>
                      </div>
                    </CardHeader>
                    <CardContent>
                      <p className="text-sm text-muted-foreground line-clamp-3 mb-4">
                        {service.description}
                      </p>
                      <div className="flex items-baseline gap-1">
                        <span className="text-2xl font-semibold text-primary">
                          ${parseFloat(service.hourlyRate).toFixed(0)}
                        </span>
                        <span className="text-sm text-muted-foreground">/hour</span>
                      </div>
                    </CardContent>
                    <CardFooter className="flex gap-2 border-t pt-4">
                      <Button
                        variant="outline"
                        size="sm"
                        className="flex-1"
                        asChild
                        data-testid={`button-edit-${service.id}`}
                      >
                        <Link href={`/services/${service.id}/edit`}>
                          <Edit className="h-4 w-4 mr-2" />
                          Edit
                        </Link>
                      </Button>
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => setDeleteServiceId(service.id)}
                        data-testid={`button-delete-${service.id}`}
                      >
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </CardFooter>
                  </Card>
                ))}
              </div>
            )}
          </TabsContent>

          <TabsContent value="bookings" className="space-y-6">
            {!bookings || bookings.length === 0 ? (
              <Card className="p-12">
                <div className="text-center space-y-3">
                  <Calendar className="h-12 w-12 mx-auto text-muted-foreground" />
                  <h3 className="text-lg font-semibold">No bookings yet</h3>
                  <p className="text-muted-foreground">
                    Your bookings will appear here once customers start booking your services
                  </p>
                </div>
              </Card>
            ) : (
              <div className="grid grid-cols-1 gap-6">
                {bookings.map((booking) => (
                  <div key={booking.id} className="space-y-4">
                    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                      <div className="lg:col-span-1">
                        <BookingCard
                          booking={booking}
                          onUpdateStatus={handleUpdateBookingStatus}
                          isProvider
                        />
                      </div>
                      {chatBookingId === booking.id && (
                        <div className="lg:col-span-2">
                          <div className="relative">
                            <Button
                              variant="ghost"
                              size="icon"
                              onClick={() => setChatBookingId(null)}
                              className="absolute -top-2 -right-2 z-10"
                              data-testid="button-close-chat"
                            >
                              <X className="h-4 w-4" />
                            </Button>
                            <BookingChat bookingId={booking.id} currentUser={typedUser} />
                          </div>
                        </div>
                      )}
                    </div>
                    {chatBookingId !== booking.id && (
                      <Button
                        variant="outline"
                        className="w-full"
                        onClick={() => setChatBookingId(booking.id)}
                        data-testid="button-open-chat"
                      >
                        <MessageCircle className="h-4 w-4 mr-2" />
                        View Messages
                      </Button>
                    )}
                  </div>
                ))}
              </div>
            )}
          </TabsContent>
        </Tabs>
      </div>

      {/* Delete Confirmation Dialog */}
      <AlertDialog open={!!deleteServiceId} onOpenChange={(open) => !open && setDeleteServiceId(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete Service</AlertDialogTitle>
            <AlertDialogDescription>
              Are you sure you want to delete this service? This action cannot be undone.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel data-testid="button-cancel-delete">Cancel</AlertDialogCancel>
            <AlertDialogAction
              onClick={() => deleteServiceId && deleteServiceMutation.mutate(deleteServiceId)}
              data-testid="button-confirm-delete"
            >
              Delete
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
