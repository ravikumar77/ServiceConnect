import { Badge } from "@/components/ui/badge";

interface StatusBadgeProps {
  status: 'pending' | 'confirmed' | 'completed' | 'cancelled';
}

export function StatusBadge({ status }: StatusBadgeProps) {
  const variants: Record<string, { label: string; className: string }> = {
    pending: { 
      label: 'Pending', 
      className: 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900/30 dark:text-yellow-400 border-yellow-200 dark:border-yellow-800' 
    },
    confirmed: { 
      label: 'Confirmed', 
      className: 'bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-400 border-blue-200 dark:border-blue-800' 
    },
    completed: { 
      label: 'Completed', 
      className: 'bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400 border-green-200 dark:border-green-800' 
    },
    cancelled: { 
      label: 'Cancelled', 
      className: 'bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-400 border-red-200 dark:border-red-800' 
    },
  };

  const variant = variants[status];

  return (
    <Badge className={variant.className} data-testid={`badge-status-${status}`}>
      {variant.label}
    </Badge>
  );
}
