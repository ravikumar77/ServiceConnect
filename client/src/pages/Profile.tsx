import { useState, useEffect } from "react";
import { useMutation } from "@tanstack/react-query";
import { useAuth } from "@/hooks/useAuth";
import { useToast } from "@/hooks/use-toast";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Skeleton } from "@/components/ui/skeleton";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { User as UserIcon, MapPin, Phone, Mail } from "lucide-react";
import type { User, UpdateUserProfile, UpdateUserRole } from "@shared/schema";
import { updateUserProfileSchema, updateUserRoleSchema } from "@shared/schema";
import { isUnauthorizedError } from "@/lib/authUtils";

export default function Profile() {
  const { user, isLoading: authLoading } = useAuth();
  const { toast } = useToast();
  const typedUser = user as User | undefined;

  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");
  const [email, setEmail] = useState("");
  const [mobileNumber, setMobileNumber] = useState("");
  const [city, setCity] = useState("");
  const [region, setRegion] = useState("");
  const [country, setCountry] = useState("");
  const [role, setRole] = useState<'provider' | 'customer'>('customer');

  useEffect(() => {
    if (typedUser) {
      setFirstName(typedUser.firstName || "");
      setLastName(typedUser.lastName || "");
      setEmail(typedUser.email || "");
      setMobileNumber(typedUser.mobileNumber || "");
      setCity(typedUser.city || "");
      setRegion(typedUser.region || "");
      setCountry(typedUser.country || "");
      setRole(typedUser.role);
    }
  }, [typedUser]);

  const updateProfileMutation = useMutation({
    mutationFn: async (profileData: UpdateUserProfile) => {
      await apiRequest("PATCH", "/api/user/profile", profileData);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/auth/user"] });
      toast({
        title: "Profile Updated",
        description: "Your profile has been updated successfully",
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
        description: error.message || "Failed to update profile",
        variant: "destructive",
      });
    },
  });

  const updateRoleMutation = useMutation({
    mutationFn: async (roleData: UpdateUserRole) => {
      await apiRequest("PATCH", "/api/user/role", roleData);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/auth/user"] });
      toast({
        title: "Role Updated",
        description: "Your role has been updated. Redirecting...",
      });
      setTimeout(() => {
        window.location.href = "/";
      }, 1000);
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
        description: error.message || "Failed to update role",
        variant: "destructive",
      });
    },
  });

  const handleUpdateProfile = () => {
    const profileData: UpdateUserProfile = {
      firstName: firstName || undefined,
      lastName: lastName || undefined,
      email: email || undefined,
      mobileNumber: mobileNumber || undefined,
      city: city || undefined,
      region: region || undefined,
      country: country || undefined,
    };

    try {
      updateUserProfileSchema.parse(profileData);
      updateProfileMutation.mutate(profileData);
    } catch (err: any) {
      toast({
        title: "Validation Error",
        description: err.message || "Invalid profile data",
        variant: "destructive",
      });
    }
  };

  const handleUpdateRole = () => {
    const roleData: UpdateUserRole = { role };
    
    try {
      updateUserRoleSchema.parse(roleData);
      updateRoleMutation.mutate(roleData);
    } catch (err: any) {
      toast({
        title: "Validation Error",
        description: err.message || "Invalid role data",
        variant: "destructive",
      });
    }
  };

  const getInitials = () => {
    if (!firstName && !lastName) return "U";
    return `${firstName?.[0] || ""}${lastName?.[0] || ""}`.toUpperCase();
  };

  if (authLoading) {
    return (
      <div className="container px-4 py-8 md:px-6">
        <Skeleton className="h-96 w-full max-w-2xl mx-auto" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      <div className="container px-4 py-8 md:px-6">
        <div className="max-w-2xl mx-auto space-y-6">
          {/* Header */}
          <div className="text-center mb-8">
            <Avatar className="h-24 w-24 mx-auto mb-4">
              <AvatarImage src={typedUser?.profileImageUrl || undefined} alt={firstName || "User"} />
              <AvatarFallback className="text-2xl">{getInitials()}</AvatarFallback>
            </Avatar>
            <h1 className="text-3xl font-semibold mb-2">Profile Settings</h1>
            <p className="text-muted-foreground">Manage your account information</p>
          </div>

          {/* Personal Information */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <UserIcon className="h-5 w-5" />
                Personal Information
              </CardTitle>
              <CardDescription>Update your basic information</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="firstName">First Name</Label>
                  <Input
                    id="firstName"
                    value={firstName}
                    onChange={(e) => setFirstName(e.target.value)}
                    data-testid="input-first-name"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="lastName">Last Name</Label>
                  <Input
                    id="lastName"
                    value={lastName}
                    onChange={(e) => setLastName(e.target.value)}
                    data-testid="input-last-name"
                  />
                </div>
              </div>

              <div className="space-y-2">
                <Label htmlFor="email" className="flex items-center gap-2">
                  <Mail className="h-4 w-4" />
                  Email
                </Label>
                <Input
                  id="email"
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  data-testid="input-email"
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="mobileNumber" className="flex items-center gap-2">
                  <Phone className="h-4 w-4" />
                  Mobile Number
                </Label>
                <Input
                  id="mobileNumber"
                  type="tel"
                  value={mobileNumber}
                  onChange={(e) => setMobileNumber(e.target.value)}
                  placeholder="+1 234 567 8900"
                  data-testid="input-mobile"
                />
              </div>
            </CardContent>
          </Card>

          {/* Location */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <MapPin className="h-5 w-5" />
                Location
              </CardTitle>
              <CardDescription>Help customers find you based on your location</CardDescription>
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

          {/* User Role */}
          <Card>
            <CardHeader>
              <CardTitle>Account Type</CardTitle>
              <CardDescription>
                Choose whether you want to provide services or find services
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <Label>Your Role</Label>
                <Select value={role} onValueChange={(val) => setRole(val as 'provider' | 'customer')}>
                  <SelectTrigger data-testid="select-role">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="customer">Customer - Find and book services</SelectItem>
                    <SelectItem value="provider">Provider - Offer your services</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              {role !== typedUser?.role && (
                <Button
                  onClick={handleUpdateRole}
                  disabled={updateRoleMutation.isPending}
                  variant="outline"
                  className="w-full"
                  data-testid="button-update-role"
                >
                  {updateRoleMutation.isPending ? "Updating..." : "Switch to " + (role === 'provider' ? 'Provider' : 'Customer')}
                </Button>
              )}
            </CardContent>
          </Card>

          {/* Save Button */}
          <Button
            onClick={handleUpdateProfile}
            disabled={updateProfileMutation.isPending}
            size="lg"
            className="w-full"
            data-testid="button-save-profile"
          >
            {updateProfileMutation.isPending ? "Saving..." : "Save Changes"}
          </Button>
        </div>
      </div>
    </div>
  );
}
