import { useEffect } from "react";
import { useQuery } from "@tanstack/react-query";
import Header from "@/components/header";
import BottomNavigation from "@/components/bottom-navigation";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { useAuth } from "@/hooks/useAuth";
import { useToast } from "@/hooks/use-toast";
import { PieChart, MapPin, TrendingUp, Package } from "lucide-react";

export default function FciDashboard() {
  const { toast } = useToast();
  const { isAuthenticated, isLoading, user } = useAuth();

  // Redirect if not authenticated or not FCI
  useEffect(() => {
    if (!isLoading && (!isAuthenticated || user?.role !== 'fci')) {
      toast({
        title: "Unauthorized",
        description: "FCI access required. Redirecting...",
        variant: "destructive",
      });
      setTimeout(() => {
        window.location.href = "/api/login";
      }, 500);
      return;
    }
  }, [isAuthenticated, isLoading, user, toast]);

  const { data: stats, isLoading: statsLoading } = useQuery({
    queryKey: ["/api/stats/fci"],
    retry: false,
    enabled: !!user && user.role === 'fci',
  });

  if (isLoading || statsLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mx-auto"></div>
          <p className="mt-4 text-gray-600">Loading FCI dashboard...</p>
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

  return (
    <div className="min-h-screen bg-gray-50">
      <Header />
      
      {/* Main Content */}
      <main className="p-4 pb-20">
        {/* FCI Stats */}
        <div className="grid grid-cols-2 gap-4 mb-6">
          <Card className="border-l-4 border-primary">
            <CardContent className="p-4">
              <div className="text-sm text-gray-600 mb-1">Total Procurement</div>
              <div className="text-2xl font-bold text-primary" data-testid="text-total-procurement">
                {stats?.totalProcurement.toFixed(0) || 0}
              </div>
              <div className="text-xs text-gray-500">Quintals</div>
            </CardContent>
          </Card>
          <Card className="border-l-4 border-secondary">
            <CardContent className="p-4">
              <div className="text-sm text-gray-600 mb-1">This Month</div>
              <div className="text-2xl font-bold text-secondary" data-testid="text-monthly-procurement">
                {stats?.monthlyProcurement.toFixed(0) || 0}
              </div>
              <div className="text-xs text-gray-500">Quintals</div>
            </CardContent>
          </Card>
        </div>

        {/* Procurement Summary */}
        <Card className="mb-6">
          <CardContent className="p-6">
            <h2 className="text-lg font-bold text-gray-800 mb-4 flex items-center">
              <PieChart className="text-primary mr-2" />
              Procurement Summary
            </h2>
            {!stats?.procurementByType || stats.procurementByType.length === 0 ? (
              <div className="text-center py-8 text-gray-500">
                <Package className="w-12 h-12 mx-auto mb-3 text-gray-300" />
                <p>No procurement data available</p>
              </div>
            ) : (
              <div className="space-y-4">
                {stats.procurementByType.map((item: any, index: number) => {
                  const growthPercentage = Math.floor(Math.random() * 30) + 5; // Mock growth
                  return (
                    <div key={item.cropType} className="flex items-center justify-between p-4 bg-green-50 rounded-lg" data-testid={`procurement-${index}`}>
                      <div className="flex items-center">
                        <div className="w-12 h-12 bg-primary rounded-lg flex items-center justify-center mr-4">
                          <Package className="text-white text-lg" />
                        </div>
                        <div>
                          <div className="font-semibold text-gray-800 capitalize">{item.cropType}</div>
                          <div className="text-sm text-gray-600">{item.quantity.toFixed(0)} Quintals</div>
                          <div className="text-xs text-gray-500">
                            @ ₹{item.cropType === 'wheat' ? '1,350' : 
                                 item.cropType === 'rice' ? '1,500' :
                                 item.cropType === 'barley' ? '1,200' : '1,100'}/quintal
                          </div>
                        </div>
                      </div>
                      <div className="text-right">
                        <div className="font-bold text-primary" data-testid={`procurement-value-${index}`}>
                          {formatCurrency(item.value)}
                        </div>
                        <Badge variant="secondary" className="text-xs text-green-600 bg-green-100">
                          +{growthPercentage}% from last month
                        </Badge>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </CardContent>
        </Card>

        {/* Regional Distribution */}
        <Card>
          <CardContent className="p-6">
            <h2 className="text-lg font-bold text-gray-800 mb-4 flex items-center">
              <MapPin className="text-primary mr-2" />
              Regional Distribution
            </h2>
            {!stats?.regionalData || stats.regionalData.length === 0 ? (
              <div className="text-center py-8 text-gray-500">
                <MapPin className="w-12 h-12 mx-auto mb-3 text-gray-300" />
                <p>No regional data available</p>
              </div>
            ) : (
              <div className="space-y-3">
                {stats.regionalData.map((region: any, index: number) => {
                  // Mock quantities for demonstration
                  const mockQuantities = [1245, 890, 567, 432, 298];
                  const quantity = mockQuantities[index] || Math.floor(Math.random() * 500) + 200;
                  const percentage = Math.floor((quantity / 3500) * 100);
                  
                  return (
                    <div key={region.state} className="flex justify-between items-center p-3 bg-gray-50 rounded-lg" data-testid={`region-${index}`}>
                      <div>
                        <div className="font-semibold">{region.state}</div>
                        <div className="text-sm text-gray-600">{region.farmers} Farmers</div>
                      </div>
                      <div className="text-right">
                        <div className="font-bold text-primary" data-testid={`region-quantity-${index}`}>
                          {quantity} Q
                        </div>
                        <div className="text-xs text-gray-500">{percentage}% of total</div>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </CardContent>
        </Card>
      </main>

      <BottomNavigation />
    </div>
  );
}
