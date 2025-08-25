import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { CheckCircle, Users, TrendingUp, Shield } from "lucide-react";

export default function Landing() {
  return (
    <div className="min-h-screen bg-gradient-to-b from-green-50 to-white">
      {/* Header */}
      <header className="bg-white shadow-lg border-b-4 border-primary" data-testid="header-landing">
        <div className="container mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-3">
              <div className="w-10 h-10 bg-primary rounded-lg flex items-center justify-center">
                <span className="text-white text-xl">🌾</span>
              </div>
              <h1 className="text-2xl font-bold text-gray-800">AgriPay</h1>
            </div>
            <Button 
              onClick={() => window.location.href = '/api/login'}
              className="bg-primary hover:bg-green-600 text-white px-6 py-2 rounded-lg font-medium"
              data-testid="button-login"
            >
              Login / Register
            </Button>
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <section className="container mx-auto px-4 py-16 text-center">
        <div className="max-w-4xl mx-auto">
          <h2 className="text-4xl md:text-6xl font-bold text-gray-800 mb-6">
            Instant Payment & Procurement Platform for 
            <span className="text-primary"> Farmers</span>
          </h2>
          <p className="text-xl text-gray-600 mb-8 max-w-2xl mx-auto">
            Get instant payments when you sell your crops. No more waiting for government agencies. 
            Fair, transparent, and digital-first agricultural trading.
          </p>
          <Button 
            onClick={() => window.location.href = '/api/login'}
            className="bg-primary hover:bg-green-600 text-white px-8 py-4 text-lg rounded-xl font-semibold"
            data-testid="button-get-started"
          >
            Get Started Today
          </Button>
        </div>
      </section>

      {/* Features Section */}
      <section className="bg-white py-16">
        <div className="container mx-auto px-4">
          <h3 className="text-3xl font-bold text-center text-gray-800 mb-12">
            Why Choose AgriPay?
          </h3>
          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-8">
            <Card className="text-center p-6 hover:shadow-lg transition-shadow">
              <CardContent className="pt-6">
                <div className="w-16 h-16 bg-primary rounded-full flex items-center justify-center mx-auto mb-4">
                  <CheckCircle className="text-white text-2xl" />
                </div>
                <h4 className="text-xl font-semibold text-gray-800 mb-3">Instant Payments</h4>
                <p className="text-gray-600">
                  Get paid immediately when you hand over your crops. No more waiting weeks for payments.
                </p>
              </CardContent>
            </Card>

            <Card className="text-center p-6 hover:shadow-lg transition-shadow">
              <CardContent className="pt-6">
                <div className="w-16 h-16 bg-secondary rounded-full flex items-center justify-center mx-auto mb-4">
                  <Shield className="text-white text-2xl" />
                </div>
                <h4 className="text-xl font-semibold text-gray-800 mb-3">FCI Verified</h4>
                <p className="text-gray-600">
                  All farmers are verified with FCI ID. Secure and government-compliant platform.
                </p>
              </CardContent>
            </Card>

            <Card className="text-center p-6 hover:shadow-lg transition-shadow">
              <CardContent className="pt-6">
                <div className="w-16 h-16 bg-success rounded-full flex items-center justify-center mx-auto mb-4">
                  <TrendingUp className="text-white text-2xl" />
                </div>
                <h4 className="text-xl font-semibold text-gray-800 mb-3">Fair Pricing</h4>
                <p className="text-gray-600">
                  Transparent pricing based on market rates. No exploitation by middlemen.
                </p>
              </CardContent>
            </Card>

            <Card className="text-center p-6 hover:shadow-lg transition-shadow">
              <CardContent className="pt-6">
                <div className="w-16 h-16 bg-warning rounded-full flex items-center justify-center mx-auto mb-4">
                  <Users className="text-white text-2xl" />
                </div>
                <h4 className="text-xl font-semibold text-gray-800 mb-3">Multi-Language</h4>
                <p className="text-gray-600">
                  Available in Hindi and English. Voice input support for easy crop entries.
                </p>
              </CardContent>
            </Card>
          </div>
        </div>
      </section>

      {/* How It Works */}
      <section className="py-16 bg-gray-50">
        <div className="container mx-auto px-4">
          <h3 className="text-3xl font-bold text-center text-gray-800 mb-12">
            How It Works
          </h3>
          <div className="max-w-4xl mx-auto">
            <div className="grid md:grid-cols-3 gap-8">
              <div className="text-center">
                <div className="w-12 h-12 bg-primary text-white rounded-full flex items-center justify-center mx-auto mb-4 text-xl font-bold">
                  1
                </div>
                <h4 className="text-lg font-semibold text-gray-800 mb-3">Register & Verify</h4>
                <p className="text-gray-600">
                  Sign up with your Aadhaar and FCI ID. Get verified by our admin team.
                </p>
              </div>
              <div className="text-center">
                <div className="w-12 h-12 bg-primary text-white rounded-full flex items-center justify-center mx-auto mb-4 text-xl font-bold">
                  2
                </div>
                <h4 className="text-lg font-semibold text-gray-800 mb-3">Submit Crop Details</h4>
                <p className="text-gray-600">
                  Enter crop type, quantity, and location. Get instant price quote.
                </p>
              </div>
              <div className="text-center">
                <div className="w-12 h-12 bg-primary text-white rounded-full flex items-center justify-center mx-auto mb-4 text-xl font-bold">
                  3
                </div>
                <h4 className="text-lg font-semibold text-gray-800 mb-3">Get Instant Payment</h4>
                <p className="text-gray-600">
                  Receive payment via UPI or bank transfer as soon as crops are collected.
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="bg-primary py-16">
        <div className="container mx-auto px-4 text-center">
          <h3 className="text-3xl font-bold text-white mb-6">
            Ready to Start Earning More?
          </h3>
          <p className="text-xl text-green-100 mb-8 max-w-2xl mx-auto">
            Join thousands of farmers already earning fair prices with instant payments through AgriPay.
          </p>
          <Button 
            onClick={() => window.location.href = '/api/login'}
            className="bg-white text-primary hover:bg-gray-100 px-8 py-4 text-lg rounded-xl font-semibold"
            data-testid="button-join-now"
          >
            Join AgriPay Now
          </Button>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-gray-800 text-white py-8">
        <div className="container mx-auto px-4 text-center">
          <div className="flex items-center justify-center space-x-3 mb-4">
            <div className="w-8 h-8 bg-primary rounded-lg flex items-center justify-center">
              <span className="text-white">🌾</span>
            </div>
            <span className="text-xl font-bold">AgriPay</span>
          </div>
          <p className="text-gray-400">
            Empowering farmers with instant payments and fair trade practices.
          </p>
        </div>
      </footer>
    </div>
  );
}
