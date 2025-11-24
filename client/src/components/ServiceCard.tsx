import { Link } from "wouter";
import { Card, CardContent, CardFooter, CardHeader } from "@/components/ui/card";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { MapPin, Clock } from "lucide-react";
import type { ServiceWithProvider } from "@shared/schema";
import { formatDistance } from "@/lib/locationUtils";

interface ServiceCardProps {
  service: ServiceWithProvider;
  userLocation?: { latitude: number; longitude: number } | null;
  distance?: number;
}

export function ServiceCard({ service, distance }: ServiceCardProps) {
  const getInitials = (firstName?: string | null, lastName?: string | null) => {
    if (!firstName && !lastName) return "P";
    return `${firstName?.[0] || ""}${lastName?.[0] || ""}`.toUpperCase();
  };

  return (
    <Link href={`/services/${service.id}`}>
      <a data-testid={`card-service-${service.id}`}>
        <Card className="group overflow-hidden hover-elevate active-elevate-2 transition-all h-full flex flex-col">
          <div className="relative aspect-video w-full overflow-hidden bg-muted">
            <div className="absolute inset-0 bg-gradient-to-br from-primary/20 to-primary/5 flex items-center justify-center">
              <span className="text-4xl font-semibold text-muted-foreground/50">
                {service.name[0].toUpperCase()}
              </span>
            </div>
            <Avatar className="absolute bottom-3 left-3 h-12 w-12 border-2 border-background">
              <AvatarImage src={service.provider.profileImageUrl || undefined} alt={service.provider.firstName || "Provider"} />
              <AvatarFallback>{getInitials(service.provider.firstName, service.provider.lastName)}</AvatarFallback>
            </Avatar>
          </div>

          <CardHeader className="space-y-2 pb-3">
            <div className="flex items-start justify-between gap-2">
              <h3 className="font-semibold text-lg leading-tight line-clamp-2">
                {service.name}
              </h3>
            </div>
            {service.category && (
              <Badge variant="secondary" className="w-fit text-xs">
                {service.category}
              </Badge>
            )}
          </CardHeader>

          <CardContent className="flex-1 pb-3">
            <p className="text-sm text-muted-foreground line-clamp-2 mb-3">
              {service.description}
            </p>
            <div className="flex flex-col gap-2 text-sm">
              {service.city && (
                <div className="flex items-center gap-1.5 text-muted-foreground">
                  <MapPin className="h-4 w-4 flex-shrink-0" />
                  <span className="truncate">
                    {service.city}{service.region && `, ${service.region}`}
                  </span>
                  {distance !== undefined && (
                    <span className="text-xs">• {formatDistance(distance)}</span>
                  )}
                </div>
              )}
            </div>
          </CardContent>

          <CardFooter className="flex items-center justify-between border-t pt-4">
            <div className="flex items-baseline gap-1">
              <span className="text-2xl font-semibold text-primary">
                ${parseFloat(service.hourlyRate).toFixed(0)}
              </span>
              <span className="text-sm text-muted-foreground">/hour</span>
            </div>
            <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
              <Clock className="h-3.5 w-3.5" />
              <span>Hourly</span>
            </div>
          </CardFooter>
        </Card>
      </a>
    </Link>
  );
}
