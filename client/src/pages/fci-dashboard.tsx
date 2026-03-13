import { useEffect } from "react";
import { useQuery } from "@tanstack/react-query";
import Header from "@/components/header";
import BottomNavigation from "@/components/bottom-navigation";
import { Card, CardContent } from "@/components/ui/card";
import { useAuth } from "@/hooks/useAuth";
import { PieChart, MapPin, Package, TrendingUp } from "lucide-react";

const MSP_PRICES: { [key: string]: number } = {
  wheat: 2275,
  rice: 2183,
  barley: 1735,
  corn: 1870,
};

export default function FciDashboard() {
  const { isAuthenticated, isLoading, user } = useAuth();

  useEffect(() => {
    if (!isLoading && (!isAuthenticated || user?.role !== 'fci')) {
      window.location.href = "/api/login";
    }
  }, [isAuthenticated, isLoading, user]);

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

  const totalMSPValue = stats?.procurementByType?.reduce((sum: number, item: any) => {
    const msp = MSP_PRICES[item.cropType] || 2000;
    return sum + (msp * item.quantity);
  }, 0) || 0;

  return (
    <div className="min-h-screen bg-gray-50">
      <Header />
      
      <main className="p-4 pb-20">
        {/* FCI Stats */}
        <div className="grid grid-cols-2 gap-4 mb-6">
          <Card className="border-l-4 border-primary">
            <CardContent className="p-4">
              <div className="text-sm text-gray-600 mb-1">Total Procurement</div>
              <div className="text-2xl font-bold text-primary" data-testid="text-total-procurement">
                {stats?.totalProcurement?.toFixed(0) || 0}
              </div>
              <div className="text-xs text-gray-500">Quintals</div>
            </CardContent>
          </Card>
          <Card className="border-l-4 border-secondary">
            <CardContent className="p-4">
              <div className="text-sm text-gray-600 mb-1">This Month</div>
              <div className="text-2xl font-bold text-secondary" data-testid="text-monthly-procurement">
                {stats?.monthlyProcurement?.toFixed(0) || 0}
              </div>
              <div className="text-xs text-gray-500">Quintals</div>
            </CardContent>
          </Card>
        </div>

        {/* MSP Value Card */}
        {totalMSPValue > 0 && (
          <Card className="mb-6 border-l-4 border-green-500 bg-green-50">
            <CardContent className="p-4">
              <div className="flex items-center space-x-3">
                <TrendingUp className="w-5 h-5 text-green-600" />
                <div>
                  <div className="text-sm text-gray-600">Total MSP Value Procured</div>
                  <div className="text-xl font-bold text-green-700">{formatCurrency(totalMSPValue)}</div>
                </div>
              </div>
            </CardContent>
          </Card>
        )}

        {/* Procurement Summary */}
        <Card className="mb-6">
          <CardContent className="p-6">
            <h2 className="text-lg font-bold text-gray-800 mb-4 flex items-center">
              <PieChart className="text-primary mr-2" />
              Procurement by Crop Type
            </h2>
            {!stats?.procurementByType || stats.procurementByType.length === 0 ? (
              <div className="text-center py-8 text-gray-500">
                <Package className="w-12 h-12 mx-auto mb-3 text-gray-300" />
                <p className="font-medium">No procurement data yet</p>
                <p className="text-sm text-gray-400 mt-1">Data will appear once farmers sell crops</p>
              </div>
            ) : (
              <div className="space-y-4">
                {stats.procurementByType.map((item: any, index: number) => {
                  const msp = MSP_PRICES[item.cropType] || 2000;
                  const mspValue = msp * item.quantity;
                  return (
                    <div key={item.cropType} className="flex items-center justify-between p-4 bg-green-50 rounded-lg" data-testid={`procurement-${index}`}>
                      <div className="flex items-center">
                        <div className="w-12 h-12 bg-primary rounded-lg flex items-center justify-center mr-4 flex-shrink-0">
                          <Package className="text-white" />
                        </div>
                        <div>
                          <div className="font-semibold text-gray-800 capitalize">{item.cropType}</div>
                          <div className="text-sm text-gray-600">{item.quantity.toFixed(1)} Quintals</div>
                          <div className="text-xs text-gray-500">
                            MSP: ₹{msp.toLocaleString('en-IN')}/quintal
                          </div>
                        </div>
                      </div>
                      <div className="text-right">
                        <div className="font-bold text-primary" data-testid={`procurement-value-${index}`}>
                          {formatCurrency(mspValue)}
                        </div>
                        <div className="text-xs text-gray-500">MSP Value</div>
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
                <p className="font-medium">No regional data yet</p>
                <p className="text-sm text-gray-400 mt-1">Data will appear once farmers register from different states</p>
              </div>
            ) : (
              <div className="space-y-3">
                {stats.regionalData.map((region: any, index: number) => (
                  <div key={region.state} className="flex justify-between items-center p-3 bg-gray-50 rounded-lg" data-testid={`region-${index}`}>
                    <div>
                      <div className="font-semibold">{region.state}</div>
                      <div className="text-sm text-gray-600">{region.farmers} Farmer{region.farmers !== 1 ? "s" : ""}</div>
                    </div>
                    <div className="text-right">
                      <div className="text-xs text-gray-500">Registered</div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      </main>

      <BottomNavigation />
    </div>
  );
}
