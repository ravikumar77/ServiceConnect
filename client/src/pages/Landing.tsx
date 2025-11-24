import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Search, Shield, Clock, TrendingUp, Briefcase, Home as HomeIcon, Wrench, Users, CheckCircle, MapPin, Star } from "lucide-react";
import { Input } from "@/components/ui/input";
import { useState } from "react";
import { useLocation } from "wouter";

export default function Landing() {
  const [, setLocation] = useLocation();
  const [searchQuery, setSearchQuery] = useState("");

  const handleSearch = () => {
    if (searchQuery.trim()) {
      setLocation("/discover");
    }
  };

  const categories = [
    { icon: HomeIcon, name: "Home Services", emoji: "🏠" },
    { icon: Wrench, name: "Handyman", emoji: "🔧" },
    { icon: Briefcase, name: "Professional", emoji: "💼" },
    { icon: Users, name: "Personal", emoji: "👥" },
  ];

  const steps = [
    {
      icon: Search,
      title: "Search Services",
      description: "Browse local providers in your area by category and location"
    },
    {
      icon: Clock,
      title: "Book by the Hour",
      description: "Choose your date, time, and duration for flexible scheduling"
    },
    {
      icon: Shield,
      title: "Get It Done",
      description: "Connect with verified professionals and track your bookings"
    },
  ];

  const features = [
    { icon: MapPin, title: "Local Providers", description: "Find services near you with instant distance calculation" },
    { icon: Clock, title: "Flexible Hours", description: "Book by the hour at transparent, fixed rates" },
    { icon: Shield, title: "Verified Pro", description: "All providers are vetted and professional" },
    { icon: Star, title: "Ratings & Reviews", description: "See what other customers experienced" },
  ];

  return (
    <div className="flex flex-col min-h-screen">
      {/* Hero Section */}
      <section className="relative bg-gradient-to-br from-rose-50 via-white to-amber-50 overflow-hidden pt-20 pb-32 md:pt-32 md:pb-48">
        {/* Decorative elements */}
        <div className="absolute top-0 right-0 w-96 h-96 bg-rose-200/30 rounded-full blur-3xl -mr-20 -mt-20" />
        <div className="absolute bottom-0 left-0 w-96 h-96 bg-amber-200/30 rounded-full blur-3xl -ml-20 -mb-20" />

        <div className="container px-4 md:px-6 relative z-10">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
            {/* Left: Content */}
            <div className="space-y-8 max-w-xl">
              <div className="space-y-4">
                <h1 className="text-5xl md:text-6xl font-bold text-gray-900 leading-tight">
                  Find Local Services,{" "}
                  <span className="bg-gradient-to-r from-rose-600 to-amber-600 bg-clip-text text-transparent">
                    Instantly
                  </span>
                </h1>
                <p className="text-xl text-gray-600 leading-relaxed">
                  Connect with skilled service providers in your area. From home repairs to consultations, book trusted professionals on your schedule.
                </p>
              </div>

              {/* Search Bar */}
              <div className="space-y-4">
                <div className="flex gap-3 bg-white p-2 rounded-xl shadow-lg">
                  <div className="flex-1 relative">
                    <Search className="absolute left-4 top-1/2 transform -translate-y-1/2 h-5 w-5 text-gray-400" />
                    <Input
                      placeholder="What service do you need?"
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      onKeyPress={(e) => e.key === "Enter" && handleSearch()}
                      className="pl-12 h-12 text-base border-0 focus:ring-0 bg-transparent"
                      data-testid="input-search-landing"
                    />
                  </div>
                  <Button
                    onClick={handleSearch}
                    className="h-12 px-8 bg-rose-600 hover:bg-rose-700 text-white font-semibold rounded-lg flex-shrink-0"
                    data-testid="button-search-landing"
                  >
                    Search
                  </Button>
                </div>
              </div>

              {/* CTAs */}
              <div className="flex flex-col sm:flex-row gap-4">
                <Button
                  asChild
                  className="h-12 px-8 bg-rose-600 hover:bg-rose-700 text-white font-semibold rounded-lg text-base"
                  data-testid="button-get-started"
                >
                  <a href="/api/login">Browse Services</a>
                </Button>
                <Button
                  asChild
                  variant="outline"
                  className="h-12 px-8 border-2 border-gray-300 hover:border-rose-600 hover:text-rose-600 font-semibold rounded-lg text-base"
                  data-testid="button-become-provider"
                >
                  <a href="/api/login">Become a Provider</a>
                </Button>
              </div>

              {/* Trust Stats */}
              <div className="grid grid-cols-2 gap-6 pt-8 border-t border-gray-200">
                <div>
                  <div className="text-3xl font-bold text-gray-900">5K+</div>
                  <p className="text-sm text-gray-600">Services Listed</p>
                </div>
                <div>
                  <div className="text-3xl font-bold text-gray-900">10K+</div>
                  <p className="text-sm text-gray-600">Happy Customers</p>
                </div>
              </div>
            </div>

            {/* Right: Visual */}
            <div className="hidden lg:block">
              <div className="relative h-96 bg-gradient-to-br from-rose-200 to-amber-200 rounded-2xl overflow-hidden shadow-2xl">
                <div className="absolute inset-0 flex items-center justify-center">
                  <div className="text-center">
                    <div className="text-7xl mb-4">👥</div>
                    <p className="text-lg text-gray-700 font-semibold">Trusted Professionals</p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* How It Works */}
      <section className="py-20 md:py-32 bg-white">
        <div className="container px-4 md:px-6 max-w-6xl mx-auto">
          <div className="text-center space-y-4 mb-16">
            <h2 className="text-4xl md:text-5xl font-bold text-gray-900">How It Works</h2>
            <p className="text-xl text-gray-600 max-w-2xl mx-auto">Simple steps to find and book the perfect service</p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {steps.map((step, idx) => {
              const Icon = step.icon;
              return (
                <div key={idx} className="flex flex-col items-center text-center space-y-4">
                  <div className="w-16 h-16 bg-rose-100 rounded-full flex items-center justify-center">
                    <Icon className="h-8 w-8 text-rose-600" />
                  </div>
                  <div className="space-y-2">
                    <h3 className="text-xl font-bold text-gray-900">{step.title}</h3>
                    <p className="text-gray-600">{step.description}</p>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Why Choose Us */}
      <section className="py-20 md:py-32 bg-gray-50">
        <div className="container px-4 md:px-6 max-w-6xl mx-auto">
          <div className="text-center space-y-4 mb-16">
            <h2 className="text-4xl md:text-5xl font-bold text-gray-900">Why ServiceHub?</h2>
            <p className="text-xl text-gray-600 max-w-2xl mx-auto">Everything you need for reliable service</p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
            {features.map((feature, idx) => {
              const Icon = feature.icon;
              return (
                <Card key={idx} className="border-2 border-gray-100 hover:shadow-lg transition-all">
                  <CardContent className="pt-8">
                    <div className="flex flex-col items-center text-center space-y-4">
                      <div className="w-12 h-12 bg-rose-100 rounded-lg flex items-center justify-center">
                        <Icon className="h-6 w-6 text-rose-600" />
                      </div>
                      <div className="space-y-2">
                        <h3 className="font-bold text-gray-900">{feature.title}</h3>
                        <p className="text-sm text-gray-600">{feature.description}</p>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              );
            })}
          </div>
        </div>
      </section>

      {/* Popular Categories */}
      <section className="py-20 md:py-32 bg-white">
        <div className="container px-4 md:px-6 max-w-6xl mx-auto">
          <div className="text-center space-y-4 mb-16">
            <h2 className="text-4xl md:text-5xl font-bold text-gray-900">Popular Categories</h2>
            <p className="text-xl text-gray-600 max-w-2xl mx-auto">Browse our most requested services</p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {categories.map((category) => (
              <Card key={category.name} className="border-2 border-gray-100 hover:border-rose-600 hover:shadow-lg transition-all cursor-pointer" data-testid={`card-category-${category.name.toLowerCase().replace(/\s+/g, '-')}`}>
                <CardContent className="pt-8 text-center space-y-4">
                  <div className="text-5xl">{category.emoji}</div>
                  <h3 className="font-bold text-gray-900">{category.name}</h3>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* Final CTA */}
      <section className="py-20 md:py-32 bg-gradient-to-r from-rose-600 to-rose-700">
        <div className="container px-4 md:px-6 max-w-4xl mx-auto text-center space-y-8">
          <div className="space-y-4">
            <h2 className="text-4xl md:text-5xl font-bold text-white">Ready to Get Started?</h2>
            <p className="text-xl text-rose-100 max-w-2xl mx-auto">Join thousands of satisfied customers and skilled providers</p>
          </div>

          <div className="flex flex-col sm:flex-row gap-4 justify-center pt-8">
            <Button
              asChild
              className="h-12 px-8 bg-white hover:bg-gray-100 text-rose-600 font-semibold rounded-lg text-base"
              data-testid="button-find-services-cta"
            >
              <a href="/api/login">Find Services Now</a>
            </Button>
            <Button
              asChild
              variant="outline"
              className="h-12 px-8 border-2 border-white text-white hover:bg-rose-600/90 font-semibold rounded-lg text-base"
              data-testid="button-offer-services-cta"
            >
              <a href="/api/login">Offer Your Services</a>
            </Button>
          </div>
        </div>
      </section>
    </div>
  );
}
