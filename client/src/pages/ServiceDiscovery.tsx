import { useState, useEffect } from "react";
import { useQuery } from "@tanstack/react-query";
import { useAuth } from "@/hooks/useAuth";
import { useToast } from "@/hooks/use-toast";
import { useGeolocation } from "@/hooks/useGeolocation";
import { ServiceCard } from "@/components/ServiceCard";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { MapPin, Search, SlidersHorizontal, Navigation } from "lucide-react";
import type { ServiceWithProvider, User } from "@shared/schema";
import { calculateDistance } from "@/lib/locationUtils";
import { isUnauthorizedError } from "@/lib/authUtils";

export default function ServiceDiscovery() {
  const { user, isLoading: authLoading, isAuthenticated } = useAuth();
  const { toast } = useToast();
  const geoLocation = useGeolocation();
  const typedUser = user as User | undefined;

  const [searchQuery, setSearchQuery] = useState("");
  const [categoryFilter, setCategoryFilter] = useState<string>("all");
  const [radiusFilter, setRadiusFilter] = useState<number>(50);
  const [showFilters, setShowFilters] = useState(false);
  const [useCurrentLoc, setUseCurrentLoc] = useState(false);

  // Auto-enable location filtering when current location is detected
  useEffect(() => {
    if (!geoLocation.loading && !geoLocation.error && geoLocation.latitude && geoLocation.longitude) {
      setUseCurrentLoc(true);
    }
  }, [geoLocation.loading, geoLocation.error, geoLocation.latitude, geoLocation.longitude]);

  const { data: services, isLoading, error } = useQuery<ServiceWithProvider[]>({
    queryKey: ["/api/services"],
    enabled: isAuthenticated,
  });

  // Handle unauthorized errors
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

  // Determine which location to use for filtering
  const searchLat = useCurrentLoc && geoLocation.latitude ? geoLocation.latitude : (typedUser?.latitude ? parseFloat(String(typedUser.latitude)) : undefined);
  const searchLon = useCurrentLoc && geoLocation.longitude ? geoLocation.longitude : (typedUser?.longitude ? parseFloat(String(typedUser.longitude)) : undefined);

  // Filter services based on search, category, and location
  const filteredServices = services?.filter((service) => {
    // Search filter
    if (searchQuery && !service.name.toLowerCase().includes(searchQuery.toLowerCase()) && 
        !service.description.toLowerCase().includes(searchQuery.toLowerCase())) {
      return false;
    }

    // Category filter
    if (categoryFilter !== "all" && service.category !== categoryFilter) {
      return false;
    }

    // Location filter (if we have location coordinates)
    if (searchLat && searchLon && service.latitude && service.longitude) {
      const distance = calculateDistance(
        searchLat,
        searchLon,
        parseFloat(service.latitude),
        parseFloat(service.longitude)
      );
      if (distance > radiusFilter) {
        return false;
      }
    }

    return true;
  }) || [];

  // Calculate distances for filtered services and sort by proximity
  const servicesWithDistance = filteredServices.map((service) => {
    let distance: number | undefined;
    if (searchLat && searchLon && service.latitude && service.longitude) {
      distance = calculateDistance(
        searchLat,
        searchLon,
        parseFloat(service.latitude),
        parseFloat(service.longitude)
      );
    }
    return { service, distance };
  }).sort((a, b) => {
    // Sort by distance if both have distance
    if (a.distance !== undefined && b.distance !== undefined) {
      return a.distance - b.distance;
    }
    // Services with distance come before those without
    if (a.distance !== undefined) return -1;
    if (b.distance !== undefined) return 1;
    return 0;
  });

  // Get unique categories
  const categories = Array.from(new Set(services?.map(s => s.category).filter(Boolean) || []));

  if (authLoading || isLoading) {
    return (
      <div className="container px-4 py-8 md:px-6">
        <div className="space-y-6">
          <Skeleton className="h-12 w-64" />
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {[1, 2, 3, 4, 5, 6].map((i) => (
              <Skeleton key={i} className="h-96" />
            ))}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      <div className="container px-4 py-8 md:px-6">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-3xl md:text-4xl font-semibold mb-2">Discover Services</h1>
          <p className="text-muted-foreground">Find trusted local service providers in your area</p>
        </div>

        {/* Location Status */}
        {useCurrentLoc && !geoLocation.loading && (
          <Card className="mb-8 border-blue-200 bg-blue-50 dark:border-blue-900 dark:bg-blue-950">
            <CardContent className="pt-6">
              <div className="flex items-center justify-between gap-3">
                <div className="flex items-center gap-3">
                  <Navigation className="h-5 w-5 text-blue-600 flex-shrink-0" />
                  <div>
                    <p className="font-medium text-blue-900 dark:text-blue-100">Using Your Current Location</p>
                    <p className="text-sm text-blue-800 dark:text-blue-200">Services are sorted by proximity to you</p>
                  </div>
                </div>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => setUseCurrentLoc(false)}
                  data-testid="button-disable-current-location"
                >
                  Use Profile Location
                </Button>
              </div>
            </CardContent>
          </Card>
        )}

        {/* Geolocation Error */}
        {!geoLocation.loading && geoLocation.error && (
          <Card className="mb-8 border-amber-200 bg-amber-50 dark:border-amber-900 dark:bg-amber-950">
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

        {/* Search and Filters */}
        <Card className="mb-8">
          <CardHeader>
            <div className="flex items-center justify-between">
              <CardTitle className="text-lg">Search & Filter</CardTitle>
              <Button
                variant="ghost"
                size="sm"
                onClick={() => setShowFilters(!showFilters)}
                data-testid="button-toggle-filters"
              >
                <SlidersHorizontal className="h-4 w-4 mr-2" />
                {showFilters ? "Hide" : "Show"} Filters
              </Button>
            </div>
          </CardHeader>
          <CardContent className="space-y-4">
            {/* Search */}
            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input
                placeholder="Search services..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-10"
                data-testid="input-search"
              />
            </div>

            {/* Filters */}
            {showFilters && (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-4 border-t">
                <div className="space-y-2">
                  <Label>Category</Label>
                  <Select value={categoryFilter} onValueChange={setCategoryFilter}>
                    <SelectTrigger data-testid="select-category">
                      <SelectValue placeholder="All categories" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all">All Categories</SelectItem>
                      {categories.map((category) => (
                        <SelectItem key={category} value={category!}>
                          {category}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-2">
                  <Label>Distance Radius</Label>
                  <Select 
                    value={radiusFilter.toString()} 
                    onValueChange={(val) => setRadiusFilter(parseInt(val))}
                  >
                    <SelectTrigger data-testid="select-radius">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="10">Within 10 km</SelectItem>
                      <SelectItem value="25">Within 25 km</SelectItem>
                      <SelectItem value="50">Within 50 km</SelectItem>
                      <SelectItem value="100">Within 100 km</SelectItem>
                      <SelectItem value="1000">Any distance</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>
            )}
          </CardContent>
        </Card>

        {/* Results */}
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <p className="text-sm text-muted-foreground">
              {filteredServices.length} {filteredServices.length === 1 ? 'service' : 'services'} found
            </p>
          </div>

          {filteredServices.length === 0 ? (
            <Card className="p-12">
              <div className="text-center space-y-3">
                <MapPin className="h-12 w-12 mx-auto text-muted-foreground" />
                <h3 className="text-lg font-semibold">No services found</h3>
                <p className="text-muted-foreground">
                  Try adjusting your search criteria or filters
                </p>
              </div>
            </Card>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {servicesWithDistance.map(({ service, distance }) => (
                <ServiceCard 
                  key={service.id} 
                  service={service} 
                  distance={distance}
                />
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
