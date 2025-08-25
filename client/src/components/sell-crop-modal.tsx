import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import { Mic, Wheat, CreditCard } from "lucide-react";

const sellCropSchema = z.object({
  cropType: z.string().min(1, "Please select a crop type"),
  quantity: z.string().min(1, "Please enter quantity").refine(val => !isNaN(Number(val)) && Number(val) > 0, "Quantity must be a positive number"),
  expectedPrice: z.string().min(1, "Please enter expected price").refine(val => !isNaN(Number(val)) && Number(val) > 0, "Price must be a positive number"),
  location: z.string().min(1, "Please enter location"),
});

type SellCropForm = z.infer<typeof sellCropSchema>;

interface SellCropModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess: (transaction: any) => void;
}

export default function SellCropModal({ isOpen, onClose, onSuccess }: SellCropModalProps) {
  const [estimatedPayment, setEstimatedPayment] = useState(0);
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const {
    register,
    handleSubmit,
    watch,
    setValue,
    formState: { errors },
    reset,
  } = useForm<SellCropForm>({
    resolver: zodResolver(sellCropSchema),
  });

  const watchedQuantity = watch("quantity");
  const watchedCropType = watch("cropType");

  // Calculate estimated payment based on quantity and crop type
  React.useEffect(() => {
    if (watchedQuantity && watchedCropType) {
      const quantity = parseFloat(watchedQuantity);
      const ratePerQuintal = watchedCropType === "wheat" ? 950 : 
                            watchedCropType === "rice" ? 1200 :
                            watchedCropType === "barley" ? 800 : 900;
      setEstimatedPayment(quantity * ratePerQuintal);
    }
  }, [watchedQuantity, watchedCropType]);

  const createCropMutation = useMutation({
    mutationFn: async (cropData: any) => {
      const response = await apiRequest("POST", "/api/crops", cropData);
      return response.json();
    },
    onSuccess: async (crop) => {
      // Create transaction for instant payment
      const transactionData = {
        cropId: crop.id,
        farmerId: crop.farmerId,
        amount: estimatedPayment.toString(),
        transactionType: "purchase",
      };

      const transactionResponse = await apiRequest("POST", "/api/transactions", transactionData);
      const transaction = await transactionResponse.json();
      
      queryClient.invalidateQueries({ queryKey: ["/api/crops/farmer"] });
      queryClient.invalidateQueries({ queryKey: ["/api/transactions/farmer"] });
      queryClient.invalidateQueries({ queryKey: ["/api/stats/farmer"] });
      
      onSuccess(transaction);
      onClose();
      reset();
      
      toast({
        title: "Crop Submitted Successfully!",
        description: `Your ${crop.cropType} crop has been submitted and payment is being processed.`,
      });
    },
    onError: (error) => {
      toast({
        title: "Error",
        description: "Failed to submit crop. Please try again.",
        variant: "destructive",
      });
    },
  });

  const onSubmit = (data: SellCropForm) => {
    createCropMutation.mutate({
      cropType: data.cropType,
      quantity: data.quantity,
      expectedPrice: data.expectedPrice,
      location: data.location,
    });
  };

  const handleVoiceInput = () => {
    toast({
      title: "Voice Input",
      description: "Voice input feature will be available soon!",
    });
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="w-full max-w-md mx-4 rounded-t-2xl" data-testid="modal-sell-crop">
        <DialogHeader>
          <DialogTitle className="flex items-center text-xl font-bold text-gray-800">
            <Wheat className="text-primary mr-2" />
            Sell Your Crops
          </DialogTitle>
        </DialogHeader>
        
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
          <div>
            <Label className="block text-sm font-medium text-gray-700 mb-2">Crop Type</Label>
            <Select onValueChange={(value) => setValue("cropType", value)}>
              <SelectTrigger className="w-full" data-testid="select-crop-type">
                <SelectValue placeholder="Select Crop Type" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="wheat">Wheat</SelectItem>
                <SelectItem value="rice">Rice</SelectItem>
                <SelectItem value="barley">Barley</SelectItem>
                <SelectItem value="corn">Corn</SelectItem>
              </SelectContent>
            </Select>
            {errors.cropType && (
              <p className="text-red-500 text-sm mt-1">{errors.cropType.message}</p>
            )}
          </div>
          
          <div>
            <Label className="block text-sm font-medium text-gray-700 mb-2">Quantity (Quintals)</Label>
            <Input
              type="number"
              placeholder="Enter quantity"
              {...register("quantity")}
              className="w-full"
              data-testid="input-quantity"
            />
            {errors.quantity && (
              <p className="text-red-500 text-sm mt-1">{errors.quantity.message}</p>
            )}
          </div>
          
          <div>
            <Label className="block text-sm font-medium text-gray-700 mb-2">Expected Price (₹/Quintal)</Label>
            <Input
              type="number"
              placeholder="Expected price per quintal"
              {...register("expectedPrice")}
              className="w-full"
              data-testid="input-expected-price"
            />
            {errors.expectedPrice && (
              <p className="text-red-500 text-sm mt-1">{errors.expectedPrice.message}</p>
            )}
          </div>
          
          <div>
            <Label className="block text-sm font-medium text-gray-700 mb-2">Location</Label>
            <Input
              type="text"
              placeholder="Farm/Village location"
              {...register("location")}
              className="w-full"
              data-testid="input-location"
            />
            {errors.location && (
              <p className="text-red-500 text-sm mt-1">{errors.location.message}</p>
            )}
          </div>
          
          {/* Voice Input Button */}
          <Button
            type="button"
            variant="outline"
            className="w-full bg-gray-100 text-gray-700 p-4 rounded-xl flex items-center justify-center hover:bg-gray-200 transition-colors"
            onClick={handleVoiceInput}
            data-testid="button-voice-input"
          >
            <Mic className="mr-2 w-4 h-4" />
            Use Voice Input
          </Button>
          
          {/* Price Estimate */}
          {estimatedPayment > 0 && (
            <div className="bg-green-50 p-4 rounded-xl border-l-4 border-primary">
              <div className="text-sm text-gray-600 mb-1">Estimated Payment</div>
              <div className="text-2xl font-bold text-primary" data-testid="text-estimated-payment">
                ₹{estimatedPayment.toLocaleString()}
              </div>
              <div className="text-xs text-gray-500">
                Based on current rates: ₹{watchedCropType === "wheat" ? "950" : 
                                       watchedCropType === "rice" ? "1200" :
                                       watchedCropType === "barley" ? "800" : "900"}/quintal
              </div>
            </div>
          )}
          
          <Button
            type="submit"
            className="w-full bg-primary text-white p-4 rounded-xl font-semibold text-lg hover:bg-green-600 transition-colors"
            disabled={createCropMutation.isPending}
            data-testid="button-submit-crop"
          >
            <CreditCard className="mr-2 w-4 h-4" />
            {createCropMutation.isPending ? "Processing..." : "Get Instant Payment"}
          </Button>
        </form>
      </DialogContent>
    </Dialog>
  );
}
