import { useState, useEffect } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import Header from "@/components/header";
import BottomNavigation from "@/components/bottom-navigation";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { useAuth } from "@/hooks/useAuth";
import { useToast } from "@/hooks/use-toast";
import { apiRequest } from "@/lib/queryClient";
import { 
  Users, 
  Warehouse, 
  Clock, 
  CheckCircle, 
  X, 
  Plus, 
  Upload, 
  BarChart3, 
  Settings,
  AlertTriangle 
} from "lucide-react";

export default function AdminDashboard() {
  const { toast } = useToast();
  const { isAuthenticated, isLoading, user } = useAuth();
  const queryClient = useQueryClient();

  // Redirect if not authenticated or not admin
  useEffect(() => {
    if (!isLoading && (!isAuthenticated || user?.role !== 'admin')) {
      toast({
        title: "Unauthorized",
        description: "Admin access required. Redirecting...",
        variant: "destructive",
      });
      setTimeout(() => {
        window.location.href = "/api/login";
      }, 500);
      return;
    }
  }, [isAuthenticated, isLoading, user, toast]);

  const { data: stats, isLoading: statsLoading } = useQuery({
    queryKey: ["/api/stats/admin"],
    retry: false,
    enabled: !!user && user.role === 'admin',
  });

  const { data: pendingVerifications, isLoading: verificationsLoading } = useQuery({
    queryKey: ["/api/verifications/pending"],
    retry: false,
    enabled: !!user && user.role === 'admin',
  });

  const { data: inventory, isLoading: inventoryLoading } = useQuery({
    queryKey: ["/api/inventory"],
    retry: false,
    enabled: !!user && user.role === 'admin',
  });

  const verificationMutation = useMutation({
    mutationFn: async ({ id, status }: { id: string; status: string }) => {
      await apiRequest("PATCH", `/api/verifications/${id}`, { status });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/verifications/pending"] });
      queryClient.invalidateQueries({ queryKey: ["/api/stats/admin"] });
      toast({
        title: "Verification Updated",
        description: "Farmer verification status updated successfully.",
      });
    },
    onError: () => {
      toast({
        title: "Error",
        description: "Failed to update verification status.",
        variant: "destructive",
      });
    },
  });

  const sellToFciMutation = useMutation({
    mutationFn: async ({ id, salePrice }: { id: string; salePrice: string }) => {
      await apiRequest("PATCH", `/api/inventory/${id}/sell`, { salePrice });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/inventory"] });
      queryClient.invalidateQueries({ queryKey: ["/api/stats/admin"] });
      toast({
        title: "Sale Successful",
        description: "Inventory sold to FCI successfully.",
      });
    },
    onError: () => {
      toast({
        title: "Error",
        description: "Failed to sell inventory to FCI.",
        variant: "destructive",
      });
    },
  });

  if (isLoading || statsLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mx-auto"></div>
          <p className="mt-4 text-gray-600">Loading admin dashboard...</p>
        </div>
      </div>
    );
  }

  const handleApproveVerification = (id: string) => {
    verificationMutation.mutate({ id, status: "approved" });
  };

  const handleRejectVerification = (id: string) => {
    verificationMutation.mutate({ id, status: "rejected" });
  };

  const handleSellToFci = (id: string, cropType: string) => {
    // Mock MSP prices
    const mspPrices: { [key: string]: number } = {
      wheat: 1350,
      rice: 1500,
      barley: 1200,
      corn: 1100,
    };
    const salePrice = mspPrices[cropType] || 1200;
    sellToFciMutation.mutate({ id, salePrice: salePrice.toString() });
  };

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR',
      maximumFractionDigits: 0,
    }).format(amount);
  };

  // Group inventory by crop type
  const inventoryByType = inventory?.reduce((acc: any, item: any) => {
    if (item.status === 'stored') {
      const existing = acc.find((p: any) => p.cropType === item.cropType);
      if (existing) {
        existing.quantity += parseFloat(item.quantity);
        existing.value += parseFloat(item.purchasePrice) * parseFloat(item.quantity);
      } else {
        acc.push({
          cropType: item.cropType,
          quantity: parseFloat(item.quantity),
          value: parseFloat(item.purchasePrice) * parseFloat(item.quantity),
        });
      }
    }
    return acc;
  }, []);

  return (
    <div className="min-h-screen bg-gray-50">
      <Header />
      
      {/* Main Content */}
      <main className="p-4 pb-20">
        {/* Admin Stats */}
        <div className="grid grid-cols-2 gap-4 mb-6">
          <Card className="border-l-4 border-primary">
            <CardContent className="p-4">
              <div className="text-sm text-gray-600 mb-1">Active Farmers</div>
              <div className="text-2xl font-bold text-primary" data-testid="text-active-farmers">
                {stats?.activeFarmers || 0}
              </div>
            </CardContent>
          </Card>
          <Card className="border-l-4 border-secondary">
            <CardContent className="p-4">
              <div className="text-sm text-gray-600 mb-1">Godown Capacity</div>
              <div className="text-2xl font-bold text-secondary" data-testid="text-godown-capacity">
                {stats?.godownCapacity || 0}%
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Pending Verifications */}
        <Card className="mb-6">
          <CardContent className="p-6">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-lg font-bold text-gray-800 flex items-center">
                <Clock className="text-warning mr-2" />
                Pending Verifications
              </h2>
              <Badge variant="secondary" className="bg-warning text-white" data-testid="badge-pending-count">
                {pendingVerifications?.length || 0}
              </Badge>
            </div>
            {verificationsLoading ? (
              <div className="space-y-3">
                {[1, 2].map((i) => (
                  <div key={i} className="animate-pulse flex justify-between p-3 bg-yellow-50 rounded-lg border-l-4 border-warning">
                    <div className="flex space-x-3">
                      <div className="w-10 h-10 bg-gray-300 rounded-lg"></div>
                      <div>
                        <div className="h-4 bg-gray-300 rounded w-32 mb-2"></div>
                        <div className="h-3 bg-gray-300 rounded w-24"></div>
                      </div>
                    </div>
                    <div className="flex space-x-2">
                      <div className="h-8 bg-gray-300 rounded w-20"></div>
                      <div className="h-8 bg-gray-300 rounded w-20"></div>
                    </div>
                  </div>
                ))}
              </div>
            ) : !pendingVerifications || pendingVerifications.length === 0 ? (
              <div className="text-center py-4 text-gray-500">
                <CheckCircle className="w-12 h-12 mx-auto mb-3 text-gray-300" />
                <p>No pending verifications</p>
              </div>
            ) : (
              <div className="space-y-3">
                {pendingVerifications.map((verification: any, index: number) => (
                  <div key={verification.id} className="flex items-center justify-between p-3 bg-yellow-50 rounded-lg border-l-4 border-warning" data-testid={`verification-${index}`}>
                    <div className="flex items-center">
                      <div className="w-10 h-10 bg-warning rounded-lg flex items-center justify-center mr-3">
                        <Users className="text-white w-5 h-5" />
                      </div>
                      <div>
                        <div className="font-semibold">FCI ID: {verification.fciId}</div>
                        <div className="text-sm text-gray-600">State: {verification.state}</div>
                      </div>
                    </div>
                    <div className="flex space-x-2">
                      <Button
                        size="sm"
                        className="bg-success text-white hover:bg-green-700"
                        onClick={() => handleApproveVerification(verification.id)}
                        disabled={verificationMutation.isPending}
                        data-testid={`button-approve-${index}`}
                      >
                        <CheckCircle className="w-4 h-4 mr-1" />
                        Approve
                      </Button>
                      <Button
                        size="sm"
                        variant="destructive"
                        onClick={() => handleRejectVerification(verification.id)}
                        disabled={verificationMutation.isPending}
                        data-testid={`button-reject-${index}`}
                      >
                        <X className="w-4 h-4 mr-1" />
                        Reject
                      </Button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>

        {/* Inventory Management */}
        <Card className="mb-6">
          <CardContent className="p-6">
            <h2 className="text-lg font-bold text-gray-800 mb-4 flex items-center">
              <Warehouse className="text-primary mr-2" />
              Inventory Overview
            </h2>
            {inventoryLoading ? (
              <div className="grid grid-cols-1 gap-4">
                {[1, 2].map((i) => (
                  <div key={i} className="animate-pulse p-4 bg-gray-50 rounded-lg border-l-4 border-gray-300">
                    <div className="flex justify-between items-center">
                      <div>
                        <div className="h-4 bg-gray-300 rounded w-20 mb-2"></div>
                        <div className="h-3 bg-gray-300 rounded w-32"></div>
                      </div>
                      <div className="text-right">
                        <div className="h-4 bg-gray-300 rounded w-24 mb-2"></div>
                        <div className="h-3 bg-gray-300 rounded w-16"></div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            ) : !inventoryByType || inventoryByType.length === 0 ? (
              <div className="text-center py-8 text-gray-500">
                <Warehouse className="w-12 h-12 mx-auto mb-3 text-gray-300" />
                <p>No inventory available</p>
              </div>
            ) : (
              <div className="grid grid-cols-1 gap-4">
                {inventoryByType.map((item: any, index: number) => (
                  <div key={item.cropType} className="p-4 bg-green-50 rounded-lg border-l-4 border-primary" data-testid={`inventory-${index}`}>
                    <div className="flex justify-between items-center">
                      <div>
                        <div className="font-semibold text-gray-800 capitalize">{item.cropType}</div>
                        <div className="text-sm text-gray-600">{item.quantity.toFixed(2)} Quintals</div>
                      </div>
                      <div className="text-right">
                        <div className="font-bold text-primary" data-testid={`inventory-value-${index}`}>
                          {formatCurrency(item.value)}
                        </div>
                        <div className="text-xs text-gray-500">Market Value</div>
                        <Button
                          size="sm"
                          className="mt-2 bg-secondary text-white hover:bg-orange-600"
                          onClick={() => handleSellToFci(item.cropType, item.cropType)}
                          disabled={sellToFciMutation.isPending}
                          data-testid={`button-sell-${index}`}
                        >
                          <Upload className="w-4 h-4 mr-1" />
                          Sell to FCI
                        </Button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>

        {/* Quick Admin Actions */}
        <Card>
          <CardContent className="p-6">
            <h2 className="text-lg font-bold text-gray-800 mb-4 flex items-center">
              <Settings className="text-primary mr-2" />
              Admin Tools
            </h2>
            <div className="grid grid-cols-2 gap-3">
              <Button
                className="bg-primary text-white p-4 rounded-xl text-center hover:bg-green-600 transition-colors flex flex-col items-center"
                data-testid="button-add-purchase"
              >
                <Plus className="w-6 h-6 mb-2" />
                <div className="font-semibold text-sm">Add Purchase</div>
              </Button>
              <Button
                className="bg-secondary text-white p-4 rounded-xl text-center hover:bg-orange-600 transition-colors flex flex-col items-center"
                data-testid="button-sell-to-fci"
              >
                <Upload className="w-6 h-6 mb-2" />
                <div className="font-semibold text-sm">Sell to FCI</div>
              </Button>
              <Button
                variant="outline"
                className="bg-gray-100 text-gray-700 p-4 rounded-xl text-center hover:bg-gray-200 transition-colors flex flex-col items-center"
                data-testid="button-reports"
              >
                <BarChart3 className="w-6 h-6 mb-2" />
                <div className="font-semibold text-sm">Reports</div>
              </Button>
              <Button
                variant="outline"
                className="bg-gray-100 text-gray-700 p-4 rounded-xl text-center hover:bg-gray-200 transition-colors flex flex-col items-center"
                data-testid="button-settings"
              >
                <Settings className="w-6 h-6 mb-2" />
                <div className="font-semibold text-sm">Settings</div>
              </Button>
            </div>
          </CardContent>
        </Card>
      </main>

      <BottomNavigation />
    </div>
  );
}
