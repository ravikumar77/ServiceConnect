import { useState } from "react";
import { useMutation } from "@tanstack/react-query";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { CreditCard, CheckCircle, AlertCircle } from "lucide-react";
import type { BookingWithDetails } from "@shared/schema";

interface PaymentCheckoutProps {
  booking: BookingWithDetails;
  onPaymentSuccess: () => void;
}

export function PaymentCheckout({ booking, onPaymentSuccess }: PaymentCheckoutProps) {
  const [paymentProcessing, setPaymentProcessing] = useState(false);
  const [paymentStatus, setPaymentStatus] = useState<'idle' | 'processing' | 'success' | 'error'>('idle');

  const createOrderMutation = useMutation({
    mutationFn: async () => {
      const response = await apiRequest("POST", "/api/payments/create-order", {
        bookingId: booking.id,
        amount: parseFloat(booking.totalCost),
      });
      return response as unknown as { orderId: string; amount: number; currency: string; paymentId: string };
    },
  });

  const handlePayment = async () => {
    try {
      setPaymentProcessing(true);
      setPaymentStatus('processing');

      // Create order on backend
      const orderData = await createOrderMutation.mutateAsync();

      // Load Razorpay script
      const script = document.createElement('script');
      script.src = 'https://checkout.razorpay.com/v1/checkout.js';
      script.async = true;
      script.onload = () => {
        const options = {
          key: import.meta.env.VITE_RAZORPAY_KEY_ID,
          amount: orderData.amount,
          currency: orderData.currency,
          name: 'ServiceHub',
          description: `Booking for ${booking.service.name}`,
          order_id: orderData.orderId,
          handler: async (response: any) => {
            try {
              // Verify payment on backend
              await apiRequest("POST", "/api/payments/verify", {
                razorpay_order_id: response.razorpay_order_id,
                razorpay_payment_id: response.razorpay_payment_id,
                razorpay_signature: response.razorpay_signature,
              });

              setPaymentStatus('success');
              // Invalidate bookings cache
              queryClient.invalidateQueries({ queryKey: ["/api/bookings"] });
              
              setTimeout(() => {
                onPaymentSuccess();
              }, 1500);
            } catch (error) {
              console.error('Payment verification failed:', error);
              setPaymentStatus('error');
            }
          },
          prefill: {
            email: booking.customer.email,
            contact: booking.customer.mobileNumber || '',
          },
          theme: {
            color: '#F97316', // Orange primary color
          },
        };

        const razorpay = new (window as any).Razorpay(options);
        razorpay.open();
      };
      document.body.appendChild(script);
    } catch (error) {
      console.error('Payment error:', error);
      setPaymentStatus('error');
    } finally {
      setPaymentProcessing(false);
    }
  };

  if (paymentStatus === 'success') {
    return (
      <Card className="border-green-200 bg-green-50">
        <CardContent className="pt-6">
          <div className="flex flex-col items-center gap-4 text-center">
            <CheckCircle className="h-12 w-12 text-green-600" />
            <h3 className="font-semibold text-green-900">Payment Successful!</h3>
            <p className="text-sm text-green-700">
              Your booking is confirmed. The service provider will be notified shortly.
            </p>
          </div>
        </CardContent>
      </Card>
    );
  }

  if (paymentStatus === 'error') {
    return (
      <Card className="border-red-200 bg-red-50">
        <CardContent className="pt-6">
          <div className="flex flex-col items-center gap-4 text-center">
            <AlertCircle className="h-12 w-12 text-red-600" />
            <h3 className="font-semibold text-red-900">Payment Failed</h3>
            <p className="text-sm text-red-700">
              There was an issue processing your payment. Please try again.
            </p>
            <Button
              onClick={handlePayment}
              disabled={paymentProcessing}
              className="mt-2"
              data-testid="button-retry-payment"
            >
              Retry Payment
            </Button>
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <CreditCard className="h-5 w-5" />
          Complete Payment
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        {!booking.service ? (
          <div className="p-4 rounded-lg bg-muted text-center text-sm text-muted-foreground">
            Loading booking details...
          </div>
        ) : (
          <div className="space-y-2 rounded-lg bg-muted p-4">
            <div className="flex justify-between">
              <span className="text-sm font-medium">Service</span>
              <span className="text-sm">{booking.service.name || 'Service'}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-sm font-medium">Duration</span>
              <span className="text-sm">{booking.hours || 0} hour(s)</span>
            </div>
            <div className="flex justify-between">
              <span className="text-sm font-medium">Rate per Hour</span>
              <span className="text-sm">₹{booking.service?.hourlyRate ? parseFloat(booking.service.hourlyRate).toFixed(0) : '0'}</span>
            </div>
            <div className="border-t pt-2 flex justify-between">
              <span className="font-semibold">Total Amount (INR)</span>
              <span className="text-lg font-bold text-primary">₹{parseFloat(booking.totalCost).toFixed(2)}</span>
            </div>
          </div>
        )}

        <Button
          onClick={handlePayment}
          disabled={paymentProcessing}
          className="w-full"
          size="lg"
          data-testid="button-pay-now"
        >
          {paymentProcessing ? 'Processing...' : 'Pay Now with Razorpay'}
        </Button>
        <p className="text-xs text-muted-foreground text-center">
          Secure payment powered by Razorpay. Your payment is encrypted and safe.
        </p>
      </CardContent>
    </Card>
  );
}
