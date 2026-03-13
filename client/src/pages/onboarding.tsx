import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent } from "@/components/ui/card";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { CheckCircle, Wheat, User, MapPin, CreditCard } from "lucide-react";
import { useAuth } from "@/hooks/useAuth";

const INDIAN_STATES = [
  "Andhra Pradesh", "Arunachal Pradesh", "Assam", "Bihar", "Chhattisgarh",
  "Goa", "Gujarat", "Haryana", "Himachal Pradesh", "Jharkhand", "Karnataka",
  "Kerala", "Madhya Pradesh", "Maharashtra", "Manipur", "Meghalaya", "Mizoram",
  "Nagaland", "Odisha", "Punjab", "Rajasthan", "Sikkim", "Tamil Nadu",
  "Telangana", "Tripura", "Uttar Pradesh", "Uttarakhand", "West Bengal",
];

const onboardingSchema = z.object({
  fciId: z.string().min(4, "FCI ID must be at least 4 characters").max(20, "FCI ID too long"),
  state: z.string().min(1, "Please select your state"),
});

type OnboardingForm = z.infer<typeof onboardingSchema>;

export default function Onboarding() {
  const [step, setStep] = useState<"form" | "submitted">("form");
  const { user } = useAuth();
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const {
    register,
    handleSubmit,
    setValue,
    formState: { errors },
  } = useForm<OnboardingForm>({
    resolver: zodResolver(onboardingSchema),
    defaultValues: { fciId: user?.fciId || "", state: user?.state || "" },
  });

  const submitVerificationMutation = useMutation({
    mutationFn: async (data: OnboardingForm) => {
      await apiRequest("POST", "/api/verifications", {
        fciId: data.fciId,
        state: data.state,
      });
      await apiRequest("PATCH", "/api/user/profile", {
        fciId: data.fciId,
        state: data.state,
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/auth/user"] });
      setStep("submitted");
    },
    onError: () => {
      toast({
        title: "Error",
        description: "Failed to submit verification. Please try again.",
        variant: "destructive",
      });
    },
  });

  const onSubmit = (data: OnboardingForm) => {
    submitVerificationMutation.mutate(data);
  };

  if (step === "submitted") {
    return (
      <div className="min-h-screen bg-gradient-to-b from-green-50 to-white flex items-center justify-center px-4">
        <Card className="w-full max-w-md text-center">
          <CardContent className="pt-10 pb-8 px-8">
            <div className="w-20 h-20 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-6">
              <CheckCircle className="w-10 h-10 text-primary" />
            </div>
            <h2 className="text-2xl font-bold text-gray-800 mb-3">Verification Submitted!</h2>
            <p className="text-gray-600 mb-6">
              Your FCI ID and details have been submitted for verification. 
              Our admin team will review and approve your account within 24 hours.
            </p>
            <div className="bg-yellow-50 border border-yellow-200 rounded-xl p-4 mb-6 text-left">
              <p className="text-sm text-yellow-800 font-medium">What happens next?</p>
              <ul className="text-sm text-yellow-700 mt-2 space-y-1">
                <li>• Admin reviews your FCI ID and details</li>
                <li>• You get notified once approved</li>
                <li>• After approval, start selling your crops instantly</li>
              </ul>
            </div>
            <Button
              onClick={() => window.location.href = "/"}
              className="w-full bg-primary text-white hover:bg-green-600"
            >
              Go to Dashboard
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-b from-green-50 to-white">
      <header className="bg-white shadow-sm border-b-4 border-primary">
        <div className="container mx-auto px-4 py-4 flex items-center space-x-3">
          <div className="w-10 h-10 bg-primary rounded-lg flex items-center justify-center">
            <span className="text-white text-xl">🌾</span>
          </div>
          <h1 className="text-2xl font-bold text-gray-800">AgriPay</h1>
        </div>
      </header>

      <div className="container mx-auto px-4 py-8 max-w-lg">
        <div className="mb-8 text-center">
          <div className="w-16 h-16 bg-primary rounded-full flex items-center justify-center mx-auto mb-4">
            <User className="text-white w-8 h-8" />
          </div>
          <h2 className="text-2xl font-bold text-gray-800 mb-2">
            Welcome, {user?.firstName || "Farmer"}!
          </h2>
          <p className="text-gray-600">
            To start selling your crops, please complete your farmer verification below.
          </p>
        </div>

        <div className="grid grid-cols-3 gap-2 mb-8">
          {[
            { icon: CreditCard, label: "Instant Payments", desc: "Get paid right away" },
            { icon: Wheat, label: "Fair MSP Price", desc: "Government rates" },
            { icon: MapPin, label: "Any Location", desc: "All India coverage" },
          ].map(({ icon: Icon, label, desc }) => (
            <div key={label} className="bg-white rounded-xl p-3 text-center shadow-sm border">
              <Icon className="w-6 h-6 text-primary mx-auto mb-1" />
              <div className="text-xs font-semibold text-gray-800">{label}</div>
              <div className="text-xs text-gray-500">{desc}</div>
            </div>
          ))}
        </div>

        <Card className="shadow-md">
          <CardContent className="p-6">
            <h3 className="text-lg font-bold text-gray-800 mb-5">Farmer Verification</h3>
            <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
              <div>
                <Label className="block text-sm font-medium text-gray-700 mb-2">
                  FCI Farmer ID <span className="text-red-500">*</span>
                </Label>
                <Input
                  type="text"
                  placeholder="Enter your FCI Farmer ID (e.g. FCI123456)"
                  {...register("fciId")}
                  className="w-full"
                />
                {errors.fciId && (
                  <p className="text-red-500 text-sm mt-1">{errors.fciId.message}</p>
                )}
                <p className="text-xs text-gray-500 mt-1">
                  Your FCI ID is provided by the Food Corporation of India
                </p>
              </div>

              <div>
                <Label className="block text-sm font-medium text-gray-700 mb-2">
                  State <span className="text-red-500">*</span>
                </Label>
                <Select onValueChange={(val) => setValue("state", val)} defaultValue={user?.state || ""}>
                  <SelectTrigger className="w-full">
                    <SelectValue placeholder="Select your state" />
                  </SelectTrigger>
                  <SelectContent>
                    {INDIAN_STATES.map((state) => (
                      <SelectItem key={state} value={state}>{state}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                {errors.state && (
                  <p className="text-red-500 text-sm mt-1">{errors.state.message}</p>
                )}
              </div>

              <div className="bg-blue-50 rounded-xl p-4 border border-blue-100">
                <p className="text-xs text-blue-700">
                  <strong>Privacy Notice:</strong> Your details are verified by our admin team and securely stored. 
                  They are used only for FCI crop procurement compliance.
                </p>
              </div>

              <Button
                type="submit"
                className="w-full bg-primary text-white p-4 rounded-xl font-semibold text-lg hover:bg-green-600 transition-colors"
                disabled={submitVerificationMutation.isPending}
              >
                {submitVerificationMutation.isPending ? "Submitting..." : "Submit for Verification"}
              </Button>
            </form>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
