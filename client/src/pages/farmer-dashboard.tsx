import { useState, useEffect } from "react";
import { useQuery } from "@tanstack/react-query";
import Header from "@/components/header";
import BottomNavigation from "@/components/bottom-navigation";
import SellCropModal from "@/components/sell-crop-modal";
import PaymentConfirmationModal from "@/components/payment-confirmation-modal";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { useAuth } from "@/hooks/useAuth";
import { useToast } from "@/hooks/use-toast";
import { isUnauthorizedError } from "@/lib/authUtils";
import { Zap, Wheat, History, Receipt } from "lucide-react";

export default function FarmerDashboard() {
  const [showSellModal, setShowSellModal] = useState(false);
  const [showPaymentModal, setShowPaymentModal] = useState(false);
  const [latestTransaction, setLatestTransaction] = useState<any>(null);
  const { toast } = useToast();
  const { isAuthenticated, isLoading, user } = useAuth();

  // Redirect if not authenticated
  useEffect(() => {
    if (!isLoading && !isAuthenticated) {
      toast({
        title: "Unauthorized",
        description: "You are logged out. Logging in again...",
        variant: "destructive",
      });
      setTimeout(() => {
        window.location.href = "/api/login";
      }, 500);
      return;
    }
  }, [isAuthenticated, isLoading, toast]);

  const { data: stats, isLoading: statsLoading } = useQuery({
    queryKey: ["/api/stats/farmer"],
    retry: false,
    enabled: !!user,
  });

  const { data: crops, isLoading: cropsLoading } = useQuery({
    queryKey: ["/api/crops/farmer"],
    retry: false,
    enabled: !!user,
  });

  const { data: transactions, isLoading: transactionsLoading } = useQuery({
    queryKey: ["/api/transactions/farmer"],
    retry: false,
    enabled: !!user,
  });

  if (isLoading || statsLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mx-auto"></div>
          <p className="mt-4 text-gray-600">Loading dashboard...</p>
        </div>
      </div>
    );
  }

  const handleSellSuccess = (transaction: any) => {
    setLatestTransaction(transaction);
    setShowPaymentModal(true);
  };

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
        {/* Quick Stats */}
        <div className="grid grid-cols-2 gap-4 mb-6">
          <Card className="border-l-4 border-primary">
            <CardContent className="p-4">
              <div className="text-sm text-gray-600 mb-1">Total Earnings</div>
              <div className="text-2xl font-bold text-primary" data-testid="text-total-earnings">
                {stats ? formatCurrency(stats.totalEarnings) : "₹0"}
              </div>
            </CardContent>
          </Card>
          <Card className="border-l-4 border-secondary">
            <CardContent className="p-4">
              <div className="text-sm text-gray-600 mb-1">This Month</div>
              <div className="text-2xl font-bold text-secondary" data-testid="text-monthly-earnings">
                {stats ? formatCurrency(stats.monthlyEarnings) : "₹0"}
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Quick Actions */}
        <Card className="mb-6">
          <CardContent className="p-6">
            <h2 className="text-lg font-bold text-gray-800 mb-4 flex items-center">
              <Zap className="text-primary mr-2" />
              Quick Actions
            </h2>
            <div className="grid grid-cols-1 gap-3">
              <Button
                onClick={() => setShowSellModal(true)}
                className="bg-primary text-white p-4 rounded-xl flex items-center justify-between hover:bg-green-600 transition-colors"
                data-testid="button-sell-crops"
              >
                <div className="flex items-center">
                  <Wheat className="text-2xl mr-4" />
                  <div className="text-left">
                    <div className="font-semibold">Sell Crops</div>
                    <div className="text-sm opacity-90">Get instant payment</div>
                  </div>
                </div>
                <span className="text-lg">→</span>
              </Button>
              <Button
                variant="outline"
                className="bg-gray-100 text-gray-700 p-4 rounded-xl flex items-center justify-between hover:bg-gray-200 transition-colors"
                data-testid="button-sales-history"
              >
                <div className="flex items-center">
                  <History className="text-2xl mr-4" />
                  <div className="text-left">
                    <div className="font-semibold">Sales History</div>
                    <div className="text-sm opacity-70">View past transactions</div>
                  </div>
                </div>
                <span className="text-lg">→</span>
              </Button>
            </div>
          </CardContent>
        </Card>

        {/* Recent Transactions */}
        <Card>
          <CardContent className="p-6">
            <h2 className="text-lg font-bold text-gray-800 mb-4 flex items-center">
              <Receipt className="text-primary mr-2" />
              Recent Sales
            </h2>
            {transactionsLoading ? (
              <div className="space-y-3">
                {[1, 2].map((i) => (
                  <div key={i} className="animate-pulse flex justify-between p-3 bg-gray-50 rounded-lg">
                    <div className="flex space-x-3">
                      <div className="w-10 h-10 bg-gray-300 rounded-lg"></div>
                      <div>
                        <div className="h-4 bg-gray-300 rounded w-32 mb-2"></div>
                        <div className="h-3 bg-gray-300 rounded w-20"></div>
                      </div>
                    </div>
                    <div className="text-right">
                      <div className="h-4 bg-gray-300 rounded w-16 mb-2"></div>
                      <div className="h-3 bg-gray-300 rounded w-12"></div>
                    </div>
                  </div>
                ))}
              </div>
            ) : !transactions || transactions.length === 0 ? (
              <div className="text-center py-8 text-gray-500">
                <Receipt className="w-12 h-12 mx-auto mb-3 text-gray-300" />
                <p>No sales yet. Start by selling your crops!</p>
              </div>
            ) : (
              <div className="space-y-3">
                {transactions.slice(0, 5).map((transaction: any, index: number) => (
                  <div key={transaction.id} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg" data-testid={`transaction-${index}`}>
                    <div className="flex items-center">
                      <div className="w-10 h-10 bg-primary rounded-lg flex items-center justify-center mr-3">
                        <Wheat className="text-white w-5 h-5" />
                      </div>
                      <div>
                        <div className="font-semibold">Transaction #{transaction.transactionId.slice(-6)}</div>
                        <div className="text-sm text-gray-600">
                          {new Date(transaction.createdAt).toLocaleDateString()}
                        </div>
                      </div>
                    </div>
                    <div className="text-right">
                      <div className="font-bold text-success" data-testid={`transaction-amount-${index}`}>
                        {formatCurrency(parseFloat(transaction.amount))}
                      </div>
                      <div className="text-xs text-gray-500">Paid</div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      </main>

      <SellCropModal 
        isOpen={showSellModal}
        onClose={() => setShowSellModal(false)}
        onSuccess={handleSellSuccess}
      />

      <PaymentConfirmationModal
        isOpen={showPaymentModal}
        onClose={() => setShowPaymentModal(false)}
        transaction={latestTransaction}
      />

      <BottomNavigation />
    </div>
  );
}
