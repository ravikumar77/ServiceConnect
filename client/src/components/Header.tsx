import { Link } from "wouter";
import { useAuth } from "@/hooks/useAuth";
import { Button } from "@/components/ui/button";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { User, Briefcase, LogOut, Calendar } from "lucide-react";
import type { User as UserType } from "@shared/schema";

export function Header() {
  const { user, isAuthenticated } = useAuth();
  const typedUser = user as UserType | undefined;

  const getInitials = (firstName?: string | null, lastName?: string | null) => {
    if (!firstName && !lastName) return "U";
    return `${firstName?.[0] || ""}${lastName?.[0] || ""}`.toUpperCase();
  };

  return (
    <header className="sticky top-0 z-50 w-full border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
      <div className="container flex h-16 items-center justify-between px-4 md:px-6">
        <Link href="/">
          <Button variant="ghost" size="lg" className="flex items-center space-x-2 px-0" data-testid="link-home">
            <Briefcase className="h-6 w-6 text-primary" />
            <span className="text-xl font-semibold">ServiceHub</span>
          </Button>
        </Link>

        <nav className="flex items-center gap-2">
          {isAuthenticated && typedUser ? (
            <>
              {typedUser.role === 'provider' && (
                <Link href="/provider/dashboard">
                  <Button variant="ghost" data-testid="button-provider-dashboard">
                    My Dashboard
                  </Button>
                </Link>
              )}
              {typedUser.role === 'customer' && (
                <>
                  <Link href="/discover">
                    <Button variant="ghost" data-testid="button-discover">
                      Find Services
                    </Button>
                  </Link>
                  <Link href="/bookings">
                    <Button variant="ghost" data-testid="button-my-bookings">
                      <Calendar className="h-4 w-4 mr-2" />
                      My Bookings
                    </Button>
                  </Link>
                </>
              )}

              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button variant="ghost" size="icon" className="rounded-full" data-testid="button-user-menu">
                    <Avatar className="h-8 w-8">
                      <AvatarImage src={typedUser.profileImageUrl || undefined} alt={typedUser.firstName || "User"} />
                      <AvatarFallback>{getInitials(typedUser.firstName, typedUser.lastName)}</AvatarFallback>
                    </Avatar>
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end" className="w-56">
                  <DropdownMenuLabel>
                    <div className="flex flex-col space-y-1">
                      <p className="text-sm font-medium leading-none">
                        {typedUser.firstName} {typedUser.lastName}
                      </p>
                      <p className="text-xs leading-none text-muted-foreground">
                        {typedUser.email}
                      </p>
                    </div>
                  </DropdownMenuLabel>
                  <DropdownMenuSeparator />
                  <DropdownMenuItem>
                    <Link href="/profile">
                      <span className="flex w-full items-center" data-testid="link-profile">
                        <User className="mr-2 h-4 w-4" />
                        Profile Settings
                      </span>
                    </Link>
                  </DropdownMenuItem>
                  <DropdownMenuItem>
                    <a href="/api/logout" className="flex w-full items-center" data-testid="link-logout">
                      <LogOut className="mr-2 h-4 w-4" />
                      <span>Log Out</span>
                    </a>
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            </>
          ) : (
            <Button asChild data-testid="button-login">
              <a href="/api/login">Log In</a>
            </Button>
          )}
        </nav>
      </div>
    </header>
  );
}
