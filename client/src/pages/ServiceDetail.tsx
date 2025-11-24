import { useState, useEffect } from "react";
import { useRoute, useLocation } from "wouter";
import { useQuery, useMutation } from "@tanstack/react-query";
import { useAuth } from "@/hooks/useAuth";
import { useToast } from "@/hooks/use-toast";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Calendar } from "@/components/ui/calendar";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Skeleton } from "@/components/ui/skeleton";
import { MapPin, DollarSign, Calendar as CalendarIcon, Clock, User } from "lucide-react";
import { format } from "date-fns";
import { BookingChat } from "@/components/BookingChat";
import { PaymentCheckout } from "@/components/PaymentCheckout";
import type { ServiceWithProvider, User as UserType, InsertBooking, BookingWithDetails } from "@shared/schema";
import { insertBookingSchema } from "@shared/schema";
import { isUnauthorizedError } from "@/lib/authUtils";

export default function ServiceDetail() {
  const [, params] = useRoute("/services/:id");
  const serviceId = params?.id;
  const [, setLocation] = useLocation();
  const { user, isAuthenticated } = useAuth();
  const { toast } = useToast();
  const typedUser = user as UserType | undefined;

  const [bookingDate, setBookingDate] = useState<Date>();
  const [startTime, setStartTime] = useState("");
  const [hours, setHours] = useState(1);
  const [notes, setNotes] = useState("");
  const [bookingCreated, setBookingCreated] = useState<BookingWithDetails | null>(null);

  const { data: service, isLoading, error } = useQuery<ServiceWithProvider>({
    queryKey: ["/api/services", serviceId],
    enabled: !!serviceId && isAuthenticated,
  });

  const createBookingMutation = useMutation({
    mutationFn: async (bookingData: InsertBooking) => {
      const response = await apiRequest("POST", "/api/bookings", bookingData);
      return response as unknown as BookingWithDetails;
    },
    onSuccess: (booking) => {
      setBookingCreated(booking);
      toast({
        title: "Booking Created",
        description: "Proceed to payment to confirm your booking.",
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
        description: error.message || "Failed to create booking",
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

  const handleBooking = () => {
    if (!bookingDate || !startTime || !service || !typedUser) {
      toast({
        title: "Missing Information",
        description: "Please fill in all booking details",
        variant: "destructive",
      });
      return;
    }

    const bookingData: InsertBooking = {
      serviceId: service.id,
      customerId: typedUser.id,
      bookingDate,
      startTime,
      hours,
      notes: notes || undefined,
    };

    try {
      insertBookingSchema.parse(bookingData);
      createBookingMutation.mutate(bookingData);
    } catch (err: any) {
      toast({
        title: "Validation Error",
        description: err.message || "Invalid booking data",
        variant: "destructive",
      });
    }
  };

  const totalCost = service ? (parseFloat(service.hourlyRate) * hours).toFixed(2) : "0.00";

  const getInitials = (firstName?: string | null, lastName?: string | null) => {
    if (!firstName && !lastName) return "P";
    return `${firstName?.[0] || ""}${lastName?.[0] || ""}`.toUpperCase();
  };

  if (isLoading) {
    return (
      <div className="container px-4 py-8 md:px-6">
        <Skeleton className="h-96 w-full" />
      </div>
    );
  }

  if (!service) {
    return (
      <div className="container px-4 py-8 md:px-6">
        <Card className="p-12 text-center">
          <h2 className="text-2xl font-semibold mb-2">Service Not Found</h2>
          <p className="text-muted-foreground mb-6">The service you're looking for doesn't exist.</p>
          <Button onClick={() => setLocation("/discover")} data-testid="button-back-to-discover">
            Back to Services
          </Button>
        </Card>
      </div>
    );
  }

  const isOwnService = typedUser?.id === service.providerId;

  // Show payment checkout if booking was created
  if (bookingCreated) {
    return (
      <div className="min-h-screen bg-background">
        <div className="container px-4 py-8 md:px-6">
          <div className="max-w-2xl mx-auto">
            <div className="mb-8">
              <h1 className="text-3xl font-semibold mb-2">Complete Your Booking</h1>
              <p className="text-muted-foreground">Secure payment required to confirm your service booking</p>
            </div>
            <PaymentCheckout 
              booking={bookingCreated} 
              onPaymentSuccess={() => {
                setLocation("/bookings");
              }}
            />
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      <div className="container px-4 py-8 md:px-6">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Left: Service Details */}
          <div className="lg:col-span-2 space-y-6">
            {/* Service Image Placeholder */}
            <div className="aspect-video w-full overflow-hidden rounded-lg bg-gradient-to-br from-primary/20 to-primary/5 flex items-center justify-center">
              <span className="text-6xl font-semibold text-muted-foreground/50">
                {service.name[0].toUpperCase()}
              </span>
            </div>

            {/* Service Info */}
            <div className="space-y-4">
              <div>
                <h1 className="text-3xl md:text-4xl font-semibold mb-2">{service.name}</h1>
                {service.category && (
                  <p className="text-muted-foreground">{service.category}</p>
                )}
              </div>

              <div className="flex items-baseline gap-2">
                <span className="text-4xl font-semibold text-primary">
                  ${parseFloat(service.hourlyRate).toFixed(0)}
                </span>
                <span className="text-lg text-muted-foreground">/hour</span>
              </div>

              {service.city && (
                <div className="flex items-center gap-2 text-muted-foreground">
                  <MapPin className="h-5 w-5" />
                  <span>{service.city}{service.region && `, ${service.region}`}</span>
                </div>
              )}

              <div className="prose prose-sm max-w-none pt-4 border-t">
                <p className="text-base leading-relaxed whitespace-pre-wrap">{service.description}</p>
              </div>
            </div>

            {/* Provider Info */}
            <Card>
              <CardHeader>
                <CardTitle className="text-lg">About the Provider</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="flex items-center gap-4">
                  <Avatar className="h-16 w-16">
                    <AvatarImage src={service.provider.profileImageUrl || undefined} alt={service.provider.firstName || "Provider"} />
                    <AvatarFallback className="text-lg">{getInitials(service.provider.firstName, service.provider.lastName)}</AvatarFallback>
                  </Avatar>
                  <div>
                    <p className="font-semibold text-lg">
                      {service.provider.firstName} {service.provider.lastName}
                    </p>
                    <p className="text-sm text-muted-foreground">{service.provider.email}</p>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Right: Booking Widget */}
          <div className="lg:sticky lg:top-24 h-fit">
            <Card>
              <CardHeader>
                <CardTitle>Book This Service</CardTitle>
                <CardDescription>Select your preferred date and time</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                {isOwnService ? (
                  <div className="text-center py-8 text-muted-foreground">
                    <User className="h-12 w-12 mx-auto mb-3 opacity-50" />
                    <p>You cannot book your own service</p>
                  </div>
                ) : (
                  <>
                    {/* Date Picker */}
                    <div className="space-y-2">
                      <Label>Date</Label>
                      <Popover>
                        <PopoverTrigger asChild>
                          <Button
                            variant="outline"
                            className="w-full justify-start text-left font-normal"
                            data-testid="button-select-date"
                          >
                            <CalendarIcon className="mr-2 h-4 w-4" />
                            {bookingDate ? format(bookingDate, "PPP") : "Pick a date"}
                          </Button>
                        </PopoverTrigger>
                        <PopoverContent className="w-auto p-0" align="start">
                          <Calendar
                            mode="single"
                            selected={bookingDate}
                            onSelect={setBookingDate}
                            disabled={(date) => date < new Date()}
                            initialFocus
                          />
                        </PopoverContent>
                      </Popover>
                    </div>

                    {/* Time Input */}
                    <div className="space-y-2">
                      <Label>Start Time</Label>
                      <Input
                        type="time"
                        value={startTime}
                        onChange={(e) => setStartTime(e.target.value)}
                        data-testid="input-start-time"
                      />
                    </div>

                    {/* Hours Input */}
                    <div className="space-y-2">
                      <Label>Number of Hours</Label>
                      <Input
                        type="number"
                        min="1"
                        value={hours}
                        onChange={(e) => setHours(Math.max(1, parseInt(e.target.value) || 1))}
                        data-testid="input-hours"
                      />
                    </div>

                    {/* Notes */}
                    <div className="space-y-2">
                      <Label>Notes (Optional)</Label>
                      <Textarea
                        placeholder="Add any special requests or notes..."
                        value={notes}
                        onChange={(e) => setNotes(e.target.value)}
                        rows={3}
                        data-testid="textarea-notes"
                      />
                    </div>

                    {/* Total Cost */}
                    <div className="flex items-center justify-between py-4 border-t border-b">
                      <span className="font-semibold">Total Cost</span>
                      <div className="flex items-baseline gap-1">
                        <DollarSign className="h-5 w-5 text-primary" />
                        <span className="text-2xl font-semibold text-primary">{totalCost}</span>
                      </div>
                    </div>

                    {/* Book Button */}
                    <Button
                      className="w-full"
                      size="lg"
                      onClick={handleBooking}
                      disabled={createBookingMutation.isPending || !bookingDate || !startTime}
                      data-testid="button-book-now"
                    >
                      {createBookingMutation.isPending ? "Booking..." : "Book Now"}
                    </Button>
                  </>
                )}
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
}
