import { useState, useEffect } from "react";
import { useQuery } from "@tanstack/react-query";
import Header from "@/components/header";
import BottomNavigation from "@/components/bottom-navigation";
import SellCropModal from "@/components/sell-crop-modal";
import PaymentConfirmationModal from "@/components/payment-confirmation-modal";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { useAuth } from "@/hooks/useAuth";
import { useToast } from "@/hooks/use-toast";
import { Zap, Wheat, Receipt, Clock, CheckCircle, AlertCircle } from "lucide-react";
import { useLocation } from "wouter";

export default function FarmerDashboard() {
  const [showSellModal, setShowSellModal] = useState(false);
  const [showPaymentModal, setShowPaymentModal] = useState(false);
  const [latestTransaction, setLatestTransaction] = useState<any>(null);
  const { toast } = useToast();
  const { isAuthenticated, isLoading, user } = useAuth();
  const [, setLocation] = useLocation();

  useEffect(() => {
    if (!isLoading && !isAuthenticated) {
      window.location.href = "/api/login";
    }
  }, [isAuthenticated, isLoading]);

  useEffect(() => {
    if (!isLoading && user && !user.fciId) {
      setLocation("/onboarding");
    }
  }, [isLoading, user, setLocation]);

  const { data: stats, isLoading: statsLoading } = useQuery({
    queryKey: ["/api/stats/farmer"],
    retry: false,
    enabled: !!user && user.role === 'farmer',
  });

  const { data: transactions, isLoading: transactionsLoading } = useQuery({
    queryKey: ["/api/transactions/farmer"],
    retry: false,
    enabled: !!user && user.role === 'farmer',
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

  const isVerified = user?.isVerified;
  const hasPendingVerification = user?.fciId && !isVerified;

  const handleSellClick = () => {
    if (!isVerified) {
      toast({
        title: "Verification Pending",
        description: "Your account is under review. You can sell crops once verified by the admin.",
        variant: "destructive",
      });
      return;
    }
    setShowSellModal(true);
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <Header />
      
      <main className="p-4 pb-20">
        {/* Verification Status Banner */}
        {!isVerified && (
          <Card className={`mb-4 border-l-4 ${hasPendingVerification ? 'border-yellow-400 bg-yellow-50' : 'border-red-400 bg-red-50'}`}>
            <CardContent className="p-4">
              <div className="flex items-center space-x-3">
                {hasPendingVerification ? (
                  <Clock className="w-5 h-5 text-yellow-600 flex-shrink-0" />
                ) : (
                  <AlertCircle className="w-5 h-5 text-red-600 flex-shrink-0" />
                )}
                <div className="flex-1">
                  <div className={`font-semibold text-sm ${hasPendingVerification ? 'text-yellow-800' : 'text-red-800'}`}>
                    {hasPendingVerification ? "Verification Pending" : "Account Not Verified"}
                  </div>
                  <div className={`text-xs mt-0.5 ${hasPendingVerification ? 'text-yellow-700' : 'text-red-700'}`}>
                    {hasPendingVerification
                      ? "Your FCI ID is under review. You will be able to sell crops once approved."
                      : "Please complete your farmer verification to start selling crops."}
                  </div>
                </div>
                {!hasPendingVerification && (
                  <Button
                    size="sm"
                    className="bg-red-600 text-white hover:bg-red-700 text-xs"
                    onClick={() => setLocation("/onboarding")}
                  >
                    Verify Now
                  </Button>
                )}
              </div>
            </CardContent>
          </Card>
        )}

        {isVerified && (
          <Card className="mb-4 border-l-4 border-primary bg-green-50">
            <CardContent className="p-3">
              <div className="flex items-center space-x-2">
                <CheckCircle className="w-4 h-4 text-primary" />
                <span className="text-sm text-green-800 font-medium">
                  Verified Farmer — FCI ID: {user?.fciId} | {user?.state}
                </span>
              </div>
            </CardContent>
          </Card>
        )}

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
                onClick={handleSellClick}
                className={`p-4 rounded-xl flex items-center justify-between transition-colors ${
                  isVerified
                    ? "bg-primary text-white hover:bg-green-600"
                    : "bg-gray-200 text-gray-500 cursor-not-allowed"
                }`}
                data-testid="button-sell-crops"
              >
                <div className="flex items-center">
                  <Wheat className="text-2xl mr-4 w-6 h-6" />
                  <div className="text-left">
                    <div className="font-semibold">Sell Crops</div>
                    <div className="text-sm opacity-90">
                      {isVerified ? "Get instant payment at MSP" : "Requires verification"}
                    </div>
                  </div>
                </div>
                <span className="text-lg">{isVerified ? "→" : "🔒"}</span>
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
                <p className="font-medium">No sales yet</p>
                <p className="text-sm mt-1">
                  {isVerified ? "Start by selling your crops above!" : "Complete verification to start selling."}
                </p>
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
                        <div className="font-semibold">#{transaction.transactionId.slice(-8)}</div>
                        <div className="text-sm text-gray-600">
                          {new Date(transaction.createdAt).toLocaleDateString('en-IN', {
                            day: 'numeric', month: 'short', year: 'numeric'
                          })}
                        </div>
                      </div>
                    </div>
                    <div className="text-right">
                      <div className="font-bold text-green-600" data-testid={`transaction-amount-${index}`}>
                        {formatCurrency(parseFloat(transaction.amount))}
                      </div>
                      <Badge variant="secondary" className="text-xs bg-green-100 text-green-700">
                        Paid via UPI
                      </Badge>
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
