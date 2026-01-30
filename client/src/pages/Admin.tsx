import { useEffect, useState } from "react";
import { useLocation } from "wouter";
import { Loader2, LogOut, Users, Building2, Mail, Phone, MapPin, Calendar, Euro, ChevronDown } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

import { useAuth, useLogout } from "@/hooks/use-auth";
import { useAdminRequests, useAdminBusinessRequests, useUpdateRequestStatus, useUpdateBusinessRequestStatus } from "@/hooks/use-admin";
import type { Request, BusinessRequest, Service } from "@shared/schema";

const STATUS_OPTIONS = ["Nieuw", "In behandeling", "Afgerond"];

function StatusBadge({ status }: { status: string }) {
  const variants: Record<string, "default" | "secondary" | "outline"> = {
    "Nieuw": "default",
    "In behandeling": "secondary",
    "Afgerond": "outline",
  };
  return <Badge variant={variants[status] || "default"}>{status}</Badge>;
}

function RequestCard({ request, onStatusChange }: { request: Request; onStatusChange: (status: string) => void }) {
  const addressData = request.addressData as { street?: string; number?: string; city?: string; postcode?: string };
  const contactData = request.contactData as { firstName?: string; lastName?: string; email?: string; phone?: string };
  const quoteData = request.quoteData as { subtotal?: number; vat?: number; total?: number };
  const services = request.selectedServices as Service[];

  return (
    <Card className="p-6 hover:shadow-lg transition-shadow">
      <div className="flex justify-between items-start mb-4">
        <div>
          <h3 className="font-bold text-lg">
            {contactData.firstName} {contactData.lastName}
          </h3>
          <div className="flex items-center gap-2 text-sm text-muted-foreground mt-1">
            <MapPin className="w-4 h-4" />
            {addressData.street} {addressData.number}, {addressData.postcode} {addressData.city}
          </div>
        </div>
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant="outline" size="sm" className="gap-1">
              <StatusBadge status={request.status} />
              <ChevronDown className="w-3 h-3" />
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent>
            {STATUS_OPTIONS.map((status) => (
              <DropdownMenuItem key={status} onClick={() => onStatusChange(status)}>
                {status}
              </DropdownMenuItem>
            ))}
          </DropdownMenuContent>
        </DropdownMenu>
      </div>

      <div className="grid grid-cols-2 gap-4 mb-4">
        <div className="flex items-center gap-2 text-sm">
          <Mail className="w-4 h-4 text-muted-foreground" />
          <a href={`mailto:${contactData.email}`} className="text-primary hover:underline">
            {contactData.email}
          </a>
        </div>
        <div className="flex items-center gap-2 text-sm">
          <Phone className="w-4 h-4 text-muted-foreground" />
          <a href={`tel:${contactData.phone}`} className="hover:underline">
            {contactData.phone}
          </a>
        </div>
      </div>

      <div className="border-t pt-4">
        <h4 className="text-sm font-semibold mb-2">Geselecteerde Diensten:</h4>
        <div className="flex flex-wrap gap-2 mb-3">
          {services.map((service) => (
            <Badge key={service.id} variant="secondary" className="text-xs">
              {service.name}
            </Badge>
          ))}
        </div>
        <div className="flex items-center gap-2 text-sm font-bold">
          <Euro className="w-4 h-4" />
          Totaal: {quoteData.total?.toFixed(2)} (incl. BTW)
        </div>
      </div>

      <div className="flex items-center gap-2 text-xs text-muted-foreground mt-4 pt-4 border-t">
        <Calendar className="w-3 h-3" />
        {new Date(request.createdAt!).toLocaleString("nl-NL")}
      </div>
    </Card>
  );
}

function BusinessRequestCard({ request, onStatusChange }: { request: BusinessRequest; onStatusChange: (status: string) => void }) {
  return (
    <Card className="p-6 hover:shadow-lg transition-shadow">
      <div className="flex justify-between items-start mb-4">
        <div>
          <h3 className="font-bold text-lg">
            {request.firstName} {request.lastName}
          </h3>
          <div className="flex items-center gap-2 text-sm text-primary mt-1">
            <Building2 className="w-4 h-4" />
            {request.companyName}
          </div>
        </div>
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant="outline" size="sm" className="gap-1">
              <StatusBadge status={request.status} />
              <ChevronDown className="w-3 h-3" />
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent>
            {STATUS_OPTIONS.map((status) => (
              <DropdownMenuItem key={status} onClick={() => onStatusChange(status)}>
                {status}
              </DropdownMenuItem>
            ))}
          </DropdownMenuContent>
        </DropdownMenu>
      </div>

      <div className="grid grid-cols-2 gap-4 mb-4">
        <div className="flex items-center gap-2 text-sm">
          <Mail className="w-4 h-4 text-muted-foreground" />
          <a href={`mailto:${request.email}`} className="text-primary hover:underline">
            {request.email}
          </a>
        </div>
        <div className="flex items-center gap-2 text-sm">
          <Phone className="w-4 h-4 text-muted-foreground" />
          <a href={`tel:${request.phone}`} className="hover:underline">
            {request.phone}
          </a>
        </div>
      </div>

      {request.description && (
        <div className="border-t pt-4">
          <h4 className="text-sm font-semibold mb-2">Omschrijving:</h4>
          <p className="text-sm text-muted-foreground">{request.description}</p>
        </div>
      )}

      <div className="flex items-center gap-2 text-xs text-muted-foreground mt-4 pt-4 border-t">
        <Calendar className="w-3 h-3" />
        {new Date(request.createdAt!).toLocaleString("nl-NL")}
      </div>
    </Card>
  );
}

export default function Admin() {
  const [, setLocation] = useLocation();
  const { data: user, isLoading: authLoading } = useAuth();
  const logoutMutation = useLogout();

  const { data: requests, isLoading: requestsLoading } = useAdminRequests();
  const { data: businessRequests, isLoading: businessLoading } = useAdminBusinessRequests();
  const updateRequestStatus = useUpdateRequestStatus();
  const updateBusinessRequestStatus = useUpdateBusinessRequestStatus();

  useEffect(() => {
    if (!authLoading && !user) {
      setLocation("/login");
    }
  }, [user, authLoading, setLocation]);

  const handleLogout = () => {
    logoutMutation.mutate(undefined, {
      onSuccess: () => {
        setLocation("/");
      },
    });
  };

  if (authLoading || !user) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50/50">
      <header className="bg-white border-b sticky top-0 z-50 shadow-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between">
          <div className="flex items-center gap-4">
            <img 
              src="https://labelmeesters.nl/wp-content/uploads/2026/01/logo-pdf-3.pdf-scaled.png" 
              alt="Labelmeesters Logo" 
              className="h-10 w-auto"
            />
            <Badge variant="secondary">Admin Dashboard</Badge>
          </div>
          <div className="flex items-center gap-4">
            <span className="text-sm text-muted-foreground">{user.email}</span>
            <Button variant="outline" size="sm" onClick={handleLogout}>
              <LogOut className="w-4 h-4 mr-2" />
              Uitloggen
            </Button>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 py-8">
        <Tabs defaultValue="consumer" className="w-full">
          <TabsList className="mb-6">
            <TabsTrigger value="consumer" className="gap-2">
              <Users className="w-4 h-4" />
              Particuliere Aanvragen
              {requests && <Badge variant="secondary" className="ml-1">{requests.length}</Badge>}
            </TabsTrigger>
            <TabsTrigger value="business" className="gap-2">
              <Building2 className="w-4 h-4" />
              Zakelijke Aanvragen
              {businessRequests && <Badge variant="secondary" className="ml-1">{businessRequests.length}</Badge>}
            </TabsTrigger>
          </TabsList>

          <TabsContent value="consumer">
            {requestsLoading ? (
              <div className="flex justify-center py-12">
                <Loader2 className="h-8 w-8 animate-spin text-primary" />
              </div>
            ) : requests?.length === 0 ? (
              <Card className="p-12 text-center">
                <Users className="w-12 h-12 text-muted-foreground mx-auto mb-4" />
                <h3 className="text-lg font-semibold">Geen aanvragen</h3>
                <p className="text-muted-foreground">Er zijn nog geen particuliere aanvragen binnengekomen.</p>
              </Card>
            ) : (
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                {requests?.map((request) => (
                  <RequestCard 
                    key={request.id} 
                    request={request}
                    onStatusChange={(status) => updateRequestStatus.mutate({ id: request.id, status })}
                  />
                ))}
              </div>
            )}
          </TabsContent>

          <TabsContent value="business">
            {businessLoading ? (
              <div className="flex justify-center py-12">
                <Loader2 className="h-8 w-8 animate-spin text-primary" />
              </div>
            ) : businessRequests?.length === 0 ? (
              <Card className="p-12 text-center">
                <Building2 className="w-12 h-12 text-muted-foreground mx-auto mb-4" />
                <h3 className="text-lg font-semibold">Geen zakelijke aanvragen</h3>
                <p className="text-muted-foreground">Er zijn nog geen zakelijke aanvragen binnengekomen.</p>
              </Card>
            ) : (
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                {businessRequests?.map((request) => (
                  <BusinessRequestCard 
                    key={request.id} 
                    request={request}
                    onStatusChange={(status) => updateBusinessRequestStatus.mutate({ id: request.id, status })}
                  />
                ))}
              </div>
            )}
          </TabsContent>
        </Tabs>
      </main>
    </div>
  );
}
