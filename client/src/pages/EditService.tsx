import { useState, useEffect } from "react";
import { useRoute, useLocation } from "wouter";
import { useQuery, useMutation } from "@tanstack/react-query";
import { useAuth } from "@/hooks/useAuth";
import { useToast } from "@/hooks/use-toast";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Skeleton } from "@/components/ui/skeleton";
import { ArrowLeft } from "lucide-react";
import type { Service, UpdateService, User } from "@shared/schema";
import { updateServiceSchema } from "@shared/schema";
import { isUnauthorizedError } from "@/lib/authUtils";

export default function EditService() {
  const [match, params] = useRoute("/services/:id/edit");
  const serviceId = params?.id;
  const [, setLocation] = useLocation();
  const { user, isAuthenticated } = useAuth();
  const { toast } = useToast();
  const typedUser = user as User | undefined;

  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [hourlyRate, setHourlyRate] = useState("");
  const [category, setCategory] = useState("");
  const [city, setCity] = useState("");
  const [region, setRegion] = useState("");
  const [country, setCountry] = useState("");

  const { data: service, isLoading, error } = useQuery<Service>({
    queryKey: ["/api/services", serviceId],
    enabled: !!serviceId && isAuthenticated,
  });

  // Populate form when service data loads
  useEffect(() => {
    if (service) {
      setName(service.name);
      setDescription(service.description);
      setHourlyRate(parseFloat(service.hourlyRate).toFixed(2));
      setCategory(service.category || "");
      setCity(service.city || "");
      setRegion(service.region || "");
      setCountry(service.country || "");
    }
  }, [service]);

  // Check if user owns this service
  useEffect(() => {
    if (service && typedUser && service.providerId !== typedUser.id) {
      toast({
        title: "Access Denied",
        description: "You can only edit your own services",
        variant: "destructive",
      });
      setLocation("/provider/dashboard");
    }
  }, [service, typedUser, toast, setLocation]);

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

  const updateServiceMutation = useMutation({
    mutationFn: async (serviceData: UpdateService) => {
      await apiRequest("PATCH", `/api/services/${serviceId}`, serviceData);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/provider/services"] });
      queryClient.invalidateQueries({ queryKey: ["/api/services", serviceId] });
      toast({
        title: "Service Updated",
        description: "Your service has been updated successfully",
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
        description: error.message || "Failed to update service",
        variant: "destructive",
      });
    },
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    const serviceData: UpdateService = {
      name,
      description,
      hourlyRate,
      category: category || undefined,
      city: city || undefined,
      region: region || undefined,
      country: country || undefined,
    };

    try {
      updateServiceSchema.parse(serviceData);
      updateServiceMutation.mutate(serviceData);
    } catch (err: any) {
      toast({
        title: "Validation Error",
        description: err.errors?.[0]?.message || "Please check your input",
        variant: "destructive",
      });
    }
  };

  if (isLoading) {
    return (
      <div className="container px-4 py-8 md:px-6">
        <Skeleton className="h-96 w-full max-w-2xl mx-auto" />
      </div>
    );
  }

  if (!service) {
    return (
      <div className="container px-4 py-8 md:px-6">
        <Card className="p-12 text-center max-w-2xl mx-auto">
          <h2 className="text-2xl font-semibold mb-2">Service Not Found</h2>
          <Button onClick={() => setLocation("/provider/dashboard")} className="mt-4" data-testid="button-back-to-dashboard">
            Back to Dashboard
          </Button>
        </Card>
      </div>
    );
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
              <h1 className="text-3xl font-semibold">Edit Service</h1>
              <p className="text-muted-foreground">Update your service details</p>
            </div>
          </div>

          <form onSubmit={handleSubmit} className="space-y-6">
            {/* Service Details */}
            <Card>
              <CardHeader>
                <CardTitle>Service Details</CardTitle>
                <CardDescription>Update your service information</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="name">Service Name *</Label>
                  <Input
                    id="name"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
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
                    data-testid="input-category"
                  />
                </div>
              </CardContent>
            </Card>

            {/* Pricing */}
            <Card>
              <CardHeader>
                <CardTitle>Pricing</CardTitle>
                <CardDescription>Update your hourly rate</CardDescription>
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
                      className="pl-7"
                      required
                      data-testid="input-hourly-rate"
                    />
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Location */}
            <Card>
              <CardHeader>
                <CardTitle>Service Location</CardTitle>
                <CardDescription>Update where you provide this service</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="city">City</Label>
                  <Input
                    id="city"
                    value={city}
                    onChange={(e) => setCity(e.target.value)}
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
                      data-testid="input-region"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="country">Country</Label>
                    <Input
                      id="country"
                      value={country}
                      onChange={(e) => setCountry(e.target.value)}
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
                disabled={updateServiceMutation.isPending}
                className="flex-1"
                data-testid="button-save"
              >
                {updateServiceMutation.isPending ? "Saving..." : "Save Changes"}
              </Button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}
