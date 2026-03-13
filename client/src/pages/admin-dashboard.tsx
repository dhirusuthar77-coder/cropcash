import { useEffect } from "react";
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
  BarChart3,
  Upload,
  AlertTriangle,
  IndianRupee,
} from "lucide-react";

const MSP_PRICES: { [key: string]: number } = {
  wheat: 2275,
  rice: 2183,
  barley: 1735,
  corn: 1870,
};

export default function AdminDashboard() {
  const { toast } = useToast();
  const { isAuthenticated, isLoading, user } = useAuth();
  const queryClient = useQueryClient();

  useEffect(() => {
    if (!isLoading && (!isAuthenticated || user?.role !== 'admin')) {
      window.location.href = "/api/login";
    }
  }, [isAuthenticated, isLoading, user]);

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
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: ["/api/verifications/pending"] });
      queryClient.invalidateQueries({ queryKey: ["/api/stats/admin"] });
      toast({
        title: variables.status === "approved" ? "Farmer Approved!" : "Verification Rejected",
        description: variables.status === "approved"
          ? "The farmer is now verified and can sell crops."
          : "Verification request has been rejected.",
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
    mutationFn: async (cropType: string) => {
      const res = await apiRequest("PATCH", `/api/inventory/sell-by-type/${cropType}`, {});
      return res.json();
    },
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: ["/api/inventory"] });
      queryClient.invalidateQueries({ queryKey: ["/api/stats/admin"] });
      toast({
        title: "Sold to FCI!",
        description: data.message || "Inventory sold to FCI at MSP successfully.",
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

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR',
      maximumFractionDigits: 0,
    }).format(amount);
  };

  const inventoryByType = inventory?.reduce((acc: any[], item: any) => {
    if (item.status === 'stored') {
      const existing = acc.find((p: any) => p.cropType === item.cropType);
      if (existing) {
        existing.quantity += parseFloat(item.quantity);
        existing.purchaseValue += parseFloat(item.purchasePrice) * parseFloat(item.quantity);
      } else {
        acc.push({
          cropType: item.cropType,
          quantity: parseFloat(item.quantity),
          purchaseValue: parseFloat(item.purchasePrice) * parseFloat(item.quantity),
        });
      }
    }
    return acc;
  }, []) || [];

  return (
    <div className="min-h-screen bg-gray-50">
      <Header />
      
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
              <div className="text-sm text-gray-600 mb-1">Inventory Value</div>
              <div className="text-xl font-bold text-secondary" data-testid="text-inventory-value">
                {stats?.totalInventoryValue ? formatCurrency(stats.totalInventoryValue) : "₹0"}
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Pending Verifications */}
        <Card className="mb-6">
          <CardContent className="p-6">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-lg font-bold text-gray-800 flex items-center">
                <Clock className="text-yellow-500 mr-2" />
                Farmer Verifications
              </h2>
              {pendingVerifications && pendingVerifications.length > 0 && (
                <Badge className="bg-yellow-500 text-white" data-testid="badge-pending-count">
                  {pendingVerifications.length} Pending
                </Badge>
              )}
            </div>
            {verificationsLoading ? (
              <div className="space-y-3">
                {[1, 2].map((i) => (
                  <div key={i} className="animate-pulse flex justify-between p-3 bg-yellow-50 rounded-lg border-l-4 border-yellow-300">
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
              <div className="text-center py-6 text-gray-500">
                <CheckCircle className="w-12 h-12 mx-auto mb-3 text-gray-300" />
                <p className="font-medium">All verifications reviewed</p>
                <p className="text-sm text-gray-400 mt-1">No pending farmer verifications</p>
              </div>
            ) : (
              <div className="space-y-3">
                {pendingVerifications.map((verification: any, index: number) => (
                  <div
                    key={verification.id}
                    className="p-3 bg-yellow-50 rounded-lg border-l-4 border-yellow-400"
                    data-testid={`verification-${index}`}
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div className="flex items-center min-w-0">
                        <div className="w-10 h-10 bg-yellow-400 rounded-lg flex items-center justify-center mr-3 flex-shrink-0">
                          <Users className="text-white w-5 h-5" />
                        </div>
                        <div className="min-w-0">
                          <div className="font-semibold text-gray-800">FCI ID: {verification.fciId}</div>
                          <div className="text-sm text-gray-600">State: {verification.state}</div>
                          <div className="text-xs text-gray-500 mt-0.5">
                            Submitted: {new Date(verification.createdAt).toLocaleDateString('en-IN')}
                          </div>
                        </div>
                      </div>
                      <div className="flex flex-col space-y-2 flex-shrink-0">
                        <Button
                          size="sm"
                          className="bg-green-600 text-white hover:bg-green-700 text-xs"
                          onClick={() => verificationMutation.mutate({ id: verification.id, status: "approved" })}
                          disabled={verificationMutation.isPending}
                          data-testid={`button-approve-${index}`}
                        >
                          <CheckCircle className="w-3 h-3 mr-1" />
                          Approve
                        </Button>
                        <Button
                          size="sm"
                          variant="destructive"
                          className="text-xs"
                          onClick={() => verificationMutation.mutate({ id: verification.id, status: "rejected" })}
                          disabled={verificationMutation.isPending}
                          data-testid={`button-reject-${index}`}
                        >
                          <X className="w-3 h-3 mr-1" />
                          Reject
                        </Button>
                      </div>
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
              Godown Inventory
            </h2>
            {inventoryLoading ? (
              <div className="space-y-3">
                {[1, 2].map((i) => (
                  <div key={i} className="animate-pulse p-4 bg-gray-50 rounded-lg border-l-4 border-gray-300">
                    <div className="flex justify-between">
                      <div>
                        <div className="h-4 bg-gray-300 rounded w-20 mb-2"></div>
                        <div className="h-3 bg-gray-300 rounded w-32"></div>
                      </div>
                      <div className="h-8 bg-gray-300 rounded w-24"></div>
                    </div>
                  </div>
                ))}
              </div>
            ) : inventoryByType.length === 0 ? (
              <div className="text-center py-8 text-gray-500">
                <Warehouse className="w-12 h-12 mx-auto mb-3 text-gray-300" />
                <p className="font-medium">Godown is empty</p>
                <p className="text-sm text-gray-400 mt-1">Inventory will appear here when farmers sell crops</p>
              </div>
            ) : (
              <div className="space-y-3">
                {inventoryByType.map((item: any, index: number) => {
                  const msp = MSP_PRICES[item.cropType] || 2000;
                  const mspValue = item.quantity * msp;
                  const profit = mspValue - item.purchaseValue;
                  return (
                    <div key={item.cropType} className="p-4 bg-green-50 rounded-lg border-l-4 border-primary" data-testid={`inventory-${index}`}>
                      <div className="flex justify-between items-start">
                        <div>
                          <div className="font-semibold text-gray-800 capitalize text-base">{item.cropType}</div>
                          <div className="text-sm text-gray-600">{item.quantity.toFixed(2)} Quintals stored</div>
                          <div className="text-xs text-gray-500 mt-1">
                            Purchase value: {formatCurrency(item.purchaseValue)}
                          </div>
                          <div className="text-xs text-green-700 font-medium mt-0.5">
                            MSP value: {formatCurrency(mspValue)} (Profit: {formatCurrency(profit)})
                          </div>
                        </div>
                        <div className="text-right flex-shrink-0 ml-3">
                          <div className="text-sm font-bold text-gray-700 mb-2">
                            MSP: ₹{msp.toLocaleString('en-IN')}/q
                          </div>
                          <Button
                            size="sm"
                            className="bg-secondary text-white hover:bg-orange-600 text-xs"
                            onClick={() => sellToFciMutation.mutate(item.cropType)}
                            disabled={sellToFciMutation.isPending}
                            data-testid={`button-sell-${index}`}
                          >
                            <Upload className="w-3 h-3 mr-1" />
                            Sell to FCI
                          </Button>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </CardContent>
        </Card>

        {/* Summary Stats */}
        <Card>
          <CardContent className="p-6">
            <h2 className="text-lg font-bold text-gray-800 mb-4 flex items-center">
              <BarChart3 className="text-primary mr-2" />
              Platform Summary
            </h2>
            <div className="grid grid-cols-2 gap-4">
              <div className="bg-gray-50 rounded-xl p-4 text-center">
                <Users className="w-6 h-6 text-primary mx-auto mb-2" />
                <div className="text-2xl font-bold text-gray-800">{stats?.activeFarmers || 0}</div>
                <div className="text-xs text-gray-600">Total Farmers</div>
              </div>
              <div className="bg-gray-50 rounded-xl p-4 text-center">
                <AlertTriangle className="w-6 h-6 text-yellow-500 mx-auto mb-2" />
                <div className="text-2xl font-bold text-gray-800">{stats?.pendingVerifications || 0}</div>
                <div className="text-xs text-gray-600">Pending Reviews</div>
              </div>
              <div className="bg-gray-50 rounded-xl p-4 text-center">
                <Warehouse className="w-6 h-6 text-blue-500 mx-auto mb-2" />
                <div className="text-2xl font-bold text-gray-800">{inventoryByType.length}</div>
                <div className="text-xs text-gray-600">Crop Types Stored</div>
              </div>
              <div className="bg-gray-50 rounded-xl p-4 text-center">
                <IndianRupee className="w-6 h-6 text-green-600 mx-auto mb-2" />
                <div className="text-lg font-bold text-gray-800">
                  {stats?.totalInventoryValue ? formatCurrency(stats.totalInventoryValue) : "₹0"}
                </div>
                <div className="text-xs text-gray-600">Inventory Value</div>
              </div>
            </div>
          </CardContent>
        </Card>
      </main>

      <BottomNavigation />
    </div>
  );
}
