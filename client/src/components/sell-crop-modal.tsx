import { useState, useEffect } from "react";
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
import { Wheat, CreditCard } from "lucide-react";

const MSP_PRICES: { [key: string]: number } = {
  wheat: 2275,
  rice: 2183,
  barley: 1735,
  corn: 1870,
};

const sellCropSchema = z.object({
  cropType: z.string().min(1, "Please select a crop type"),
  quantity: z.string().min(1, "Please enter quantity").refine(val => !isNaN(Number(val)) && Number(val) > 0, "Quantity must be a positive number"),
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
  const [selectedCropType, setSelectedCropType] = useState("");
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
    defaultValues: { cropType: "", quantity: "", location: "" },
  });

  const watchedQuantity = watch("quantity");

  useEffect(() => {
    if (watchedQuantity && selectedCropType) {
      const quantity = parseFloat(watchedQuantity);
      const rate = MSP_PRICES[selectedCropType] || 0;
      if (!isNaN(quantity) && quantity > 0) {
        setEstimatedPayment(quantity * rate);
      } else {
        setEstimatedPayment(0);
      }
    } else {
      setEstimatedPayment(0);
    }
  }, [watchedQuantity, selectedCropType]);

  const createCropMutation = useMutation({
    mutationFn: async (cropData: any) => {
      const response = await apiRequest("POST", "/api/crops", cropData);
      return response.json();
    },
    onSuccess: async (crop) => {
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
      setSelectedCropType("");
      setEstimatedPayment(0);
    },
    onError: () => {
      toast({
        title: "Error",
        description: "Failed to submit crop. Please try again.",
        variant: "destructive",
      });
    },
  });

  const onSubmit = (data: SellCropForm) => {
    const mspPrice = MSP_PRICES[data.cropType] || 0;
    createCropMutation.mutate({
      cropType: data.cropType,
      quantity: data.quantity,
      expectedPrice: mspPrice.toString(),
      location: data.location,
    });
  };

  const handleClose = () => {
    reset();
    setSelectedCropType("");
    setEstimatedPayment(0);
    onClose();
  };

  return (
    <Dialog open={isOpen} onOpenChange={handleClose}>
      <DialogContent className="w-full max-w-md mx-4 rounded-t-2xl" data-testid="modal-sell-crop">
        <DialogHeader>
          <DialogTitle className="flex items-center text-xl font-bold text-gray-800">
            <Wheat className="text-primary mr-2" />
            Sell Your Crops
          </DialogTitle>
        </DialogHeader>
        
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
          <div>
            <Label className="block text-sm font-medium text-gray-700 mb-2">Crop Type</Label>
            <Select
              onValueChange={(value) => {
                setValue("cropType", value);
                setSelectedCropType(value);
              }}
            >
              <SelectTrigger className="w-full" data-testid="select-crop-type">
                <SelectValue placeholder="Select Crop Type" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="wheat">Wheat (गेहूँ) — MSP ₹2,275/quintal</SelectItem>
                <SelectItem value="rice">Rice (धान) — MSP ₹2,183/quintal</SelectItem>
                <SelectItem value="barley">Barley (जौ) — MSP ₹1,735/quintal</SelectItem>
                <SelectItem value="corn">Corn (मक्का) — MSP ₹1,870/quintal</SelectItem>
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
              step="0.01"
              min="0.01"
              placeholder="Enter quantity in quintals"
              {...register("quantity")}
              className="w-full"
              data-testid="input-quantity"
            />
            {errors.quantity && (
              <p className="text-red-500 text-sm mt-1">{errors.quantity.message}</p>
            )}
          </div>
          
          <div>
            <Label className="block text-sm font-medium text-gray-700 mb-2">Farm / Village Location</Label>
            <Input
              type="text"
              placeholder="e.g. Village Rampur, District Agra, UP"
              {...register("location")}
              className="w-full"
              data-testid="input-location"
            />
            {errors.location && (
              <p className="text-red-500 text-sm mt-1">{errors.location.message}</p>
            )}
          </div>
          
          {estimatedPayment > 0 && (
            <div className="bg-green-50 p-4 rounded-xl border-l-4 border-primary">
              <div className="text-sm text-gray-600 mb-1">Estimated Payment (at MSP)</div>
              <div className="text-2xl font-bold text-primary" data-testid="text-estimated-payment">
                ₹{estimatedPayment.toLocaleString('en-IN')}
              </div>
              <div className="text-xs text-gray-500 mt-1">
                {watchedQuantity} quintals × ₹{MSP_PRICES[selectedCropType]?.toLocaleString('en-IN')}/quintal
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
