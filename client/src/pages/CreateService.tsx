import { useState, useEffect } from "react";
import { useLocation } from "wouter";
import { useMutation } from "@tanstack/react-query";
import { useAuth } from "@/hooks/useAuth";
import { useToast } from "@/hooks/use-toast";
import { useGeolocation } from "@/hooks/useGeolocation";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { ArrowLeft, MapPin } from "lucide-react";
import type { InsertService, User } from "@shared/schema";
import { insertServiceSchema } from "@shared/schema";
import { isUnauthorizedError } from "@/lib/authUtils";

export default function CreateService() {
  const [, setLocation] = useLocation();
  const { user, isLoading: authLoading, isAuthenticated } = useAuth();
  const { toast } = useToast();
  const geoLocation = useGeolocation();
  const typedUser = user as User | undefined;

  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [hourlyRate, setHourlyRate] = useState("");
  const [category, setCategory] = useState("");
  const [city, setCity] = useState("");
  const [region, setRegion] = useState("");
  const [country, setCountry] = useState("");
  const [latitude, setLatitude] = useState<number | undefined>();
  const [longitude, setLongitude] = useState<number | undefined>();
  const [useCurrentLocation, setUseCurrentLocation] = useState(false);

  // Redirect if not a provider
  useEffect(() => {
    if (!authLoading && isAuthenticated && typedUser?.role !== 'provider') {
      toast({
        title: "Access Denied",
        description: "Only providers can create services",
        variant: "destructive",
      });
      setLocation('/');
    }
  }, [authLoading, isAuthenticated, typedUser, toast, setLocation]);

  // Pre-fill location from user profile
  useEffect(() => {
    if (typedUser) {
      setCity(typedUser.city || "");
      setRegion(typedUser.region || "");
      setCountry(typedUser.country || "");
      setLatitude(typedUser.latitude ? parseFloat(String(typedUser.latitude)) : undefined);
      setLongitude(typedUser.longitude ? parseFloat(String(typedUser.longitude)) : undefined);
    }
  }, [typedUser]);

  // Auto-fill with current GPS location when available
  useEffect(() => {
    if (!geoLocation.loading && !geoLocation.error && geoLocation.latitude && geoLocation.longitude) {
      setLatitude(geoLocation.latitude);
      setLongitude(geoLocation.longitude);
      setUseCurrentLocation(true);
      toast({
        title: "Location Detected",
        description: "Your current location has been detected and filled in",
      });
    }
  }, [geoLocation.latitude, geoLocation.longitude, geoLocation.loading, geoLocation.error, toast]);

  const createServiceMutation = useMutation({
    mutationFn: async (serviceData: InsertService) => {
      await apiRequest("POST", "/api/services", serviceData);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/provider/services"] });
      toast({
        title: "Service Created",
        description: "Your service has been created successfully",
      });
      setLocation("/provider/dashboard");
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
        description: error.message || "Failed to create service",
        variant: "destructive",
      });
    },
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    if (!typedUser) return;

    const serviceData: InsertService = {
      providerId: typedUser.id,
      name,
      description,
      hourlyRate,
      currency: "USD",
      category: category || undefined,
      city: city || undefined,
      region: region || undefined,
      country: country || undefined,
      latitude: latitude ? String(latitude) : undefined,
      longitude: longitude ? String(longitude) : undefined,
      isActive: 1,
    };

    try {
      insertServiceSchema.parse(serviceData);
      createServiceMutation.mutate(serviceData);
    } catch (err: any) {
      toast({
        title: "Validation Error",
        description: err.errors?.[0]?.message || "Please check your input",
        variant: "destructive",
      });
    }
  };

  if (authLoading) {
    return null;
  }

  if (typedUser?.role !== 'provider') {
    return null;
  }

  return (
    <div className="min-h-screen bg-background">
      <div className="container px-4 py-8 md:px-6">
        <div className="max-w-2xl mx-auto space-y-6">
          {/* Header */}
          <div className="flex items-center gap-4 mb-8">
            <Button
              variant="ghost"
              size="icon"
              onClick={() => setLocation("/provider/dashboard")}
              data-testid="button-back"
            >
              <ArrowLeft className="h-5 w-5" />
            </Button>
            <div>
              <h1 className="text-3xl font-semibold">Create New Service</h1>
              <p className="text-muted-foreground">Add a service to your portfolio</p>
            </div>
          </div>

          {/* Geolocation Status */}
          {!geoLocation.loading && geoLocation.error && (
            <Card className="border-amber-200 bg-amber-50 dark:border-amber-900 dark:bg-amber-950">
              <CardContent className="pt-6">
                <div className="flex items-start gap-3">
                  <MapPin className="h-5 w-5 text-amber-600 mt-0.5 flex-shrink-0" />
                  <div>
                    <p className="font-medium text-amber-900 dark:text-amber-100">Location Info</p>
                    <p className="text-sm text-amber-800 dark:text-amber-200">{geoLocation.error}</p>
                  </div>
                </div>
              </CardContent>
            </Card>
          )}

          <form onSubmit={handleSubmit} className="space-y-6">
            {/* Service Details */}
            <Card>
              <CardHeader>
                <CardTitle>Service Details</CardTitle>
                <CardDescription>Describe the service you want to offer</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="name">Service Name *</Label>
                  <Input
                    id="name"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="e.g., Home Cleaning, Plumbing Repair"
                    required
                    data-testid="input-name"
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="description">Description *</Label>
                  <Textarea
                    id="description"
                    value={description}
                    onChange={(e) => setDescription(e.target.value)}
                    placeholder="Describe your service in detail..."
                    rows={5}
                    required
                    data-testid="textarea-description"
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="category">Category</Label>
                  <Input
                    id="category"
                    value={category}
                    onChange={(e) => setCategory(e.target.value)}
                    placeholder="e.g., Home Services, Professional"
                    data-testid="input-category"
                  />
                </div>
              </CardContent>
            </Card>

            {/* Pricing */}
            <Card>
              <CardHeader>
                <CardTitle>Pricing</CardTitle>
                <CardDescription>Set your hourly rate</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="hourlyRate">Hourly Rate (USD) *</Label>
                  <div className="relative">
                    <span className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground">$</span>
                    <Input
                      id="hourlyRate"
                      type="text"
                      value={hourlyRate}
                      onChange={(e) => {
                        const value = e.target.value;
                        if (value === '' || /^\d*\.?\d{0,2}$/.test(value)) {
                          setHourlyRate(value);
                        }
                      }}
                      placeholder="50.00"
                      className="pl-7"
                      required
                      data-testid="input-hourly-rate"
                    />
                  </div>
                  <p className="text-xs text-muted-foreground">
                    This is the amount you'll charge per hour
                  </p>
                </div>
              </CardContent>
            </Card>

            {/* Location */}
            <Card>
              <CardHeader>
                <CardTitle>Service Location</CardTitle>
                <CardDescription>Where do you provide this service?</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="city">City</Label>
                  <Input
                    id="city"
                    value={city}
                    onChange={(e) => setCity(e.target.value)}
                    placeholder="San Francisco"
                    data-testid="input-city"
                  />
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="region">State/Region</Label>
                    <Input
                      id="region"
                      value={region}
                      onChange={(e) => setRegion(e.target.value)}
                      placeholder="California"
                      data-testid="input-region"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="country">Country</Label>
                    <Input
                      id="country"
                      value={country}
                      onChange={(e) => setCountry(e.target.value)}
                      placeholder="United States"
                      data-testid="input-country"
                    />
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Submit Buttons */}
            <div className="flex gap-4">
              <Button
                type="button"
                variant="outline"
                onClick={() => setLocation("/provider/dashboard")}
                className="flex-1"
                data-testid="button-cancel"
              >
                Cancel
              </Button>
              <Button
                type="submit"
                disabled={createServiceMutation.isPending}
                className="flex-1"
                data-testid="button-create"
              >
                {createServiceMutation.isPending ? "Creating..." : "Create Service"}
              </Button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}
