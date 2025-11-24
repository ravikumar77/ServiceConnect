import { useEffect, useState } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { useAuth } from "@/hooks/useAuth";
import { useToast } from "@/hooks/use-toast";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { BookingCard } from "@/components/BookingCard";
import { BookingChat } from "@/components/BookingChat";
import { Card } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Calendar, MessageCircle, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import type { BookingWithDetails, User, UpdateBookingStatus } from "@shared/schema";
import { isUnauthorizedError } from "@/lib/authUtils";

export default function MyBookings() {
  const { user, isAuthenticated } = useAuth();
  const { toast } = useToast();
  const typedUser = user as User | undefined;
  const [chatBookingId, setChatBookingId] = useState<string | null>(null);

  const { data: bookings, isLoading, error } = useQuery<BookingWithDetails[]>({
    queryKey: ["/api/bookings"],
    enabled: isAuthenticated,
  });

  const updateBookingMutation = useMutation({
    mutationFn: async ({ bookingId, status }: { bookingId: string; status: UpdateBookingStatus['status'] }) => {
      await apiRequest("PATCH", `/api/bookings/${bookingId}/status`, { status });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/bookings"] });
      toast({
        title: "Booking Updated",
        description: "Your booking has been updated",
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
    if (error && isUnauthorizedError(error as Error)) {
      toast({
        title: "Unauthorized",
        description: "You are logged out. Logging in again...",
        variant: "destructive",
      });
      setTimeout(() => {
        window.location.href = "/api/login";
      }, 500);
    }
  }, [error, toast]);

  const handleUpdateStatus = (bookingId: string, status: UpdateBookingStatus['status']) => {
    updateBookingMutation.mutate({ bookingId, status });
  };

  const handleViewDetails = (bookingId: string) => {
    toast({
      title: "View Details",
      description: "Full booking details coming soon",
    });
  };

  const handleReschedule = (bookingId: string) => {
    toast({
      title: "Reschedule",
      description: "Reschedule feature coming soon",
    });
  };

  const handleChatOpen = (bookingId: string) => {
    setChatBookingId(chatBookingId === bookingId ? null : bookingId);
  };

  const activeBookings = bookings?.filter(b => b.status === 'pending' || b.status === 'confirmed') || [];
  const pastBookings = bookings?.filter(b => b.status === 'completed' || b.status === 'cancelled') || [];

  if (isLoading) {
    return (
      <div className="container px-4 py-8 md:px-6">
        <Skeleton className="h-96 w-full" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-b from-gray-50 to-white">
      <div className="container px-4 py-12 md:px-6 max-w-7xl mx-auto">
        {/* Header */}
        <div className="mb-12">
          <h1 className="text-4xl md:text-5xl font-bold text-gray-900 mb-2">My Bookings</h1>
          <p className="text-xl text-gray-600">Manage and track all your service bookings</p>
        </div>

        {/* Tabs */}
        <Tabs defaultValue="active" className="space-y-8">
          <TabsList className="border-b border-gray-200 bg-transparent p-0">
            <TabsTrigger 
              value="active" 
              data-testid="tab-active"
              className="border-b-2 border-transparent data-[state=active]:border-rose-600 rounded-none px-6 py-3"
            >
              <span className="font-semibold">Active Bookings</span>
              <span className="ml-2 bg-rose-100 text-rose-700 rounded-full px-2.5 py-0.5 text-sm font-medium">
                {activeBookings.length}
              </span>
            </TabsTrigger>
            <TabsTrigger 
              value="past" 
              data-testid="tab-past"
              className="border-b-2 border-transparent data-[state=active]:border-rose-600 rounded-none px-6 py-3"
            >
              <span className="font-semibold">Past Bookings</span>
              <span className="ml-2 bg-gray-100 text-gray-700 rounded-full px-2.5 py-0.5 text-sm font-medium">
                {pastBookings.length}
              </span>
            </TabsTrigger>
          </TabsList>

          {/* Active Tab */}
          <TabsContent value="active" className="space-y-6">
            {activeBookings.length === 0 ? (
              <Card className="p-12 border-2 border-dashed border-gray-300 bg-gradient-to-br from-gray-50 to-white">
                <div className="text-center space-y-4">
                  <Calendar className="h-16 w-16 mx-auto text-gray-400" />
                  <div className="space-y-2">
                    <h3 className="text-xl font-bold text-gray-900">No active bookings</h3>
                    <p className="text-gray-600 max-w-sm mx-auto">
                      Your upcoming bookings will appear here. Start by discovering services in your area.
                    </p>
                  </div>
                </div>
              </Card>
            ) : (
              <>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                  {activeBookings.map((booking) => (
                    <BookingCard
                      key={booking.id}
                      booking={booking}
                      onUpdateStatus={handleUpdateStatus}
                      onViewDetails={handleViewDetails}
                      onReschedule={handleReschedule}
                      onChat={handleChatOpen}
                    />
                  ))}
                </div>

                {/* Chat Panel */}
                {chatBookingId && (
                  <div className="mt-8 p-6 bg-white border-2 border-rose-200 rounded-lg">
                    <div className="flex items-center justify-between mb-4">
                      <h3 className="text-lg font-bold text-gray-900">Chat with Provider</h3>
                      <Button
                        variant="ghost"
                        size="icon"
                        onClick={() => setChatBookingId(null)}
                        data-testid="button-close-chat"
                      >
                        <X className="h-5 w-5" />
                      </Button>
                    </div>
                    <BookingChat bookingId={chatBookingId} currentUser={typedUser} />
                  </div>
                )}
              </>
            )}
          </TabsContent>

          {/* Past Tab */}
          <TabsContent value="past" className="space-y-6">
            {pastBookings.length === 0 ? (
              <Card className="p-12 border-2 border-dashed border-gray-300 bg-gradient-to-br from-gray-50 to-white">
                <div className="text-center space-y-4">
                  <Calendar className="h-16 w-16 mx-auto text-gray-400" />
                  <div className="space-y-2">
                    <h3 className="text-xl font-bold text-gray-900">No past bookings</h3>
                    <p className="text-gray-600 max-w-sm mx-auto">
                      Your completed and cancelled bookings will appear here.
                    </p>
                  </div>
                </div>
              </Card>
            ) : (
              <>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                  {pastBookings.map((booking) => (
                    <BookingCard
                      key={booking.id}
                      booking={booking}
                      onViewDetails={handleViewDetails}
                      onChat={handleChatOpen}
                    />
                  ))}
                </div>

                {/* Chat Panel */}
                {chatBookingId && (
                  <div className="mt-8 p-6 bg-white border-2 border-rose-200 rounded-lg">
                    <div className="flex items-center justify-between mb-4">
                      <h3 className="text-lg font-bold text-gray-900">Chat with Provider</h3>
                      <Button
                        variant="ghost"
                        size="icon"
                        onClick={() => setChatBookingId(null)}
                        data-testid="button-close-chat"
                      >
                        <X className="h-5 w-5" />
                      </Button>
                    </div>
                    <BookingChat bookingId={chatBookingId} currentUser={typedUser} />
                  </div>
                )}
              </>
            )}
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
}
