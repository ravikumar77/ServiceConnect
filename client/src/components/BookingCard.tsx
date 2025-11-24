import { Card, CardContent, CardHeader, CardFooter } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { StatusBadge } from "@/components/StatusBadge";
import { Calendar, Clock, DollarSign, MessageCircle, Eye, Calendar as CalendarIcon } from "lucide-react";
import type { BookingWithDetails } from "@shared/schema";
import { format } from "date-fns";

interface BookingCardProps {
  booking: BookingWithDetails;
  onUpdateStatus?: (bookingId: string, status: 'confirmed' | 'cancelled' | 'completed') => void;
  onViewDetails?: (bookingId: string) => void;
  onReschedule?: (bookingId: string) => void;
  onChat?: (bookingId: string) => void;
  isProvider?: boolean;
}

export function BookingCard({ 
  booking, 
  onUpdateStatus, 
  onViewDetails,
  onReschedule,
  onChat,
  isProvider 
}: BookingCardProps) {
  const getInitials = (firstName?: string | null, lastName?: string | null) => {
    if (!firstName && !lastName) return "U";
    return `${firstName?.[0] || ""}${lastName?.[0] || ""}`.toUpperCase();
  };

  const displayUser = isProvider ? booking.customer : booking.service.provider;
  const userLabel = isProvider ? "Customer" : "Provider";

  return (
    <Card data-testid={`card-booking-${booking.id}`} className="overflow-hidden hover:shadow-lg transition-shadow h-full flex flex-col">
      {/* Header */}
      <CardHeader className="flex flex-row items-start justify-between gap-4 space-y-0 pb-3">
        <div className="flex items-center gap-3 min-w-0 flex-1">
          <Avatar className="h-12 w-12 flex-shrink-0">
            <AvatarImage src={displayUser.profileImageUrl || undefined} alt={displayUser.firstName || userLabel} />
            <AvatarFallback>{getInitials(displayUser.firstName, displayUser.lastName)}</AvatarFallback>
          </Avatar>
          <div className="min-w-0 flex-1">
            <p className="font-bold text-base truncate text-gray-900">{booking.service.name}</p>
            <p className="text-sm text-gray-600 truncate">
              {userLabel}: {displayUser.firstName} {displayUser.lastName}
            </p>
          </div>
        </div>
        <StatusBadge status={booking.status} />
      </CardHeader>

      {/* Content */}
      <CardContent className="flex-1 space-y-4 pb-4">
        {/* Details Grid */}
        <div className="space-y-3">
          <div className="flex items-center gap-3 text-sm">
            <Calendar className="h-5 w-5 text-rose-600 flex-shrink-0" />
            <div>
              <p className="text-gray-900 font-medium">{format(new Date(booking.bookingDate), "MMM dd, yyyy")}</p>
              <p className="text-gray-600 text-xs">{booking.startTime}</p>
            </div>
          </div>

          <div className="flex items-center gap-3 text-sm">
            <Clock className="h-5 w-5 text-rose-600 flex-shrink-0" />
            <p className="text-gray-900 font-medium">{booking.hours} hour{booking.hours > 1 ? 's' : ''}</p>
          </div>

          <div className="flex items-center gap-3 text-sm">
            <DollarSign className="h-5 w-5 text-rose-600 flex-shrink-0" />
            <p className="text-gray-900 font-bold text-lg">₹{parseFloat(booking.totalCost).toFixed(2)}</p>
          </div>
        </div>

        {/* Notes */}
        {booking.notes && (
          <div className="p-3 bg-gray-50 rounded-lg border border-gray-200">
            <p className="text-sm text-gray-700 line-clamp-2">{booking.notes}</p>
          </div>
        )}

        {/* Payment Status */}
        {booking.paymentStatus && (
          <div className="text-xs">
            <span className="text-gray-600">Payment: </span>
            <span className={booking.paymentStatus === 'completed' ? 'text-green-600 font-semibold' : 'text-amber-600 font-semibold'}>
              {booking.paymentStatus === 'completed' ? '✓ Paid' : 'Pending'}
            </span>
          </div>
        )}
      </CardContent>

      {/* Footer with Buttons */}
      <CardFooter className="flex flex-col gap-2 border-t pt-4">
        {/* Primary Actions */}
        {onUpdateStatus && booking.status === 'pending' ? (
          <div className="w-full space-y-2">
            {isProvider && (
              <div className="flex gap-2">
                <Button
                  size="sm"
                  onClick={() => onUpdateStatus(booking.id, 'confirmed')}
                  className="flex-1 bg-rose-600 hover:bg-rose-700 text-white"
                  data-testid={`button-confirm-${booking.id}`}
                >
                  Confirm
                </Button>
                <Button
                  size="sm"
                  variant="outline"
                  onClick={() => onUpdateStatus(booking.id, 'cancelled')}
                  className="flex-1"
                  data-testid={`button-cancel-${booking.id}`}
                >
                  Decline
                </Button>
              </div>
            )}
            {!isProvider && (
              <Button
                size="sm"
                variant="destructive"
                onClick={() => onUpdateStatus(booking.id, 'cancelled')}
                className="w-full"
                data-testid={`button-cancel-${booking.id}`}
              >
                Cancel Booking
              </Button>
            )}
          </div>
        ) : null}

        {/* Secondary Actions */}
        <div className="w-full grid grid-cols-2 gap-2">
          <Button
            size="sm"
            variant="outline"
            onClick={() => onViewDetails?.(booking.id)}
            className="w-full"
            data-testid={`button-details-${booking.id}`}
          >
            <Eye className="h-4 w-4 mr-1" />
            Details
          </Button>
          
          {!isProvider && booking.status !== 'cancelled' && (
            <Button
              size="sm"
              variant="outline"
              onClick={() => onReschedule?.(booking.id)}
              className="w-full"
              data-testid={`button-reschedule-${booking.id}`}
            >
              <CalendarIcon className="h-4 w-4 mr-1" />
              Reschedule
            </Button>
          )}
          
          {isProvider && (
            <Button
              size="sm"
              variant="outline"
              onClick={() => onChat?.(booking.id)}
              className="w-full"
              data-testid={`button-chat-${booking.id}`}
            >
              <MessageCircle className="h-4 w-4 mr-1" />
              Chat
            </Button>
          )}
        </div>

        {!isProvider && (
          <Button
            size="sm"
            variant="outline"
            onClick={() => onChat?.(booking.id)}
            className="w-full"
            data-testid={`button-chat-customer-${booking.id}`}
          >
            <MessageCircle className="h-4 w-4 mr-1" />
            Chat with Provider
          </Button>
        )}
      </CardFooter>
    </Card>
  );
}
